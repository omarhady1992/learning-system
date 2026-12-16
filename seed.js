/* Seed data: what is actually known about Omar's study log. Bump version when the bot adds or corrects entries.
   Merge rule (app.js): sessions with src "seed" are replaced by id; day marks are only added where Omar has none. Omar's own entries are never overwritten. */
(function (root) {
  root.LS_SEED = {
    version: 2,
    updated: '2026-12-16',
    sessions: [
      { id: 'seed-2026-12-09', src: 'seed', mode: 'seed', date: '2026-12-09', hours: 2, minutes: null, week: 1, covers: ['2026-12-06', '2026-12-07'],
        topic: 'Sunday 6/12 lesson (setup: accounts + Learning Log) and Monday 7/12 lesson (HTTP basics from MDN: client/server, methods, status codes, headers + handwritten summary)',
        did: 'Finished both lessons, about an hour each (2 hours total). They were recorded in the Learning Log.', steps: { log: true },
        flags: ['Done before the learning principles were added to the plan (10/12), so the principle steps are not recorded'] },
      { id: 'seed-2026-12-10', src: 'seed', mode: 'seed', date: '2026-12-10', start: '20:42', hours: null, minutes: null, week: 1, covers: ['2026-12-10'],
        topic: 'JSON + Postman GET/POST (live session)',
        did: 'JSON: array vs object, nested paths (users[0].address.city), and lat/lng as strings. Postman: GET /users = 200 (173 ms, 2.71 KB, application/json). /users/99 = 404 with no body. POST /posts = 201 (id 101). The POST part planned for Friday 11/12 was done here.',
        problems: 'Error: Client network socket disconnected before secure TLS connection was established (resolved).', steps: { hands: true },
        flags: ['The Close & Rebuild was not received, so it is not confirmed', 'Session time not recorded (started around 8:42 PM)', 'Not yet recorded in the Learning Log'] },
    ],
    days: {
      '2026-12-06': { status: 'moved', note: "This day's lesson was done on Wednesday 9/12" },
      '2026-12-07': { status: 'moved', note: "This day's lesson was done on Wednesday 9/12" },
    },
    weeks: {},
  };
})(typeof window !== 'undefined' ? window : globalThis);
