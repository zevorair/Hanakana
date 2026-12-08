export type Point = { x: number; y: number };

export type Grade = 'again' | 'hard' | 'good' | 'easy';

export type CharacterGrade = {
  score: number;
  grade: Grade;
  matchedStrokes: number;
  expectedStrokes: number;
};

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export function pathLength(points: Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += dist(points[i - 1], points[i]);
  return total;
}

/** Resample a polyline to exactly n points, evenly spaced by arc length. */
export function resample(points: Point[], n = 32): Point[] {
  if (points.length === 0) return [];
  if (points.length === 1 || pathLength(points) === 0) {
    return Array.from({ length: n }, () => ({ ...points[0] }));
  }
  const step = pathLength(points) / (n - 1);
  const out: Point[] = [{ ...points[0] }];
  let prev = points[0];
  let travelled = 0;
  let i = 1;
  while (i < points.length && out.length < n) {
    const cur = points[i];
    const seg = dist(prev, cur);
    if (travelled + seg >= step) {
      const t = (step - travelled) / seg;
      const p = { x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t };
      out.push(p);
      prev = p;
      travelled = 0;
    } else {
      travelled += seg;
      prev = cur;
      i += 1;
    }
  }
  while (out.length < n) out.push({ ...points[points.length - 1] });
  return out;
}

/**
 * Convert canvas-pixel strokes into the unit square, normalised by the
 * drawing's own bounding box (same frame as the KanjiVG reference data).
 */
export function normalizeCharacter(
  strokes: Point[][],
  canvasWidth: number,
  canvasHeight: number,
): Point[][] {
  if (canvasWidth <= 0 || canvasHeight <= 0) return [];
  const scaled = strokes.map((stroke) =>
    stroke.map((p) => ({ x: p.x / canvasWidth, y: p.y / canvasHeight })),
  );
  const all = scaled.flat();
  if (all.length === 0) return [];
  const minX = Math.min(...all.map((p) => p.x));
  const minY = Math.min(...all.map((p) => p.y));
  const maxX = Math.max(...all.map((p) => p.x));
  const maxY = Math.max(...all.map((p) => p.y));
  const span = Math.max(maxX - minX, maxY - minY) || 1;
  return scaled.map((stroke) =>
    stroke.map((p) => ({ x: (p.x - minX) / span, y: (p.y - minY) / span })),
  );
}

/** Dynamic Time Warping distance, normalised by path length. */
export function dtw(a: Point[], b: Point[]): number {
  const n = a.length;
  const m = b.length;
  if (n === 0 || m === 0) return 1;
  const cost: number[][] = Array.from({ length: n }, () => new Array<number>(m).fill(Infinity));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const d = dist(a[i], b[j]);
      if (i === 0 && j === 0) {
        cost[i][j] = d;
        continue;
      }
      const prev = Math.min(
        i > 0 ? cost[i - 1][j] : Infinity,
        j > 0 ? cost[i][j - 1] : Infinity,
        i > 0 && j > 0 ? cost[i - 1][j - 1] : Infinity,
      );
      cost[i][j] = d + prev;
    }
  }
  return cost[n - 1][m - 1] / (n + m);
}

/**
 * Grade a drawn character against reference strokes (both in unit space).
 * Heuristic weights – tune against real learner data before trusting scores.
 */
export function gradeCharacter(drawn: Point[][], reference: Point[][]): CharacterGrade {
  const expected = reference.length;
  const got = drawn.length;
  const countPenalty = Math.abs(got - expected) * 18;
  const pairs = Math.min(got, expected);
  let distanceSum = 0;
  for (let i = 0; i < pairs; i++) {
    const d = dtw(resample(drawn[i]), resample(reference[i]));
    distanceSum += Math.min(1, d * 4);
  }
  const avg = pairs > 0 ? distanceSum / pairs : 1;
  const score = Math.max(0, Math.round(100 - avg * 60 - countPenalty));
  const grade: Grade = score >= 92 ? 'easy' : score >= 78 ? 'good' : score >= 55 ? 'hard' : 'again';
  return { score, grade, matchedStrokes: pairs, expectedStrokes: expected };
}
