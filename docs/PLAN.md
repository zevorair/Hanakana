# Hanakana 花仮名 – Master Plan

> Free, open-source, offline-first app for learning **Japanese, English and Indonesian** – from first words to real-life slang, with production practice (type, write, say).

**Brand:** Hanakana (花 = flower, 仮名 = kana; rhyming pair in the WaniKani tradition). Mark: hanko-style ink seal. Native-name screening, domain and trademark clearance still pending before public launch.

**Principles**

1. Real life over textbook – show what people actually say, with register labels.
2. Produce, don't just recognize – type it, write it, say it, use it in a scenario.
3. One deck format, three languages; each language can be target and UI.
4. Local-first, offline-capable, free core. No subscription, no account required.
5. Indonesian is first-class, not an afterthought.
6. Sustainable scope – no AI required, no backend until sync is needed.

---

## Platform

- **Mobile/tablet only** (iOS, Android). No desktop layout.
- **Expo (React Native) + TypeScript**, Expo Router.
- **iOS-style UI on both platforms**: real system components on iOS (Liquid Glass on iOS 26), iOS-styled recreation on Android (Lucent/glasscn approach, @expo/ui, expo-symbols, expo-glass-effect).
- Navigation: 4 tabs – **Learn · Review · Mine · You** – floating glass tab bar, minimize-on-scroll on iOS, Material-free on Android. Tablet ≥600dp: sidebar.
- Distribution: App Store and Play Store via EAS Build/Submit, plus Android APK. Apple Developer Program $99/yr and Google Play $25 once are project costs – never user subscriptions.

## Learning design

```
Item (word / sentence / scenario)
 ├─ facets (each an FSRS card): recognition · production-written · production-spoken · context-register
 └─ exercises: reveal · multiple choice · listen · type · write (canvas) · speak · register quiz · roleplay
```

- FSRS via `ts-fsrs`; desired retention 90%; facets of one item grouped per session.
- Grading: every exercise yields again/hard/good/easy; auto-graders only *suggest*, learner can override.
- Failure ladder: write → type → reveal; leech tag after 8 fails.
- Path per language: script/foundation → core 300 words → sentence mining → register & slang → scenarios.
- Register ladder on every card: formal / neutral / casual / slang, with "would you say this to your boss?" quizzes.
- Scenarios (scripted dialogue trees, no AI required): konbini, warung, cafe, office keigo, WhatsApp/LINE chat.
- Drawing: kana dojo + kanji on cards. KanjiVG stroke data; grading by stroke count/order/direction comparison (no ML); trace → guided → recall → in-context.

## Content

| Phase | JA | EN | ID |
|---|---|---|---|
| v0.1 | kana course + 100 words | 100 words | 100 words |
| v0.5 | 500 words | 500 | 500 |
| slang pack | 50 casual/net | 50 internet | 50 bahasa gaul |
| scenarios | konbini, ramen, station, izakaya, keigo, LINE | cafe, interview, small talk, texting | warung, Gojek, kantor, pasar, WhatsApp |

Quality gates per deck: native-speaker review label, license file, source list (Tatoeba IDs, JMdict seq), CI schema validation, dated slang entries.

## Deck format (core asset)

- Folder: `decks/{lang}/{deck-id}/` with `deck.json` (manifest), `cards.jsonl` (one card per line), optional `scenarios.jsonl`, `media/`, `LICENSE`, `README.md`.
- Card types: `kana | vocab | sentence | grammar | scenario`.
- Shared fields: stable `id` (`{lang}-{type}-{slug}`), `lang`, `gloss {en,id,ja}`, `reading`, `register`, `contexts`, `offensiveness 0–3`, `recognizeOnly`, `example {sentence, translations, source}`, `tags`, `media`.
- SRS state is separate: append-only `reviews(card_id, facet, grade, reviewed_at, duration_ms)`; cards derived and replayable.

## Releases

