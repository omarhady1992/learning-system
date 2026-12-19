# Omar's Learning Journey

A static, no-build, mobile-first PWA (English, LTR; translated from the original Egyptian Arabic version) for Omar's 26-week AI automation plan. It tracks points, levels, a job-specific rank ladder (1 Trainee → 6 AI Automation Expert), milestones, the daily plan and weekly goals, comeback plans, phase reviews, and a Guide with the rules, in a calm, warm, personal design ("From Wells to Workflows"). It also borrows from the Calisthenics Tracker: progress rings, the weekly report with week navigation and comparison, highlights and suggestions, copy/share, charts, history search, undo toasts, explicit day marks, and wall-clock timers. Both are paired with the 8 learning principles in progress.md.

- `app/` is the site. It contains `index.html`, `engine.js` (pure logic, node-testable), `app.js` (UI), `plan.js` (generated from progress.md), `quiz.js` (question bank), `seed.js` (known log entries), `style.css`, `sw.js`, `manifest.webmanifest` and `icons/`.
- `tools/build-plan.mjs` regenerates `app/plan.js` from `/workspace/reports/ai-automation-plan/progress.md` (Arabic). Then run `node tools/translate-plan-en.mjs` to rewrite it in English using `tools/plan-en-map.json` (it stops without writing if a string has no translation).
- `tests/engine.test.mjs` runs with `node tests/engine.test.mjs`. `tests/screens.py` takes headless Chrome phone screenshots: serve `app/` on 127.0.0.1:8765 first, then run it (`tests/screens_en.py` writes to `screens/en/`, `tests/screens_personal.py` writes to `screens/personal/`; `tests/theme_scan.py` checks for leftover theme wording and `tests/rank_map_check.py` checks that old stored rank letters still load; `tests/ar_scan_en.py` checks every view for leftover Arabic and horizontal overflow; `tests/migrate_check_en.py` loads a state saved by the Arabic version).
- `docs/RULES.md` has the rules in English.
- `screens/` holds the phone screenshots. `screens/full/` holds the full-page versions.

## Data
Everything is stored in the browser's localStorage under `learnSys.state`. There are no tokens and no network calls. The Guide (? button) has Backup (export JSON) and Restore.

The bot can seed or update entries in two ways:
1. Edit `app/seed.js` and bump `version`. On next open, sessions with `src: "seed"` are replaced by id, and day marks are added only where Omar has none. Omar's own entries are never overwritten.
2. Send a patch JSON `{ "sessions": [...], "days": {...}, "weeks": {...} }` for Guide → Restore. Sessions merge by id.

## Published
Live: https://omarhady1992.github.io/learning-system/ (repo omarhady1992/learning-system).

Saved data from the Arabic version keeps working: the storage key and data shape are unchanged, seed entries are replaced in English (seed v2), and Arabic display text saved by the app (day notes, planned topics, a pending quiz) is shown in English through a lookup map in `app.js`. Text Omar typed himself is left as he wrote it.

Personal re-theme (Dec 17, 2026): the Solo Leveling styling is gone. "[SYSTEM]" notices became plain notes, quests became the daily plan and weekly goals, Bosses became phase reviews, gates/dungeons became phases, the Penalty Zone became a comeback plan, titles became milestones, XP is shown as points, and the E–S ranks became the numbered job ladder above. Internal storage keys and ids (`bosses`, `penalties`, `learnSys.state`, rank letters in `seen.rank`) are unchanged, so saved data keeps working.

Fresh start (Dec 19, 2026): Omar restarted the journey. The 26-week plan moved forward by 14 days: Week 1 is Sun 20 Dec – Sat 26 Dec 2026 and Week 26 ends Sat 19 Jun 2027 (same Sun–Sat rhythm and hours). `app/seed.js` is now empty (seed v3). It also carries `resetVersion: 1` with `resetFrom: "2026-12-19"`: on first load of this version, a browser with older saved data is reset once (old sessions, day marks, weekly items, phase reviews, milestones and comeback state are cleared), while anything dated 19 Dec 2026 or later is kept. The day before Week 1 (Sat 19 Dec) is a Kickoff day: Status, Plan and Eval show Week 1 starting tomorrow, and a warm-up session can be started and logged; it earns points, is never counted as missed, and does not affect the Week 1 evaluation.
