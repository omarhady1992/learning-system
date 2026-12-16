/* Seed data: what is actually known about Omar's study log. Bump version when the bot adds or corrects entries.
   Merge rule (app.js): sessions with src "seed" are replaced by id; day marks are only added where Omar has none. Omar's own entries are never overwritten. */
(function (root) {
  root.LS_SEED = {
    version: 1,
    updated: '2026-12-16',
    sessions: [
      { id: 'seed-2026-12-09', src: 'seed', mode: 'seed', date: '2026-12-09', hours: 2, minutes: null, week: 1, covers: ['2026-12-06', '2026-12-07'],
        topic: 'درس الأحد 6/12 (التجهيز: الحسابات + Learning Log) ودرس الاتنين 7/12 (أساسيات HTTP من MDN: client/server، methods، status codes، headers + ملخص بخط إيدك)',
        did: 'خلّصت الدرسين، حوالي ساعة لكل واحد (ساعتين إجمالًا). اتسجّلوا في الـ Learning Log.', steps: { log: true },
        flags: ['اتعملت قبل ما مبادئ التعلم تتضاف للخطة (10/12)، فخطوات المبادئ مش متسجّلة'] },
      { id: 'seed-2026-12-10', src: 'seed', mode: 'seed', date: '2026-12-10', start: '20:42', hours: null, minutes: null, week: 1, covers: ['2026-12-10'],
        topic: 'JSON + Postman GET/POST (جلسة لايف)',
        did: 'JSON: array مقابل object، والـ nested paths (users[0].address.city)، وlat/lng strings. Postman: GET /users = 200 (173 ms، 2.71 KB، application/json). /users/99 = 404 من غير body. POST /posts = 201 (id 101). جزء الـ POST بتاع جمعة 11/12 اتعمل هنا.',
        problems: 'Error: Client network socket disconnected before secure TLS connection was established (اتحلّت).', steps: { hands: true },
        flags: ['الـ Close & Rebuild ماوصلش، فمش متأكد', 'وقت الجلسة مش متسجّل (بدأت حوالي 8:42 م)', 'لسه مش متسجّلة في الـ Learning Log'] },
    ],
    days: {
      '2026-12-06': { status: 'moved', note: 'درس اليوم اتعمل يوم الأربع 9/12' },
      '2026-12-07': { status: 'moved', note: 'درس اليوم اتعمل يوم الأربع 9/12' },
    },
    weeks: {},
  };
})(typeof window !== 'undefined' ? window : globalThis);
