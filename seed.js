/* Seed data: entries the bot logs for Omar.
   Updated 19 Dec 2026: logged prior completed work up to Postman (Accounts, HTTP, JSON, Postman GET/POST) so Omar starts today on Webhook + Toy flow #1. */
(function (root) {
  root.LS_SEED = {
    version: 4,
    resetVersion: 1,
    resetFrom: "2026-12-19",
    updated: "2026-12-19",
    sessions: [
      {
        id: "seed-w1-sun",
        date: "2026-12-20",
        hours: 1,
        hoursKnown: true,
        mode: "checkin",
        did: "Created work accounts (Google, n8n, Make, Zapier, Postman, Loom) and Learning Log sheet.",
        steps: { question: false, struggle: false, handson: true, rebuild: false, log: true, hook: false, recall: false },
        gaps: "", hook: "", problems: "", next: "Overview of HTTP",
        src: "seed"
      },
      {
        id: "seed-w1-mon",
        date: "2026-12-21",
        hours: 1,
        hoursKnown: true,
        mode: "checkin",
        did: "Read Overview of HTTP: client/server, GET/POST/PUT/DELETE, status codes (200/400/401/404/500), headers.",
        steps: { question: false, struggle: false, handson: true, rebuild: false, log: true, hook: false, recall: false },
        gaps: "", hook: "", problems: "", next: "JSON & Postman",
        src: "seed"
      },
      {
        id: "seed-w1-tue",
        date: "2026-12-22",
        hours: 0.75,
        hoursKnown: true,
        mode: "checkin",
        did: "JSON objects, arrays, and nested data on JSONPlaceholder /users.",
        steps: { question: false, struggle: false, handson: true, rebuild: false, log: false, hook: false, recall: false },
        gaps: "", hook: "", problems: "", next: "Postman GET & POST",
        src: "seed"
      },
      {
        id: "seed-w1-wed",
        date: "2026-12-23",
        hours: 0.75,
        hoursKnown: true,
        mode: "checkin",
        did: "Postman: GET /users (200), GET /users/99 (404), POST /posts with JSON body (201), fixed TLS error.",
        steps: { question: false, struggle: false, handson: true, rebuild: false, log: false, hook: false, recall: false },
        gaps: "Close & Rebuild still to do on JSON/Postman", hook: "", problems: "TLS socket error (fixed)", next: "Webhook (webhook.site) + Toy flow #1",
        src: "seed"
      }
    ],
    days: {
      "2026-12-24": { status: "postponed", note: "Covered together with JSON & Postman GET/POST." }
    },
    weeks: {},
  };
})(typeof window !== "undefined" ? window : globalThis);
