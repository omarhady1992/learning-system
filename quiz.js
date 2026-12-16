/* Quiz bank per week of the plan. Multiple choice is auto-graded; the recall prompt is self-graded (Close & Rebuild style).
   Weeks without a written bank get recall-only prompts built from the plan (day task, week question, deliverable). */
(function (root) {
  const Q = (q, opts, a, why) => ({ q, opts, a, why });
  const BANK = {
    1: [
      Q('الـ JSON اللي بيرجع من /users بيبدأ بـ [ . ده معناه إيه؟', ['Array (قايمة) من objects', 'Object واحد', 'String', 'Error'], 0, '[ ] = array، و { } = object.'),
      Q('إزاي توصل للـ city بتاعة أول user في الـ response؟', ['users[0].address.city', 'users.city[0]', 'users[1].city', 'address[0].city'], 0, 'الـ city جوه object الـ address، اللي جوه أول عنصر في الـ array (index 0).'),
      Q('GET /users/99 على JSONPlaceholder رجّع إيه؟', ['404 Not Found', '200 OK', '201 Created', '500 Server Error'], 0, 'مفيش user رقم 99، فالـ server بيرجّع 404.'),
      Q('POST ناجح بيعمل resource جديد غالبًا بيرجّع:', ['201 Created', '200 OK دايمًا', '204 No Content', '301 Moved'], 0, '201 = اتعمل حاجة جديدة.'),
      Q('أنهي method بتعدّل resource موجود بالكامل؟', ['PUT', 'GET', 'POST', 'DELETE'], 0, 'PUT بيستبدل الـ resource (PATCH بيعدّل جزء).'),
      Q('ليه GET /posts/101 بعد الـ POST مش بيلاقي البوست؟', ['JSONPlaceholder API وهمي ومش بيحفظ', 'الـ POST فشل', 'لازم تستنى ساعة', 'الـ id غلط دايمًا'], 0, 'الـ API بيرد كأنه حفظ، لكنه fake.'),
      Q('الـ header اللي بيقول إن الـ body بتاعك JSON:', ['Content-Type: application/json', 'Accept-Language: en', 'Authorization: Bearer', 'Cache-Control: no-cache'], 0, ''),
      Q('الفرق بين API و webhook:', ['في الـ API انت بتسأل؛ في الـ webhook الطرف التاني بيبعتلك لما يحصل حدث', 'مفيش فرق', 'الـ webhook أبطأ دايمًا', 'الـ API بيشتغل من غير internet'], 0, 'Pull مقابل push.'),
    ],
    2: [
      Q('n8n بيمرر الداتا بين الـ nodes على شكل:', ['قايمة items، كل item فيه json', 'ملف Excel', 'سطر نص واحد', 'متغير global واحد'], 0, 'كل node بيشتغل على كل item.'),
      Q('expression بتجيب الـ email من الـ item الحالي:', ['{{ $json.email }}', '{{ email }}', '$email', '[[json.email]]'], 0, ''),
      Q('لو node قبله طلّع 10 items، الـ node اللي بعده غالبًا:', ['بيشتغل مرة لكل item (10 مرات)', 'بيشتغل مرة واحدة على أول item بس', 'بيقف', 'بيمسح الـ items'], 0, 'ده الـ item-by-item behaviour.'),
      Q('علشان تمسك أي workflow يقع وتبعت تنبيه بتستخدم:', ['Error Trigger في error workflow', 'Wait node', 'Merge node', 'Sticky note'], 0, ''),
      Q('علشان n8n يكتب في Google Sheets لازم:', ['Credential (OAuth) لحساب Google', 'كلمة سر Gmail في الـ node', 'تحمّل الشيت CSV', 'API مدفوع'], 0, ''),
    ],
    3: [
      Q('في Make، الـ workflow اسمه:', ['Scenario', 'Zap', 'Recipe', 'Pipeline'], 0, ''),
      Q('Make بيحسب الاستهلاك بـ:', ['Operations (credits) لكل module بيشتغل', 'عدد الـ scenarios بس', 'الساعات', 'عدد الـ users'], 0, ''),
      Q('Instant trigger غالبًا معناه:', ['Webhook بيصحّي الـ flow أول ما الحدث يحصل', 'Polling كل ساعة', 'تشغيل يدوي', 'Cron'], 0, ''),
      Q('علشان تشغّل n8n على جهازك بسرعة:', ['Docker أو npx n8n', 'Make', 'Zapier', 'Postman'], 0, ''),
    ],
    4: [
      Q('في Zapier الـ workflow اسمه:', ['Zap', 'Scenario', 'Flow node', 'Bot'], 0, ''),
      Q('Zapier بيحسب الاستهلاك بـ:', ['Tasks (كل action ناجح)', 'Operations لكل module', 'Tokens', 'Requests للـ trigger'], 0, ''),
      Q('Code node في n8n (JavaScript) لازم يرجّع:', ['Array of items، كل item فيه json', 'رقم', 'HTML', 'ولا حاجة'], 0, ''),
      Q('إمتى تكتب Code node بدل nodes جاهزة؟', ['لما المنطق معقّد أو مفيش node بيعمله نضيف', 'دايمًا', 'أبدًا', 'لما الـ flow فيه trigger'], 0, ''),
    ],
    5: [
      Q('401 مقابل 403:', ['401 = مش متعرّف (auth ناقص/غلط)؛ 403 = متعرّف بس مش مسموحلك', 'زي بعض', '401 = server error', '403 = not found'], 0, ''),
      Q('429 Too Many Requests الحل الصح:', ['Retry بعد وقت (backoff) واحترام الـ rate limit', 'تبعت أسرع', 'تغيّر الـ URL', 'تتجاهلها'], 0, ''),
      Q('API key غالبًا بيتبعت في:', ['Header (مثلًا Authorization أو x-api-key)', 'اسم الـ workflow', 'الـ URL path دايمًا', 'Cookie بتاع المتصفح'], 0, 'الـ header أأمن من الـ URL.'),
      Q('Validation في webhook API معناها:', ['ترفض الداتا الناقصة/الغلط برسالة واضحة (مثلًا 400)', 'تقبل أي حاجة', 'تعمل retry', 'تمسح الـ logs'], 0, ''),
    ],
    6: [
      Q('تكلفة LLM API بتتحسب غالبًا بـ:', ['Tokens (input + output) × السعر لكل مليون', 'عدد الكلمات في الـ prompt بس', 'الوقت', 'عدد الـ users'], 0, ''),
      Q('علشان الموديل يرجّع JSON ثابت:', ['Structured output / JSON schema + أمثلة في الـ prompt', 'temperature عالية', 'prompt أطول بس', 'مستحيل'], 0, ''),
      Q('temperature قليلة معناها:', ['ردود أثبت وأقل عشوائية', 'ردود أطول', 'أرخص', 'أسرع دايمًا'], 0, ''),
    ],
    7: [
      Q('RAG معناها:', ['تجيب أجزاء من ملفاتك (retrieval) وتديها للموديل يجاوب منها', 'تدرّب موديل من الصفر', 'تترجم الملفات', 'تضغط الملفات'], 0, ''),
      Q('الـ embeddings بتستخدم في RAG علشان:', ['تدوّر بالمعنى على أقرب chunks للسؤال', 'تشفّر الداتا', 'تقلل الـ tokens للصفر', 'ترسم charts'], 0, ''),
      Q('لو الإجابة مش في الملفات، الـ chatbot الكويس:', ['يقول "مش عارف" أو يحوّل لإنسان', 'يألّف إجابة', 'يكرر السؤال', 'يقفل'], 0, ''),
    ],
    8: [
      Q('PDF متصوّر (scanned) محتاج قبل الاستخراج:', ['OCR', 'Zip', 'Webhook', 'VPN'], 0, ''),
      Q('دقة الاستخراج بتتقاس بـ:', ['الحقول الصح ÷ كل الحقول على test set معروف', 'الإحساس', 'سرعة الموديل', 'عدد الصفحات'], 0, ''),
      Q('Check بسيط يمسك غلط في فاتورة:', ['مجموع البنود = الإجمالي', 'طول اسم المورد', 'لون اللوجو', 'عدد الصفحات'], 0, ''),
    ],
  };
  function recallPrompts(week, day) {
    const r = [];
    if (day) r.push('من غير ما تفتح حاجة: اكتب أهم 3 أفكار من مهمة النهارده (' + day.title + ')، وبعدين قارن بالمصدر.');
    if (week) r.push('جاوب سؤال الأسبوع بكلامك: ' + week.question);
    r.push('ده شبه إيه اللي تعرفه؟ (Python، SCADA tags، ESP data…) اكتب خطّاف واحد.');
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
