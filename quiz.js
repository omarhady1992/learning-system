/* Quiz bank per week of the plan. Multiple choice is auto-graded; the recall prompt is self-graded (Close & Rebuild style).
   Weeks without a written bank get recall-only prompts built from the plan (day task, week question, deliverable). */
(function (root) {
  const Q = (q, opts, a, why) => ({ q, opts, a, why });
  const BANK = {
    1: [
      Q('The JSON returned by /users starts with [ . What does that mean?', ['An array (list) of objects', 'A single object', 'A string', 'An error'], 0, '[ ] = array, and { } = object.'),
      Q('How do you get the city of the first user in the response?', ['users[0].address.city', 'users.city[0]', 'users[1].city', 'address[0].city'], 0, 'The city is inside the address object, which is inside the first element of the array (index 0).'),
      Q('What did GET /users/99 on JSONPlaceholder return?', ['404 Not Found', '200 OK', '201 Created', '500 Server Error'], 0, 'There is no user 99, so the server returns 404.'),
      Q('A successful POST that creates a new resource usually returns:', ['201 Created', 'Always 200 OK', '204 No Content', '301 Moved'], 0, '201 = something new was created.'),
      Q('Which method replaces an existing resource completely?', ['PUT', 'GET', 'POST', 'DELETE'], 0, 'PUT replaces the resource (PATCH changes part of it).'),
      Q('Why does GET /posts/101 after the POST not find the post?', ['JSONPlaceholder is a fake API and does not save', 'The POST failed', 'You have to wait an hour', 'The id is always wrong'], 0, 'The API responds as if it saved, but it is fake.'),
      Q('The header that says your body is JSON:', ['Content-Type: application/json', 'Accept-Language: en', 'Authorization: Bearer', 'Cache-Control: no-cache'], 0, ''),
      Q('The difference between an API and a webhook:', ['With an API you ask; with a webhook the other side sends to you when an event happens', 'No difference', 'Webhooks are always slower', 'An API works without internet'], 0, 'Pull versus push.'),
    ],
    2: [
      Q('n8n passes data between nodes as:', ['A list of items, each item holding json', 'An Excel file', 'A single line of text', 'One global variable'], 0, 'Each node runs on every item.'),
      Q('An expression that gets the email from the current item:', ['{{ $json.email }}', '{{ email }}', '$email', '[[json.email]]'], 0, ''),
      Q('If the previous node output 10 items, the next node usually:', ['Runs once per item (10 times)', 'Runs once, on the first item only', 'Stops', 'Deletes the items'], 0, 'This is the item-by-item behaviour.'),
      Q('To catch any workflow that fails and send an alert, you use:', ['An Error Trigger in an error workflow', 'A Wait node', 'A Merge node', 'A sticky note'], 0, ''),
      Q('For n8n to write to Google Sheets it needs:', ['A credential (OAuth) for a Google account', 'The Gmail password inside the node', 'Downloading the sheet as CSV', 'A paid API'], 0, ''),
    ],
    3: [
      Q('In Make, a workflow is called a:', ['Scenario', 'Zap', 'Recipe', 'Pipeline'], 0, ''),
      Q('Make measures usage in:', ['Operations (credits) for each module that runs', 'Only the number of scenarios', 'Hours', 'Number of users'], 0, ''),
      Q('An instant trigger usually means:', ['A webhook that starts the flow as soon as the event happens', 'Polling every hour', 'Manual runs', 'Cron'], 0, ''),
      Q('To run n8n on your own computer quickly:', ['Docker or npx n8n', 'Make', 'Zapier', 'Postman'], 0, ''),
    ],
    4: [
      Q('In Zapier, a workflow is called a:', ['Zap', 'Scenario', 'Flow node', 'Bot'], 0, ''),
      Q('Zapier measures usage in:', ['Tasks (each successful action)', 'Operations per module', 'Tokens', 'Requests to the trigger'], 0, ''),
      Q('A Code node in n8n (JavaScript) must return:', ['An array of items, each item holding json', 'A number', 'HTML', 'Nothing'], 0, ''),
      Q('When should you write a Code node instead of ready-made nodes?', ['When the logic is complex or no node does it cleanly', 'Always', 'Never', 'When the flow has a trigger'], 0, ''),
    ],
    5: [
      Q('401 versus 403:', ['401 = not authenticated (auth missing/wrong); 403 = authenticated but not allowed', 'The same thing', '401 = server error', '403 = not found'], 0, ''),
      Q('The right way to handle 429 Too Many Requests:', ['Retry after a wait (backoff) and respect the rate limit', 'Send faster', 'Change the URL', 'Ignore it'], 0, ''),
      Q('An API key is usually sent in:', ['A header (for example Authorization or x-api-key)', 'The workflow name', 'Always the URL path', 'The browser cookie'], 0, 'A header is safer than the URL.'),
      Q('Validation in a webhook API means:', ['Rejecting missing/wrong data with a clear message (for example 400)', 'Accepting anything', 'Retrying', 'Deleting the logs'], 0, ''),
    ],
    6: [
      Q('The cost of an LLM API is usually calculated by:', ['Tokens (input + output) × the price per million', 'Only the number of words in the prompt', 'Time', 'Number of users'], 0, ''),
      Q('To make the model return consistent JSON:', ['Structured output / JSON schema + examples in the prompt', 'A high temperature', 'Just a longer prompt', 'Impossible'], 0, ''),
      Q('A low temperature means:', ['More consistent, less random answers', 'Longer answers', 'Cheaper', 'Always faster'], 0, ''),
    ],
    7: [
      Q('RAG means:', ['Retrieving parts of your files and giving them to the model to answer from', 'Training a model from scratch', 'Translating files', 'Compressing files'], 0, ''),
      Q('Embeddings are used in RAG to:', ['Search by meaning for the chunks closest to the question', 'Encrypt the data', 'Reduce tokens to zero', 'Draw charts'], 0, ''),
      Q('If the answer is not in the files, a good chatbot:', ['Says "I don\'t know" or hands off to a human', 'Makes up an answer', 'Repeats the question', 'Shuts down'], 0, ''),
    ],
    8: [
      Q('A scanned PDF needs this before extraction:', ['OCR', 'Zip', 'Webhook', 'VPN'], 0, ''),
      Q('Extraction accuracy is measured by:', ['Correct fields ÷ all fields on a known test set', 'Gut feeling', 'Model speed', 'Number of pages'], 0, ''),
      Q('A simple check that catches a mistake in an invoice:', ['Sum of line items = total', 'Length of the vendor name', 'Logo colour', 'Number of pages'], 0, ''),
    ],
  };
  function recallPrompts(week, day) {
    const r = [];
    if (day) r.push("Without opening anything: write the 3 most important ideas from today's task (" + day.title + '), then compare with the source.');
    if (week) r.push("Answer the week's question in your own words: " + week.question);
    r.push('What does this remind you of that you already know? (Python, SCADA tags, ESP data…) Write one hook.');
    return r;
  }
  // Pick up to n questions for a week, rotating by date so repeated quizzes differ.
  function pick(weekN, n, seed) {
    const b = BANK[weekN] || []; if (!b.length) return [];
    const out = []; let s = 0; for (const ch of String(seed || '')) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    const idx = b.map((_, i) => i).sort((x, y) => ((x * 7 + s) % 13) - ((y * 7 + s) % 13));
    for (const i of idx.slice(0, n)) { const it = b[i]; const order = it.opts.map((_, k) => k).sort((x, y) => ((x * 5 + s + i) % 7) - ((y * 5 + s + i) % 7)); out.push({ q: it.q, opts: order.map(k => it.opts[k]), a: order.indexOf(it.a), why: it.why }); }
    return out;
  }
  root.LearnQuiz = { BANK, pick, recallPrompts };
})(typeof window !== 'undefined' ? window : globalThis);
