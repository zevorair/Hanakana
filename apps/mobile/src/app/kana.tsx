import { gradeCharacter, KANA_REFERENCES, normalizeCharacter } from '@hanakana/draw';
import { useMemo, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { KANA_ROMAJI } from '@/data/kana-romaji';
import { useTheme } from '@/hooks/use-theme';
import { logFacetReview } from '@/lib/db';

type Point = { x: number; y: number };
type Ink = { strokes: Point[][]; current: Point[] };
type Feedback = { text: string; tone: 'good' | 'warn' | 'bad' };

const emptyInk: Ink = { strokes: [], current: [] };

function pixelPath(points: Point[]): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  return `M ${first.x} ${first.y} ${rest.map((p) => `L ${p.x} ${p.y}`).join(' ')}`;
}

function unitPath(points: Point[], width: number, height: number): string {
  return pixelPath(points.map((p) => ({ x: p.x * width, y: p.y * height })));
}

export default function KanaScreen() {
  const theme = useTheme();
  const [drillIndex, setDrillIndex] = useState(0);
  const [ink, setInk] = useState<Ink>(emptyInk);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [canvas, setCanvas] = useState({ width: 0, height: 0 });

  const reference = KANA_REFERENCES[drillIndex];
  const romaji = KANA_ROMAJI[reference.character] ?? '';

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          const point = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
          setInk((prev) => ({ ...prev, current: [point] }));
          setFeedback(null);
        },
        onPanResponderMove: (event) => {
          const point = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
          setInk((prev) => ({ ...prev, current: [...prev.current, point] }));
        },
        onPanResponderRelease: () => {
          setInk((prev) =>
            prev.current.length > 1
              ? { strokes: [...prev.strokes, prev.current], current: [] }
              : { ...prev, current: [] },
          );
        },
        onPanResponderTerminate: () => {
          setInk((prev) => ({ ...prev, current: [] }));
        },
      }),
    [],
  );

  const onCanvasLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setCanvas({ width, height });
  };

  const check = () => {
    if (ink.strokes.length === 0) {
      setFeedback({ text: 'Draw the kana first.', tone: 'warn' });
      return;
    }
    const normalized = normalizeCharacter(ink.strokes, canvas.width, canvas.height);
    const result = gradeCharacter(
      normalized,
      reference.strokes.map((stroke) => stroke.points),
    );
    const label = result.grade === 'easy' || result.grade === 'good' ? 'Good' : result.grade === 'hard' ? 'Almost' : 'Try again';
    setFeedback({
      text: `${label} – ${result.score}/100 · ${ink.strokes.length}/${reference.strokeCount} strokes · saved to review`,
      tone: result.grade === 'easy' || result.grade === 'good' ? 'good' : result.grade === 'hard' ? 'warn' : 'bad',
    });
    logFacetReview(`ja-kana-${romaji}`, 'production-written', result.grade).catch(() => {});
  };

  const nextDrill = () => {
    setDrillIndex((i) => (i + 1) % KANA_REFERENCES.length);
    setInk(emptyInk);
    setFeedback(null);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.content}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}>
          {KANA_REFERENCES.map((item, i) => (
            <Pressable
              key={item.character}
              onPress={() => {
                setDrillIndex(i);
                setInk(emptyInk);
                setFeedback(null);
              }}
              style={[
                styles.chip,
                { backgroundColor: i === drillIndex ? theme.text : theme.backgroundElement },
              ]}>
              <ThemedText style={{ color: i === drillIndex ? theme.background : theme.text }}>
                {item.character}
              </ThemedText>
            </Pressable>
          ))}
        </ScrollView>

        <ThemedText themeColor="textSecondary" style={styles.hint}>
          Draw 「{reference.character}」 ({romaji}) – {reference.strokeCount} strokes
        </ThemedText>

        <View
          style={[styles.canvas, { backgroundColor: theme.backgroundElement }]}
          onLayout={onCanvasLayout}
          {...responder.panHandlers}>
          <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
            {canvas.width > 0
              ? reference.strokes.map((stroke, i) => (
                  <Path
                    key={`ref-${i}`}
                    d={unitPath(stroke.points, canvas.width, canvas.height)}
                    stroke={theme.text}
                    strokeOpacity={0.16}
                    strokeWidth={6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                ))
              : null}
            {[...ink.strokes, ink.current].map((points, i) => (
              <Path
                key={`ink-${i}`}
                d={pixelPath(points)}
                stroke={theme.text}
                strokeWidth={10}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ))}
          </Svg>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={() => setInk((prev) => ({ ...prev, strokes: prev.strokes.slice(0, -1) }))}
            style={[styles.secondaryButton, { borderColor: theme.separator }]}>
            <ThemedText>Undo</ThemedText>
          </Pressable>
          <Pressable
            onPress={() => {
              setInk(emptyInk);
              setFeedback(null);
            }}
            style={[styles.secondaryButton, { borderColor: theme.separator }]}>
            <ThemedText>Clear</ThemedText>
          </Pressable>
          <Pressable
            onPress={check}
            style={[styles.primaryButton, { backgroundColor: theme.text }]}>
            <ThemedText style={{ color: theme.background, fontWeight: '600' }}>Check</ThemedText>
          </Pressable>
        </View>

        {feedback ? (
          <ThemedText
            style={[
              styles.feedback,
              {
                color:
                  feedback.tone === 'good'
                    ? theme.good
                    : feedback.tone === 'warn'
                      ? theme.accent
                      : theme.again,
              },
            ]}>
            {feedback.text}
          </ThemedText>
        ) : null}

        <Pressable onPress={nextDrill} style={styles.nextRow}>
          <ThemedText themeColor="textSecondary">Next kana ›</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.three,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  chips: { flexDirection: 'row', gap: Spacing.two, paddingHorizontal: Spacing.two },
  chip: {
    width: 48,
    height: 48,
    borderRadius: Radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: { textAlign: 'center' },
  canvas: {
    aspectRatio: 1,
    borderRadius: Radius.card,
    overflow: 'hidden',
    width: '100%',
  },
  actions: { flexDirection: 'row', gap: Spacing.two },
  secondaryButton: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButton: {
    flex: 2,
    borderRadius: Radius.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  feedback: { textAlign: 'center' },
  nextRow: { alignItems: 'center', paddingVertical: Spacing.two },
});
