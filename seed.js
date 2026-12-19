/* Seed data: entries the bot logs for Omar. Empty after the fresh start of 19 Dec 2026 (plan restarted: Week 1 = Sun 20 Dec 2026).
   Merge rule (app.js): sessions with src "seed" are replaced by id; day marks are only added where Omar has none. Omar's own entries are never overwritten.
   resetVersion: one-time fresh start. When it increases, app.js clears everything saved before resetFrom (sessions, day marks and a running
   session dated on or after resetFrom are kept). */
(function (root) {
  root.LS_SEED = {
    version: 3,
    resetVersion: 1,
    resetFrom: '2026-12-19',
    updated: '2026-12-19',
    sessions: [],
    days: {},
    weeks: {},
  };
})(typeof window !== 'undefined' ? window : globalThis);
