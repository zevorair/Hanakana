import assert from 'node:assert/strict';
import { test } from 'node:test';

import { dtw, gradeCharacter, normalizeCharacter, resample } from './geometry.ts';

test('resample keeps count and endpoints', () => {
  const line = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
  ];
  const resampled = resample(line, 8);
  assert.equal(resampled.length, 8);
  assert.deepEqual(resampled[0], { x: 0, y: 0 });
  assert.ok(Math.abs(resampled[7].x - 10) < 1e-9);
});

test('dtw is smaller for identical strokes than for unrelated ones', () => {
  const a = resample([
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ]);
  const b = resample([
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ]);
  const c = resample([
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ]);
  assert.ok(dtw(a, b) < dtw(a, c));
});

test('normalizeCharacter maps a drawing into the unit square', () => {
  const normalized = normalizeCharacter(
    [
      [
        { x: 50, y: 50 },
        { x: 150, y: 50 },
      ],
    ],
    200,
    200,
  );
  const xs = normalized[0].map((p) => p.x);
  assert.equal(Math.min(...xs), 0);
  assert.equal(Math.max(...xs), 1);
});

test('gradeCharacter rewards the exact stroke count', () => {
  const reference = [
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
    [
      { x: 0, y: 0.5 },
      { x: 1, y: 0.5 },
    ],
  ];
  const exact = gradeCharacter(reference, reference);
  const missing = gradeCharacter([reference[0]], reference);
  assert.ok(exact.score > missing.score);
});
