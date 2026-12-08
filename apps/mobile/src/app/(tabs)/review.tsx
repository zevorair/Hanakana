import type { GradeName } from '@hanakana/srs';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { sampleCards } from '@/data/sample-deck';
import { useTheme } from '@/hooks/use-theme';
import { useAnimation } from '@/lib/animation';
import { getDueCards, gradeCard, type DueCard } from '@/lib/db';
import { useReminders } from '@/lib/reminders';

const contentById = new Map(sampleCards.map((card) => [card.id, card]));

const grades: { label: string; grade: GradeName; colorKey: 'again' | 'textSecondary' | 'good' | 'accentId' }[] = [
  { label: 'Again', grade: 'again', colorKey: 'again' },
  { label: 'Hard', grade: 'hard', colorKey: 'textSecondary' },
  { label: 'Good', grade: 'good', colorKey: 'good' },
  { label: 'Easy', grade: 'easy', colorKey: 'accentId' },
];

export default function ReviewScreen() {
  const theme = useTheme();
  const { mode } = useAnimation();
  const { maybePrompt } = useReminders();
  const [queue, setQueue] = useState<DueCard[] | null>(null);
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const load = useCallback(() => {
    getDueCards().then((due) => {
      setPosition(0);
      setRevealed(false);
      setQueue(due);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const current = queue?.[position];
  const content = current ? contentById.get(current.cardId) : undefined;
  const total = queue?.length ?? 0;
  const finished = queue !== null && position >= total;

  const entering =
    mode === 'off' ? undefined : mode === 'full' ? FadeInDown.duration(220) : FadeIn.duration(160);

  const grade = useCallback(
    async (g: GradeName) => {
      if (!current) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setRevealed(false);
      setPosition((p) => p + 1);
      await gradeCard(current, g);
      if (queue && position + 1 >= queue.length) maybePrompt();
    },
    [current, maybePrompt, position, queue],
  );

  if (queue === null) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator color={theme.text} />
      </ThemedView>
    );
  }

  if (finished) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
          <Animated.View entering={entering} key="done" style={styles.center}>
            <View style={[styles.stamp, { borderColor: theme.accent }]}>
              <ThemedText style={[styles.stampText, { color: theme.accent }]}>花</ThemedText>
            </View>
            <ThemedText type="subtitle">Session done</ThemedText>
            <ThemedText themeColor="textSecondary">
              {total === 0 ? 'Nothing due right now.' : `${total} cards reviewed`}
            </ThemedText>
            <Pressable
              onPress={load}
              style={[styles.primaryButton, { backgroundColor: theme.text }]}>
              <ThemedText style={{ color: theme.background, fontWeight: '600' }}>
                Check again
              </ThemedText>
            </Pressable>
          </Animated.View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  if (!current || !content) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
          <Animated.View entering={entering} key="empty" style={styles.center}>
            <ThemedText type="subtitle">Nothing due</ThemedText>
            <ThemedText themeColor="textSecondary">Come back tomorrow – or mine something new.</ThemedText>
            <Pressable
              onPress={load}
              style={[styles.primaryButton, { backgroundColor: theme.text }]}>
              <ThemedText style={{ color: theme.background, fontWeight: '600' }}>
                Check again
              </ThemedText>
            </Pressable>
          </Animated.View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {position + 1} / {total}
          </ThemedText>
          <View style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.accent, width: `${(position / total) * 100}%` },
              ]}
            />
          </View>
        </View>

        <Animated.View key={`${current.cardId}-${revealed}`} entering={entering} style={styles.cardArea}>
          <ThemedText style={styles.front}>{content.front}</ThemedText>
          {content.reading ? (
            <ThemedText themeColor="textSecondary" style={styles.reading}>
              {content.reading}
            </ThemedText>
          ) : null}
          {revealed ? (
            <View style={styles.answer}>
              <ThemedText style={styles.gloss}>{content.gloss}</ThemedText>
              {content.example ? (
                <ThemedText themeColor="textSecondary" style={styles.example}>
                  「{content.example}」
                </ThemedText>
              ) : null}
            </View>
          ) : null}
        </Animated.View>

        {revealed ? (
          <View style={styles.grades}>
            {grades.map((g) => (
              <Pressable
                key={g.label}
                onPress={() => grade(g.grade)}
                style={({ pressed }) => [
                  styles.gradeButton,
                  { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.6 : 1 },
                ]}>
                <ThemedText style={[styles.gradeLabel, { color: theme[g.colorKey] }]}>
                  {g.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        ) : (
          <Pressable
            onPress={() => setRevealed(true)}
            style={[styles.primaryButton, { backgroundColor: theme.text }]}>
            <ThemedText style={{ color: theme.background, fontWeight: '600' }}>
              Show answer
            </ThemedText>
          </Pressable>
        )}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  header: { gap: Spacing.two, paddingTop: Spacing.three },
  progressTrack: { height: 4, borderRadius: Radius.pill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: Radius.pill },
  cardArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  front: { fontSize: 48, fontWeight: '500' },
  reading: { fontSize: 18 },
  answer: { alignItems: 'center', gap: Spacing.two, marginTop: Spacing.three },
  gloss: { fontSize: 20, textAlign: 'center' },
  example: { fontSize: 15, textAlign: 'center' },
  grades: { flexDirection: 'row', gap: Spacing.two, marginBottom: Spacing.two },
  gradeButton: { flex: 1, borderRadius: Radius.button, paddingVertical: 14, alignItems: 'center' },
  gradeLabel: { fontSize: 14, fontWeight: '600' },
  primaryButton: {
    borderRadius: Radius.button,
    paddingVertical: 14,
    paddingHorizontal: Spacing.four,
    alignItems: 'center',
    marginBottom: Spacing.two,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three },
  stamp: {
    width: 88,
    height: 88,
    borderRadius: Radius.card,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  stampText: { fontSize: 44 },
});
