import * as SQLite from 'expo-sqlite';

import {
  deserializeCard,
  newScheduledCard,
  reviewCard,
  serializeCard,
  type Facet,
  type GradeName,
  type ScheduledCard,
} from '@hanakana/srs';

import { sampleCards } from '@/data/sample-deck';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb() {
  dbPromise ??= init();
  return dbPromise;
}

async function init() {
  const db = await SQLite.openDatabaseAsync('hanakana.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS cards (
      card_id TEXT NOT NULL,
      facet TEXT NOT NULL,
      state TEXT NOT NULL,
      due INTEGER NOT NULL,
      PRIMARY KEY (card_id, facet)
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      card_id TEXT NOT NULL,
      facet TEXT NOT NULL,
      grade TEXT NOT NULL,
      reviewed_at INTEGER NOT NULL
    );
  `);
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM cards');
  if (!row || row.n === 0) {
    for (const card of sampleCards) {
      const scheduled = newScheduledCard(card.id, 'recognition');
      await db.runAsync(
        'INSERT INTO cards (card_id, facet, state, due) VALUES (?, ?, ?, ?)',
        scheduled.cardId,
        scheduled.facet,
        serializeCard(scheduled),
        scheduled.fsrs.due.getTime(),
      );
    }
  }
  return db;
}

export type DueCard = {
  cardId: string;
  facet: Facet;
  scheduled: ScheduledCard;
};

export async function getDueCards(limit = 20): Promise<DueCard[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ card_id: string; facet: string; state: string }>(
    'SELECT card_id, facet, state FROM cards WHERE due <= ? ORDER BY due ASC LIMIT ?',
    Date.now(),
    limit,
  );
  return rows.map((row) => ({
    cardId: row.card_id,
    facet: row.facet as Facet,
    scheduled: deserializeCard(row.state),
  }));
}

export async function countDue(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM cards WHERE due <= ?',
    Date.now(),
  );
  return row?.n ?? 0;
}

export async function gradeCard(due: DueCard, grade: GradeName): Promise<ScheduledCard> {
  const db = await getDb();
  const now = new Date();
  const next = reviewCard(due.scheduled, grade, now);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE cards SET state = ?, due = ? WHERE card_id = ? AND facet = ?',
      serializeCard(next),
      next.fsrs.due.getTime(),
      next.cardId,
      next.facet,
    );
    await db.runAsync(
      'INSERT INTO reviews (card_id, facet, grade, reviewed_at) VALUES (?, ?, ?, ?)',
      next.cardId,
      next.facet,
      grade,
      now.getTime(),
    );
  });
  return next;
}

export async function logFacetReview(cardId: string, facet: Facet, grade: GradeName): Promise<void> {
  const db = await getDb();
  const now = new Date();
  const row = await db.getFirstAsync<{ state: string }>(
    'SELECT state FROM cards WHERE card_id = ? AND facet = ?',
    cardId,
    facet,
  );
  const base = row ? deserializeCard(row.state) : newScheduledCard(cardId, facet, now);
  const next = reviewCard(base, grade, now);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO cards (card_id, facet, state, due) VALUES (?, ?, ?, ?)
       ON CONFLICT(card_id, facet) DO UPDATE SET state = excluded.state, due = excluded.due`,
      next.cardId,
      next.facet,
      serializeCard(next),
      next.fsrs.due.getTime(),
    );
    await db.runAsync(
      'INSERT INTO reviews (card_id, facet, grade, reviewed_at) VALUES (?, ?, ?, ?)',
      cardId,
      facet,
      grade,
      now.getTime(),
    );
  });
}