| Version | Scope | Done when |
|---|---|---|
| M0 | workspace, schema + validator, sample decks, iOS-style shell | app runs with 4 tabs + settings |
| M1 | study loop: card UI, FSRS, SQLite persistence, daily queue | 20 reviews survive restart |
| M2 | lessons UI, TTS, 3 beginner decks, notifications (local) | kana course completable |
| M2.5 | slang packs, register tags/quiz | "boss or friend?" works |
| M2.7 | production exercises: type, write (kana), fuzzy grader | write 10 kana from memory |
| M3 | mining: paste text → normalize → tokenize → lookup → card | `gw gpp kok` → 3 cards |
| M3.5 | scenario packs, book/real-life toggle | complete konbini scenario |
| M4 | stats, settings, a11y, perf/battery audit | 60fps on low-end Android |
| M5 (v0.5) | optional sync via self-hosted PocketBase | two devices converge |
| M6 (v1.0) | Anki .apkg import/export, shared decks | import Anki deck, keep scheduling |

## UI & style

**Paper & Ink**: paper `#FAF7F2`, ink `#1A1815`, JA vermilion `#C94F3D`, ID indigo `#2F4B7C`, EN amber `#B07D2B`, good `#3E7B4F`, again `#A94438`; dark `#151412` and optional OLED black. UI sans Inter/Noto Sans; target-language display Noto Serif JP / Source Serif 4; furigana ruby. iOS grouped inset lists for settings, chevrons for drill-ins, inline switches, destructive rows in Apple red.

## Animation

Tokens: press 120ms, enter 180ms ease-out, exit 140ms, flip 220ms, sheet 240ms spring(d28 s320). Reanimated worklets only; transform/opacity only.

- Settings: **Animation Full / Subtle / Off** (default Subtle), persisted; auto-respects OS Reduce Motion and Low Power Mode.
- Max one delight moment per session (summary stamp + haptic). No ambient loops, no parallax in study screens. Stagger only on first paint.
- Reduced mode keeps non-motion transitions (color) and always leaves content in its final state.

## Performance & battery

- 60fps target on mid-range Android; interaction <100ms; cold start <2s.
- FlashList, memoized rows, Zustand selectors, Skia canvas, expo-image, blur only on bars.
- Adaptive quality tiers A/B/C by device; OS reduce-motion and animation setting always win downward.
- Low Power Mode (`expo-battery`): drop to Subtle/Off, skip extras, delay sync/prefetch until charging.
- No polling; reminders via local notifications (`expo-notifications`), background work only via expo-background-task when sync needs it (min 15 min, system-scheduled).
- Dark theme default at night; optional OLED black; keep-awake only during review.

## Notifications

- Local-first: review-due reminder (chosen time), soft streak nudge; max 1/day; quiet hours; no shaming copy.
- **Soft prompt** after the 3rd completed session – never on first launch. One shot on iOS; if denied, deep-link to system settings.
- Android 13+: create notification channel before requesting permission. Exact alarms only if user picks exact time.

## Brand

- Hanakana, seal mark, taglines – EN "Say it like they do." · ID "Biar nyambung, bukan cuma hafal." · JA 使える言葉から。
- Voice: warm, plain, no exclamation marks, no "AI-powered", no hype.
- Pre-launch checks: radio test, app stores, domain + handles, JPO/USPTO/DJKI knockout, native-speaker meaning check in EN/ID/JA.

## Sustainability

Donations (GitHub Sponsors) cover domain and optional sync server. No ads, no data selling, no subscription.

## Risks

1. Slang/content rot → dated entries, native review queue.
2. Non-commercial dictionary data (Kateglo/Sastrawi, Kamusalay) → keep data pluggable, document licenses.
3. Handwriting grading false negatives → stroke comparison + override, never ML-first.
4. Scope creep → one track per release.
5. Crowded mining space → stay "beginner + ID-first + production + mobile".

## Open decisions

- [x] Brand: Hanakana (clearance pending)
- [x] Platform: Expo React Native, iOS-style everywhere
- [x] Business: no subscription
- [ ] Code license: MIT vs AGPL (recommend AGPL for code, CC BY-SA 4.0 for content)
- [ ] Slang track in v0.1 or v0.2
