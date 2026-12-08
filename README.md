# Hanakana 花仮名

A free, open-source, offline-first language app for learning **Japanese, English and Indonesian** – beginner lessons, spaced repetition, real-life scenarios, slang/register training, and kana/kanji handwriting.

No subscription. No accounts required. Progress stays on your device; sync is optional and self-hosted.

## Monorepo layout

```
apps/mobile          Expo (React Native) app – iOS-style UI on iOS and Android
packages/schema      Deck/card zod schema + validator CLI
decks/{ja,en,id}     Learning content (JSONL + manifest), own licenses
docs/                PLAN.md (product plan), RESEARCH.md (research notes)
```

## Commands

```bash
npm install          # install everything (workspaces)
npm run app          # start the Expo dev server
npm run validate     # validate all decks against the schema
npm run typecheck    # typecheck all workspaces
```

## Status

M0 – foundation: workspace, deck schema + validator, sample decks, iOS-style app shell (4 tabs, settings, animation setting).

## License

- Code: [AGPL-3.0](LICENSE)
- Learning content (`decks/`): [CC BY-SA 4.0](LICENSE-CONTENT)
- Third-party data keeps its own licenses (e.g. KanjiVG-derived kana stroke data – see `packages/draw/data/ATTRIBUTION.md`)
