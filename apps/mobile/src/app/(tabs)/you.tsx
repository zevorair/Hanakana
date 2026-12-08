import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const rows = [
  { label: 'Decks', href: null },
  { label: 'Stats', href: null },
  { label: 'Settings', href: '/settings' },
] as const;

export default function YouScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedText type="title">You</ThemedText>

        <ThemedView type="backgroundElement" style={styles.streakCard}>
          <View style={styles.streakRow}>
            <View>
              <ThemedText type="small" themeColor="textSecondary">
                Streak
              </ThemedText>
              <ThemedText type="subtitle">12 days</ThemedText>
            </View>
            <View style={styles.reviews}>
              <ThemedText type="small" themeColor="textSecondary">
                Reviews
              </ThemedText>
              <ThemedText type="subtitle">340</ThemedText>
            </View>
          </View>
          <ThemedText style={[styles.heat, { color: theme.good }]}>
            ░▒▓█▓░▒▓░▒█▓░
          </ThemedText>
        </ThemedView>

        <ThemedView type="backgroundElement" style={styles.list}>
          {rows.map((row, i) => (
            <View
              key={row.label}
              accessibilityRole={row.href ? 'button' : undefined}
              onTouchEnd={row.href ? () => router.push(row.href) : undefined}
              style={[
                styles.row,
                i > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: theme.separator,
                },
              ]}>
              <ThemedText style={styles.rowLabel}>{row.label}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.chevron}>
                ›
              </ThemedText>
            </View>
          ))}
        </ThemedView>

        <ThemedText type="small" themeColor="textSecondary" style={styles.version}>
          Hanakana 0.1.0 · 花仮名
        </ThemedText>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset,
    gap: Spacing.three,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  streakCard: { borderRadius: Radius.card, padding: Spacing.three, gap: Spacing.two },
  streakRow: { flexDirection: 'row', justifyContent: 'space-between' },
  reviews: { alignItems: 'flex-end' },
  heat: { fontSize: 18, letterSpacing: 2 },
  list: { borderRadius: Radius.card, paddingHorizontal: Spacing.three },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowLabel: { fontSize: 16 },
  chevron: { fontSize: 22, lineHeight: 24 },
  version: { textAlign: 'center', marginTop: Spacing.two },
});
