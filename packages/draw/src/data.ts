import kanaA from '../data/kana/03042.json';
import kanaE from '../data/kana/03048.json';
import kanaI from '../data/kana/03044.json';
import kanaO from '../data/kana/0304a.json';
import kanaU from '../data/kana/03046.json';

import type { Point } from './geometry.ts';

type Direction = { dx: number; dy: number; angle: number };

type RawStroke = {
  points: [number, number][];
  direction: Direction;
  isCurl: boolean;
};

type RawKanaFile = {
  character: string;
  codepoint: string;
  strokeCount: number;
  strokes: RawStroke[];
  license: string;
};

export type ReferenceStroke = {
  points: Point[];
  direction: Direction;
  isCurl: boolean;
};

export type ReferenceKana = {
  character: string;
  codepoint: string;
  strokeCount: number;
  strokes: ReferenceStroke[];
};

const RAW_FILES = [kanaA, kanaI, kanaU, kanaE, kanaO] as unknown as RawKanaFile[];

export const KANA_REFERENCES: ReferenceKana[] = RAW_FILES.map((file) => ({
  character: file.character,
  codepoint: file.codepoint,
  strokeCount: file.strokeCount,
  strokes: file.strokes.map((stroke) => ({
    points: stroke.points.map(([x, y]) => ({ x, y })),
    direction: stroke.direction,
    isCurl: stroke.isCurl,
  })),
}));

export function getKanaReference(character: string): ReferenceKana | undefined {
  return KANA_REFERENCES.find((kana) => kana.character === character);
}
