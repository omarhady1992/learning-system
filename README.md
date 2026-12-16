# Learning System

A static, no-build, mobile-first PWA (English, LTR; translated from the original Egyptian Arabic version) for Omar's 26-week AI automation plan. Its mechanics come from Hunter System (XP, levels, ranks E–S, titles, quests, Penalty Zone, Bosses, Gates, Codex). It also borrows from the Calisthenics Tracker: progress rings, the weekly report with week navigation and comparison, highlights and suggestions, copy/share, charts, history search, undo toasts, explicit day marks, and wall-clock timers. Both are paired with the 8 learning principles in progress.md.

- `app/` is the site. It contains `index.html`, `engine.js` (pure logic, node-testable), `app.js` (UI), `plan.js` (generated from progress.md), `quiz.js` (question bank), `seed.js` (known log entries), `style.css`, `sw.js`, `manifest.webmanifest` and `icons/`.
- `tools/build-plan.mjs` regenerates `app/plan.js` from `/workspace/reports/ai-automation-plan/progress.md` (Arabic). Then run `node tools/translate-plan-en.mjs` to rewrite it in English using `tools/plan-en-map.json` (it stops without writing if a string has no translation).
- `tests/engine.test.mjs` runs with `node tests/engine.test.mjs`. `tests/screens.py` takes headless Chrome phone screenshots: serve `app/` on 127.0.0.1:8765 first, then run it (`tests/screens_en.py` writes to `screens/en/`; `tests/ar_scan_en.py` checks every view for leftover Arabic and horizontal overflow; `tests/migrate_check_en.py` loads a state saved by the Arabic version).
- `docs/RULES.md` has the rules in English.
- `screens/` holds the phone screenshots. `screens/full/` holds the full-page versions.

## Data
Everything is stored in the browser's localStorage under `learnSys.state`. There are no tokens and no network calls. Codex has Backup (export JSON) and Restore.

The bot can seed or update entries in two ways:
1. Edit `app/seed.js` and bump `version`. On next open, sessions with `src: "seed"` are replaced by id, and day marks are added only where Omar has none. Omar's own entries are never overwritten.
2. Send a patch JSON `{ "sessions": [...], "days": {...}, "weeks": {...} }` for Codex → Restore. Sessions merge by id.

## Published
Live: https://omarhady1992.github.io/learning-system/ (repo omarhady1992/learning-system).

Saved data from the Arabic version keeps working: the storage key and data shape are unchanged, seed entries are replaced in English (seed v2), and Arabic display text saved by the app (day notes, planned topics, a pending quiz) is shown in English through a lookup map in `app.js`. Text Omar typed himself is left as he wrote it.
