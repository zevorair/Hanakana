import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Alert } from 'react-native';

import {
  cancelDailyReminder,
  requestNotificationPermission,
  scheduleDailyReminder,
  type PermissionResult,
} from './notifications';

type ReminderSettings = { enabled: boolean; hour: number; minute: number };

const STORAGE_KEY = 'hanakana.reminder';
const SESSIONS_KEY = 'hanakana.sessions';
const PROMPTED_KEY = 'hanakana.reminderPrompted';
const DEFAULT_TIME = { hour: 19, minute: 0 };

type ReminderContextValue = ReminderSettings & {
  ready: boolean;
  enable: () => Promise<PermissionResult>;
  disable: () => void;
  setTime: (hour: number, minute: number) => void;
  maybePrompt: () => void;
};

const ReminderContext = createContext<ReminderContextValue>({
  enabled: false,
  hour: DEFAULT_TIME.hour,
  minute: DEFAULT_TIME.minute,
  ready: false,
  enable: async () => 'denied',
  disable: () => {},
  setTime: () => {},
  maybePrompt: () => {},
});

export function ReminderProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ReminderSettings & { ready: boolean }>({
    enabled: false,
    ...DEFAULT_TIME,
    ready: false,
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
        setSettings((prev) => ({ ...prev, ...parsed }));
      })
      .finally(() => setSettings((prev) => ({ ...prev, ready: true })));
  }, []);

  const persist = useCallback((next: ReminderSettings) => {
    setSettings((prev) => ({ ...prev, ...next }));
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const enable = useCallback(async (): Promise<PermissionResult> => {
    const permission = await requestNotificationPermission();
    if (permission === 'granted') {
      await scheduleDailyReminder(settings.hour, settings.minute);
      persist({ enabled: true, hour: settings.hour, minute: settings.minute });
    }
    return permission;
  }, [persist, settings.hour, settings.minute]);

  const disable = useCallback(() => {
    persist({ enabled: false, hour: settings.hour, minute: settings.minute });
    cancelDailyReminder().catch(() => {});
  }, [persist, settings.hour, settings.minute]);

  const setTime = useCallback(
    (hour: number, minute: number) => {
      persist({ enabled: settings.enabled, hour, minute });
      if (settings.enabled) scheduleDailyReminder(hour, minute).catch(() => {});
    },
    [persist, settings.enabled],
  );

  /** Call once per completed session. Asks after the 3rd, only once, never cold. */
  const maybePrompt = useCallback(() => {
    AsyncStorage.multiGet([SESSIONS_KEY, PROMPTED_KEY]).then(([[, sessionsRaw], [, prompted]]) => {
      const sessions = Number(sessionsRaw ?? '0') + 1;
      AsyncStorage.setItem(SESSIONS_KEY, String(sessions)).catch(() => {});
      if (prompted || settings.enabled || !settings.ready || sessions < 3) return;
      AsyncStorage.setItem(PROMPTED_KEY, '1').catch(() => {});
      Alert.alert(
        'Study reminder?',
        'Get one gentle reminder a day at a time you choose. You can turn it off anytime.',
        [
          { text: 'Not now', style: 'cancel' },
          {
            text: 'Enable',
            onPress: () => {
              enable().catch(() => {});
            },
          },
        ],
      );
    });
  }, [enable, settings.enabled, settings.ready]);

  const value = useMemo(
    () => ({
      enabled: settings.enabled,
      hour: settings.hour,
      minute: settings.minute,
      ready: settings.ready,
      enable,
      disable,
      setTime,
      maybePrompt,
    }),
    [settings, enable, disable, setTime, maybePrompt],
  );

  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>;
}

export function useReminders() {
  return useContext(ReminderContext);
}
