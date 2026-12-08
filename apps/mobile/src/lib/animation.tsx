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

export type AnimationMode = 'full' | 'subtle' | 'off';

const STORAGE_KEY = 'hanakana.animation';

type AnimationContextValue = {
  mode: AnimationMode;
  setMode: (mode: AnimationMode) => void;
  ready: boolean;
};

const AnimationContext = createContext<AnimationContextValue>({
  mode: 'subtle',
  setMode: () => {},
  ready: false,
});

export function AnimationProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AnimationMode>('subtle');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'full' || stored === 'subtle' || stored === 'off') {
          setModeState(stored);
        }
      })
      .finally(() => setReady(true));
  }, []);

  const setMode = useCallback((next: AnimationMode) => {
    setModeState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(() => ({ mode, setMode, ready }), [mode, setMode, ready]);

  return <AnimationContext.Provider value={value}>{children}</AnimationContext.Provider>;
}

export function useAnimation() {
  return useContext(AnimationContext);
}

export const ANIMATION_LABELS: Record<AnimationMode, string> = {
  full: 'Full',
  subtle: 'Subtle',
  off: 'Off',
};

export const ANIMATION_DESCRIPTIONS: Record<AnimationMode, string> = {
  full: 'Springs, flips and shared transitions.',
  subtle: 'Short fades and small movements (default).',
  off: 'Instant changes; color feedback only.',
};
