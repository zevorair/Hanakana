import { z } from 'zod';

export const LANG = z.enum(['ja', 'en', 'id']);
export type Lang = z.infer<typeof LANG>;

export const REGISTER = z.enum(['formal', 'polite', 'neutral', 'casual', 'slang', 'net']);
export type Register = z.infer<typeof REGISTER>;

const Gloss = z.object({
  ja: z.string().min(1).max(120).optional(),
  en: z.string().min(1).max(120).optional(),
  id: z.string().min(1).max(120).optional(),
});
const LocalizedText = z.object({
  ja: z.string().min(1).optional(),
  en: z.string().min(1).optional(),
  id: z.string().min(1).optional(),
});

export const Example = z.object({
  sentence: z.string().min(1),
  translations: Gloss.optional(),
  source: z.string().min(1),
  audio: z.string().optional(),
});

const BaseCard = z.object({
  id: z
    .string()
    .regex(/^(ja|en|id)-(kana|vocab|sentence|grammar|scenario)-[a-z0-9-]+$/),
  lang: LANG,
  gloss: Gloss.optional(),
  register: REGISTER.optional(),
  contexts: z.array(z.string()).default([]),
  offensiveness: z.number().int().min(0).max(3).default(0),
  recognizeOnly: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  media: z
    .object({ audio: z.string().optional(), image: z.string().optional() })
    .default({}),
  notes: LocalizedText.optional(),
});

export const KanaCard = BaseCard.extend({
  type: z.literal('kana'),
  front: z.string().min(1),
  romaji: z.string().min(1),
  strokes: z.string().regex(/^kanjivg:[0-9a-f]+$/).optional(),
});

export const VocabCard = BaseCard.extend({
  type: z.literal('vocab'),
  front: z.string().min(1),
  reading: z.string().optional(),
  pos: z.string().optional(),
  frequencyRank: z.number().int().positive().optional(),
  formalEquivalent: z.string().optional(),
  example: Example.optional(),
});

export const SentenceCard = BaseCard.extend({
  type: z.literal('sentence'),
  front: z.string().min(1),
  reading: z.string().optional(),
  example: Example.optional(),
});

export const GrammarCard = BaseCard.extend({
  type: z.literal('grammar'),
  front: z.string().min(1),
});

export const Card = z
  .discriminatedUnion('type', [KanaCard, VocabCard, SentenceCard, GrammarCard])
  .superRefine((card, ctx) => {
    if (card.offensiveness === 3 && !card.recognizeOnly) {
      ctx.addIssue({
        code: 'custom',
        message: 'offensiveness 3 requires recognizeOnly: true',
        path: ['recognizeOnly'],
      });
    }
    if (card.type !== 'kana' && (!card.gloss || Object.keys(card.gloss).length === 0)) {
      ctx.addIssue({
        code: 'custom',
        message: 'at least one gloss (en/id/ja) is required',
        path: ['gloss'],
      });
    }
    if (
      card.type === 'vocab' &&
      card.lang === 'ja' &&
      !card.reading &&
      /[\u4e00-\u9fff]/.test(card.front)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Japanese vocab containing kanji requires a reading',
        path: ['reading'],
      });
    }
  });

export type Card = z.infer<typeof Card>;

export const DeckManifest = z.object({
  schemaVersion: z.literal(1),
  id: z.string().regex(/^(ja|en|id)-[a-z0-9-]+$/),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  name: LocalizedText,
  description: LocalizedText.optional(),
  targetLang: LANG,
  glossLangs: z.array(LANG).min(1),
  level: z.object({ system: z.string(), value: z.string() }).optional(),
  cardCount: z.number().int().nonnegative(),
  license: z.string().min(1),
  authors: z.array(z.string()).default([]),
  sources: z.array(z.string()).default([]),
  created: z.string(),
  updated: z.string(),
});

export type DeckManifest = z.infer<typeof DeckManifest>;
