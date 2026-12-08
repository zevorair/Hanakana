# Research notes

Condensed findings from planning research. Sources listed per topic; full URLs were captured during the planning session.

## Mobile web / app UI

- Touch targets: 24px min (WCAG 2.5.8 AA), 44×44 (Apple HIG, WCAG 2.5.5), 48dp (Material). Grow hit area with a pseudo-element; detect touch with `(pointer: coarse)`, not viewport width.
- Safe areas: `env(safe-area-inset-*)` with `0px` fallback; `viewport-fit=cover`; Chrome 135+ Android is edge-to-edge.
- Viewport units: `svh/lvh/dvh`; `min-height: 100dvh` for app shells; don't animate layout through safe-area padding.
- iOS zooms focused inputs below 16px font size – set `max(16px, 1rem)`; never disable pinch zoom (`user-scalable=no` violates WCAG 1.4.4).
- `touch-action: none` only on drawing canvases; `manipulation` on buttons.

## iOS navigation (HIG / WWDC25 "Liquid Glass")

- Tab bar: persistent top-level navigation, floats above content on iOS 26, can minimize on scroll (`tabBarMinimizeBehavior(.onScrollDown)`), search gets a dedicated trailing tab.
- Liquid Glass is for the navigation layer only; use sparingly, never in content; system components adopt it automatically.
- Use standard components (SwiftUI/UIKit) to inherit accessibility behavior (reduce transparency/motion adapt automatically).
- Sidebar-adaptable tab bars on iPad (`TabViewStyle.sidebarAdaptable`).

## Android navigation (Material 3)

- Navigation bar: 3–5 destinations, icon + label always, filled icon for active, active indicator expands from icon center, vertical items on phones, horizontal on tablets (600–839dp), navigation rail on larger.
- Hidden on scroll is allowed but never with a screen reader active; re-tap scrolls to top; state preserved per destination; no swipe between destinations.

## Animation & reduced motion

- `prefers-reduced-motion` / iOS Reduce Motion / Android Remove animations; Reanimated `ReduceMotion.System`.
- Don't globally set `animation-duration: 0.01ms` (can be more jarring); reduce per animation; keep color transitions; keep final state visible.
- Apple's Reduced Motion criteria: disable/change multi-axis, spinning, parallax, auto-advancing motion; replace with dissolve/fade/color shift rather than removing meaning-carrying motion.

## App stack (2026 comparison)

- React Native + Expo: native UI driven by JS/TS, new architecture (Fabric/TurboModules/JSI/Hermes), Expo is the recommended toolchain.
- Flutter: own engine (Impeller), best animation/graphics ceiling, Dart, identical UI everywhere.
- Capacitor: existing web app in a native WebView shell – max reuse, WebView ceiling.
- Decision for Hanakana: Expo RN (TS reuse, native tabs, Reanimated, Skia).

## Codebase architecture (clean, AI-readable)

- Monorepo: `apps/` deployables + `packages/` libraries; apps import packages, never the reverse.
- Feature-first vertical slices (`features/<name>/{ui,model,api,lib}`), one-way dependencies (app → features → entities → shared), public API per module, no sideways feature imports, no cycles.
- Enforce boundaries with lint rules (`import/no-restricted-paths`, `eslint-plugin-boundaries`, Biome `noRestrictedImports`) – README rules break in week one.
- Avoid barrel files in app code (build cost, tree-shaking, cycles); keep them for published packages.
- Move code to `shared/` only when a second consumer exists. Colocate tests with code.
- Yomitan example: runtime (`ext/`) vs build tooling (`dev/`) vs tests vs benches; framework-free TS core reusable outside the extension.

## Drawing / handwriting

- Pointer Events pipeline: `pointerdown/move/up/cancel`, `setPointerCapture`, `getCoalescedEvents()` (Safari 18.2+), pressure from pens else speed-derived width.
- `perfect-freehand` (MIT) for variable-width ink; `signature_pad` (MIT, ~5KB gz) for finished signature-style strokes; render in `requestAnimationFrame`; canvas scaled by devicePixelRatio.
- Grading without ML: resample strokes, compare count/order/start/end/direction against KanjiVG reference; suggest grade, allow override.
- Apple Pencil Scribble can swallow pointer events in some contexts; keep a touch fallback.

## Notifications

- Local notifications need no server; push needs a dev build (Expo Go lacks push on Android since SDK 53).
- Soft-prompt permission after demonstrated value; iOS gives one system prompt shot; read `ios.status` for granular state.
- Android 13+: channel must exist before the permission prompt. Android 12+/14: exact alarms need `SCHEDULE_EXACT_ALARM` (denied by default on 14) – prefer inexact daily triggers.

## Battery

- `expo-battery` `useLowPowerMode()` – treat as the user's explicit "save power" signal: disable optional animation/haptics/prefetch.
- Background work: `expo-background-task` (WorkManager/BGTaskScheduler), minimum 15-min interval, system decides actual timing; don't rely on it for reminders.
- No polling or JS timer loops in background; cancel timers on AppState change.

## Naming

- Frameworks: coined, evocative real word, descriptive→abstract, portmanteau, foreign/classical, founder, acronym (Namilio, Creative Bloq).
- Language-learning precedents: Anki ← 暗記 "memorization"; Bunpro ← 文法 + プロ; WaniKani ← ワニ + カニ (rhyme, repeated letters, <8–10 chars); Babbel ← Babel + German "babbel"; Duolingo ← duo + lingua.
- Screening order: radio test → domain → handles → trademark knockout (USPTO, EUIPO, JPO, DJKI) → native-speaker meaning check in target languages. "сука" (Russian profanity) killed an otherwise perfect ID/JA candidate "Suka" – cultural check is mandatory.
- Hanakana chosen; clearance still pending.

## Prior art / reference repos

Yomitan, asbplayer, VocabSieve, Manatan, Hakkutsu, Carve, Tokori, Hibi, Lute, Parley, Koe, Anki, jpdb, Bunpro, WaniKani; ts-fsrs; kuromoji.js, Sastrawi/PySastrawi/sastrawijs, NLP-ID, Pujangga, SEACrowd; KanjiVG; Tatoeba; JMdict; Kaikki; Common Voice; JEOSIF; Kamus Alay; IndoCollex; Urban Dictionary corpus (figshare, CC BY 4.0); Ringotan, Kanji Study.
