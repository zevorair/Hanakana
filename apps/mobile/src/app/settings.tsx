import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { SettingsGroup, SettingsRow, SettingsSwitchRow } from '@/components/settings-list';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  ANIMATION_DESCRIPTIONS,
  ANIMATION_LABELS,
  useAnimation,
  type AnimationMode,
} from '@/lib/animation';
import { useReminders } from '@/lib/reminders';

const modes: AnimationMode[] = ['full', 'subtle', 'off'];

const reminderTimes = [
  { hour: 7, minute: 0 },
  { hour: 12, minute: 0 },
  { hour: 19, minute: 0 },
  { hour: 21, minute: 0 },
];

const formatTime = (hour: number, minute: number) =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

export default function SettingsScreen() {
  const theme = useTheme();
  const { mode, setMode } = useAnimation();
  const reminder = useReminders();
  const [showAnimationOptions, setShowAnimationOptions] = useState(false);
  const [haptics, setHaptics] = useState(true);

  const previewEntering =
    mode === 'off' ? undefined : mode === 'full' ? ZoomIn.duration(240) : FadeIn.duration(160);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <SettingsGroup title="Learning">
          <SettingsRow label="Daily goal" value="10 min" chevron first />
          <SettingsRow label="New cards / day" value="20" chevron />
          <SettingsRow label="Languages" value="JA, EN" chevron />
        </SettingsGroup>

        <SettingsGroup
          title="Appearance"
          footer="The OS Reduce Motion and Low Power Mode settings are always respected.">
          <SettingsRow label="Theme" value="System" chevron first />
          <SettingsRow
            label="Animation"
            value={ANIMATION_LABELS[mode]}
            chevron
            onPress={() => setShowAnimationOptions((v) => !v)}
          />
          {showAnimationOptions
            ? modes.map((m) => (
                <SettingsRow
                  key={m}
                  label={`${ANIMATION_LABELS[m]}  ·  ${ANIMATION_DESCRIPTIONS[m]}`}
                  right={
                    <ThemedText style={{ color: theme.accent, fontSize: 18 }}>
                      {mode === m ? '✓' : ''}
                    </ThemedText>
                  }
                  onPress={() => setMode(m)}
                />
              ))
            : null}
        </SettingsGroup>

        <View style={styles.previewWrap}>
          <Animated.View
            key={`${mode}-preview`}
            entering={previewEntering}
            style={[styles.preview, { backgroundColor: theme.accent }]}
          />
          <ThemedText type="small" themeColor="textSecondary">
            Preview – {ANIMATION_LABELS[mode].toLowerCase()} motion
          </ThemedText>
        </View>

        <SettingsGroup
          title="Notifications"
          footer="At most one reminder per day. We only ask after your 3rd session.">
          <SettingsSwitchRow
            label="Review reminder"
            value={reminder.enabled}
            onValueChange={(value) => {
              if (!value) {
                reminder.disable();
                return;
              }
              reminder
                .enable()
                .then((result) => {
                  if (result !== 'granted') Linking.openSettings();
                })
                .catch(() => {});
            }}
            first
          />
        </SettingsGroup>

        {reminder.enabled ? (
          <View style={styles.timeRow}>
            {reminderTimes.map((time) => {
              const active = reminder.hour === time.hour && reminder.minute === time.minute;
              return (
                <Pressable
                  key={formatTime(time.hour, time.minute)}
                  onPress={() => reminder.setTime(time.hour, time.minute)}
                  style={[
                    styles.timeChip,
                    {
                      backgroundColor: active ? theme.text : theme.backgroundElement,
                    },
                  ]}>
                  <ThemedText
                    type="small"
                    style={{ color: active ? theme.background : theme.text, fontWeight: '600' }}>
                    {formatTime(time.hour, time.minute)}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <SettingsGroup title="Audio & haptics">
          <SettingsSwitchRow label="Haptics" value={haptics} onValueChange={setHaptics} first />
          <SettingsRow label="Voice per language" value="System" chevron />
        </SettingsGroup>

        <SettingsGroup title="Data">
          <SettingsRow label="Export backup" chevron first />
          <SettingsRow label="Import deck" chevron />
          <SettingsRow label="Reset progress" destructive />
        </SettingsGroup>

        <SettingsGroup title="App">
          <SettingsRow label="Language" value="English" chevron first />
        </SettingsGroup>

        <SettingsGroup title="About">
          <SettingsRow label="Version" value="0.1.0" first />
          <SettingsRow label="Licenses" chevron />
          <SettingsRow label="Privacy" value="Local-first" />
        </SettingsGroup>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    padding: Spacing.three,
    paddingTop: Spacing.three,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  previewWrap: { alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.four },
  preview: { width: 36, height: 36, borderRadius: Radius.button },
  timeRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: -Spacing.two,
    marginBottom: Spacing.four,
    paddingHorizontal: Spacing.one,
  },
  timeChip: {
    flex: 1,
    borderRadius: Radius.button,
    paddingVertical: 8,
    alignItems: 'center',
  },
});
