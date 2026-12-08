import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { Card, DeckManifest } from './schema.ts';

type Problem = { file: string; message: string };

const problems: Problem[] = [];

function fail(file: string, message: string) {
  problems.push({ file, message });
}

function findDeckDirs(root: string): string[] {
  const dirs: string[] = [];
  for (const lang of readdirSync(root)) {
    const langDir = join(root, lang);
    if (!existsSync(langDir)) continue;
    for (const deck of readdirSync(langDir)) {
      const dir = join(langDir, deck);
      if (existsSync(join(dir, 'deck.json'))) dirs.push(dir);
    }
  }
  return dirs;
}

function main() {
  const root = resolve(process.argv[2] ?? '../../decks');
  if (!existsSync(root)) {
    console.error(`decks folder not found: ${root}`);
    process.exit(1);
  }

  const seenIds = new Map<string, string>();
  let cardTotal = 0;
  let deckTotal = 0;

  for (const dir of findDeckDirs(root)) {
    const manifestPath = join(dir, 'deck.json');
    const manifest = DeckManifest.safeParse(JSON.parse(readFileSync(manifestPath, 'utf8')));
    if (!manifest.success) {
      for (const issue of manifest.error.issues) {
        fail(manifestPath, `${issue.path.join('.') || '(root)'}: ${issue.message}`);
      }
      continue;
    }
    deckTotal += 1;

    const folderLang = dir.split(/[\\/]/).at(-2);
    if (manifest.data.targetLang !== folderLang) {
      fail(manifestPath, `targetLang "${manifest.data.targetLang}" does not match folder "${folderLang}"`);
    }

    const cardsPath = join(dir, 'cards.jsonl');
    if (!existsSync(cardsPath)) {
      fail(dir, 'missing cards.jsonl');
      continue;
    }

    const lines = readFileSync(cardsPath, 'utf8')
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0);

    lines.forEach((line, i) => {
      const where = `${cardsPath}:${i + 1}`;
      let raw: unknown;
      try {
        raw = JSON.parse(line);
      } catch {
        fail(where, 'invalid JSON');
        return;
      }
      const parsed = Card.safeParse(raw);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          fail(where, `${issue.path.join('.') || '(root)'}: ${issue.message}`);
        }
        return;
      }
      const card = parsed.data;
      const prev = seenIds.get(card.id);
      if (prev) fail(where, `duplicate card id "${card.id}" (also in ${prev})`);
      else seenIds.set(card.id, where);
      if (!card.id.startsWith(`${card.lang}-`)) {
        fail(where, `id "${card.id}" does not start with lang "${card.lang}"`);
      }
      if (card.media.audio && !existsSync(join(dir, card.media.audio))) {
        fail(where, `media file not found: ${card.media.audio}`);
      }
    });

    if (lines.length !== manifest.data.cardCount) {
      fail(manifestPath, `cardCount ${manifest.data.cardCount} != ${lines.length} cards in cards.jsonl`);
    }
    cardTotal += lines.length;
  }

  if (problems.length > 0) {
    console.error(`x ${problems.length} problem(s):`);
    for (const p of problems) console.error(`  ${p.file}\n    ${p.message}`);
    process.exit(1);
  }
  console.log(`ok: ${deckTotal} deck(s), ${cardTotal} card(s) valid`);
}

main();
