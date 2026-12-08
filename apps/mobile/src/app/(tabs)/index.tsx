import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const path = [
  { label: 'Kana', state: 'done' },
  { label: 'Core 100', state: 'active' },
  { label: 'Casual & slang', state: 'locked' },
  { label: 'Scenarios', state: 'locked' },
] as const;

export default function LearnScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <ThemedText type="title">Learn</ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.subtitle}>
            Halo! 3 cards due
          </ThemedText>

          <ThemedView type="backgroundElement" style={styles.todayCard}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              TODAY
            </ThemedText>
            <View style={styles.statRow}>
              <ThemedText style={styles.stat}>◔ Reviews due</ThemedText>
              <ThemedText type="smallBold">12</ThemedText>
            </View>
            <View style={styles.statRow}>
              <ThemedText style={styles.stat}>✦ New cards</ThemedText>
              <ThemedText type="smallBold">10</ThemedText>
            </View>
            <View
              style={[styles.startButton, { backgroundColor: theme.text }]}
              accessibilityRole="button"
              onTouchEnd={() => router.push('/review')}>
              <ThemedText style={[styles.startLabel, { color: theme.background }]}>
                Start session ▶
              </ThemedText>
            </View>
          </ThemedView>

          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
            PATH · JAPANESE
          </ThemedText>
          <ThemedView type="backgroundElement" style={styles.pathCard}>
            {path.map((step, i) => (
              <Pressable
                key={step.label}
                onPress={step.label === 'Kana' ? () => router.push('/kana') : undefined}
                style={({ pressed }) => [
                  styles.pathRow,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator },
                  pressed && { opacity: 0.6 },
                ]}>
                <ThemedText
                  style={[
                    styles.dot,
                    {
                      color:
                        step.state === 'done'
                          ? theme.good
                          : step.state === 'active'
                            ? theme.accent
                            : theme.textSecondary,
                    },
                  ]}>
                  {step.state === 'done' ? '●' : step.state === 'active' ? '◐' : '○'}
                </ThemedText>
                <ThemedText style={styles.pathLabel}>{step.label}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {step.state === 'done' ? 'done' : step.state === 'active' ? '42%' : 'locked'}
                </ThemedText>
              </Pressable>
            ))}
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  subtitle: { marginBottom: Spacing.three },
  todayCard: {
    borderRadius: Radius.card,
    padding: Spacing.three,
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  eyebrow: { letterSpacing: 0.8 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { fontSize: 16 },
  startButton: {
    marginTop: Spacing.two,
    borderRadius: Radius.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  startLabel: { fontWeight: '600' },
  pathCard: { borderRadius: Radius.card, paddingHorizontal: Spacing.three },
  pathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: 12,
  },
  dot: { fontSize: 14 },
  pathLabel: { flex: 1, fontSize: 16 },
});
