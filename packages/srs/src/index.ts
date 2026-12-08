import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';

export const FACETS = [
  'recognition',
  'production-written',
  'production-spoken',
  'context-register',
] as const;
export type Facet = (typeof FACETS)[number];

export const GRADE = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
} as const;
export type GradeName = keyof typeof GRADE;

export type ScheduledCard = {
  cardId: string;
  facet: Facet;
  fsrs: Card;
};

const scheduler = fsrs({ enable_fuzz: false });

export function newScheduledCard(cardId: string, facet: Facet, now = new Date()): ScheduledCard {
  const card = createEmptyCard(now);
  return { cardId, facet, fsrs: card };
}

export function reviewCard(card: ScheduledCard, grade: GradeName, now = new Date()): ScheduledCard {
  const { card: next } = scheduler.next(card.fsrs, now, GRADE[grade]);
  return { ...card, fsrs: next };
}

export function isDue(card: ScheduledCard, now = new Date()): boolean {
  return card.fsrs.due.getTime() <= now.getTime();
}

export function serializeCard(card: ScheduledCard): string {
  return JSON.stringify(card);
}

export function deserializeCard(json: string): ScheduledCard {
  const parsed = JSON.parse(json) as ScheduledCard;
  parsed.fsrs.due = new Date(parsed.fsrs.due);
  if (parsed.fsrs.last_review) parsed.fsrs.last_review = new Date(parsed.fsrs.last_review);
  return parsed;
}
