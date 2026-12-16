/* Learning System UI. All data lives in this browser (localStorage). No tokens, no network calls. */
(function () {
  'use strict';
  const E = window.LearnEngine, PLAN = window.LS_PLAN, SEED = window.LS_SEED, QZ = window.LearnQuiz;
  const $ = id => document.getElementById(id);

  // ---------- bidi ----------
  // Isolate Latin/code runs and bracketed groups that contain Latin, so mixed Arabic/English lines
  // (parentheses, arrows →, slashes, +) keep their order, also across line wraps.
  const LRI = '\u2066', FSI = '\u2068', PDI = '\u2069';
  const AR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const LAT = /[A-Za-z]/;
  const OPEN = { '(': ')', '[': ']', '{': '}' }, CLOSE = { ')': '(', ']': '[', '}': '{' };
  const GLUE = /[0-9 \t.,:;!?\/\\|+\-–—→←↔⇒=*_~%&#@^'"\u2018\u2019\u201C\u201D\u00AB\u00BB\u2026]/;
  const INNER = /[0-9 \t.,:;!?\/\\|+\-–—→←↔⇒=*_~%&#@^'"\u2018\u2019\u201C\u201D\u2026]/;
  const isLtrCh = c => LAT.test(c) || /[0-9]/.test(c) || INNER.test(c) || c in OPEN || c in CLOSE || c === '$';
  function matchClose(s, i) {
    const stack = [OPEN[s[i]]];
    for (let j = i + 1; j < s.length; j++) {
      const c = s[j];
      if (c in OPEN) stack.push(OPEN[c]);
      else if (c in CLOSE) { if (stack[stack.length - 1] !== c) return -1; stack.pop(); if (!stack.length) return j; }
      else if (c === '\n') return -1;
    }
    return -1;
  }
  function bidi(str) {
    const s = String(str == null ? '' : str);
    if (!AR.test(s)) return s; // pure Latin/code: leave alone
    let out = '', i = 0;
    while (i < s.length) {
      const c = s[i];
      if ((c in OPEN || c in CLOSE) && matchClose(s, i) < 0 && !(c in OPEN)) { out += LRI + c + PDI; i++; continue; }
      if (c in OPEN && matchClose(s, i) < 0) { out += LRI + c + PDI; i++; continue; }
      if (c in OPEN) {
        const j = matchClose(s, i);
        if (j > i) {
          const inner = s.slice(i + 1, j);
          if (!AR.test(inner)) { out += LRI + s.slice(i, j + 1) + PDI; i = j + 1; continue; }
          if (LAT.test(inner) || /\d/.test(inner)) { out += c + FSI + bidi(inner) + PDI + s[j]; i = j + 1; continue; }
          out += s.slice(i, j + 1); i = j + 1; continue;
        }
      }
      if (LAT.test(c) || c === '$') {
        let k = i + 1, last = i; // last = end of run content
        while (k < s.length) {
          const d = s[k];
          if (AR.test(d)) break;
          if (d in OPEN) { const j = matchClose(s, k); if (j > k && !AR.test(s.slice(k, j))) { k = j + 1; last = k - 1; continue; } break; }
          if (LAT.test(d) || d === '$' || /[0-9]/.test(d) || INNER.test(d) || d in CLOSE) { if (!/[ \t]/.test(d)) last = k; k++; continue; }
          break;
        }
        // include a leading bracket/symbol attached to the run, e.g. "{{ $json.email }}", "[SYSTEM]", "/users/99"
        let a = i;
        while (a > 0 && /[\$\{\[\(\/]/.test(s[a - 1])) a--;
        if (a < i) { out = out.slice(0, out.length - (i - a)); }
        let b = last;
        while (b + 1 < s.length && /[\}\]\)]/.test(s[b + 1]) && !(b + 1 < s.length && false)) b++;
        let e = b;
        const PUNCT_EDGE = /[\s.,:;!?\/|+\-–—'"،]/;
        while (e > a && PUNCT_EDGE.test(s[e]) && e + 1 < s.length && AR.test(s[e + 1])) e--;
        while (e > a && /\s/.test(s[e])) e--;
        let a2 = a;
        while (a2 < e && /[\s\/|+\-–—]/.test(s[a2]) && a2 > 0 && AR.test(s[a2 - 1])) a2++;
        if (a2 > a) out += s.slice(a, a2);
        out += LRI + s.slice(a2, e + 1) + PDI;
        if (e < b) out += s.slice(e + 1, b + 1);
        i = b + 1; continue;
      }
      out += c; i++;
    }
    return out;
  }
  // numeric ratios / times like "0/5", "50 / 120", "10:53 → 11:40": keep them left-to-right
  const numIso = s => String(s).replace(/\d[\d.,:]*(\s*[\/→\-–]\s*\d[\d.,:]*)+/g, m => LRI + m + PDI);
  const esc0 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esc = s => esc0(bidi(s));
  const KEY = 'learnSys.state';
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const AR_DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const fmtD = s => { const d = new Date(s + 'T12:00:00'); return AR_DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1); };
  const hm = m => { m = Math.round(m || 0); const h = Math.floor(m / 60); return (h ? h + ' س ' : '') + (m % 60) + ' د'; };
  const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); };
  const hhmm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const params = new URLSearchParams(location.search);
  const iso = x => '<bdi dir="ltr">' + x + '</bdi>';
  const TODAY = () => params.get('today') || E.todayLocal(); // ?today= only for testing

  let st = Object.assign({ sessions: [], days: {}, weeks: {}, bosses: {}, unlocks: {}, penalties: {}, penaltyProgress: {}, accepted: false, title: null, seen: null, seedVersion: 0, active: null, pending: null, lastQuestToast: null }, ls(KEY) || {});
  const save = () => ls(KEY, st);
  function mergeSeed() {
    if (!SEED || (st.seedVersion || 0) >= SEED.version) return false;
    const ids = new Set(SEED.sessions.map(s => s.id));
    st.sessions = st.sessions.filter(s => !(s.src === 'seed' && ids.has(s.id))).concat(SEED.sessions.map(s => Object.assign({}, s)));
    for (const d in SEED.days) if (!st.days[d]) st.days[d] = Object.assign({ src: 'seed' }, SEED.days[d]);
    for (const n in (SEED.weeks || {})) st.weeks[n] = Object.assign({}, SEED.weeks[n], st.weeks[n] || {});
    st.seedVersion = SEED.version; save(); return true;
  }
  mergeSeed();
  let R = null, view = params.get('view') || 'status', qDate = TODAY(), wkSel = null, undo = null;

  // ---------- effects ----------
  function toast(title, msg, cls, ms, action) {
    const t = document.createElement('div'); t.className = 'toast ' + (cls || '');
    t.innerHTML = '<div class="t">' + esc(title) + '</div><div class="m">' + esc(msg) + '</div>' + (action ? '<button class="btn ghost sm" style="margin-top:6px">' + esc(action.label) + '</button>' : '');
    $('toasts').appendChild(t);
    const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 360); };
    if (action) t.querySelector('button').onclick = e => { e.stopPropagation(); action.fn(); kill(); };
    t.onclick = kill; setTimeout(kill, ms || 3200);
  }
  function burst(x, y, txt) {
    if (txt) { const f = document.createElement('div'); f.className = 'float'; f.textContent = txt; f.style.left = (x - 20) + 'px'; f.style.top = (y - 20) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1200); }
    for (let i = 0; i < 12; i++) { const s = document.createElement('div'); s.className = 'spark'; const a = Math.random() * 6.28, d = 30 + Math.random() * 50; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px'); document.body.appendChild(s); setTimeout(() => s.remove(), 800); }
    if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate(25); } catch (e) { /* */ }
  }
  function overlay(html, cls) { const o = $('overlay'); o.className = cls || ''; o.innerHTML = html; o.hidden = false; return o; }
  function closeOverlay() { const o = $('overlay'); o.hidden = true; o.innerHTML = ''; o.className = ''; }
  function typeText(el, text, speed) { let i = 0; el.textContent = ''; const iv = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(iv); }, speed || 28); }
  const queue = []; let busy = false;
  function enqueue(fn) { queue.push(fn); if (!busy) next(); }
  function next() { const fn = queue.shift(); if (!fn) { busy = false; return; } busy = true; fn(() => { closeOverlay(); setTimeout(next, 150); }); }
  let actx = null;
  function beep(f, ms) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = f || 880; o.connect(g); g.connect(actx.destination); g.gain.setValueAtTime(.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + (ms || 300) / 1000); o.start(); o.stop(actx.currentTime + (ms || 300) / 1000); } catch (e) { /* */ } }

  // ---------- compute ----------
  function refresh(silent) {
    const prevR = R; R = E.compute(PLAN, st, TODAY());
    render(); if (silent) return;
    if (!st.accepted) { enqueue(awakening); return; }
    const seen = st.seen || { level: 1, rank: 'E', titles: [] };
    if (R.lv.level > seen.level) { const f = seen.level, t = R.lv.level; enqueue(d => levelUp(f, t, d)); }
    if (R.rank.r !== seen.rank && 'EDCBAS'.indexOf(R.rank.r) > 'EDCBAS'.indexOf(seen.rank)) { const f = seen.rank, t = R.rank.r; enqueue(d => rankUp(f, t, d)); }
    const got = R.titles.filter(t => t.got).map(t => t.id);
    got.filter(id => !seen.titles.includes(id)).map(id => R.titles.find(x => x.id === id)).forEach((t, i) => setTimeout(() => toast('TITLE ACQUIRED', '[' + t.name + '] ' + t.desc, 'gold', 4200), 600 + i * 900));
    if (prevR && R.total > prevR.total) toast('[SYSTEM]', '+' + (R.total - prevR.total) + ' XP', '', 1800);
    st.seen = { level: R.lv.level, rank: R.rank.r, titles: got }; save();
    if (st.lastQuestToast !== R.today && R.todayPlan) { st.lastQuestToast = R.today; save(); setTimeout(() => toast('DAILY QUEST', '[SYSTEM] مهمة النهارده وصلت: ' + R.todayPlan.day.title, '', 4200), 900); }
    if (R.openPenalties.length) setTimeout(() => toast('WARNING', '[SYSTEM] فيه Penalty Quest مستنياك. افتح المهام.', 'red', 4200), 1600);
  }
  function awakening(done) {
    const o = overlay('<div class="modal"><div class="win"><div class="wt"><span>NOTIFICATION</span></div><p class="type" id="aw1" style="font-size:17px;text-align:center"></p><p class="muted" id="aw2" style="text-align:center;opacity:0;transition:opacity .6s">المهام والـ XP والرتب مبنية على خطة الـ 26 أسبوع ومبادئ التعلم. الفرجة لوحدها مابتجيبش XP؛ اللي بيجيب هو السؤال، المحاولة، الـ Rebuild والـ Teach.</p><div style="text-align:center;margin-top:14px"><button class="btn" id="awYes">أقبل</button></div></div></div>');
    typeText(o.querySelector('#aw1'), '[SYSTEM] اتأهلت تبقى Player في نظام التعلم. تقبل؟', 32);
    setTimeout(() => { const a = o.querySelector('#aw2'); if (a) a.style.opacity = 1; }, 1800);
    o.querySelector('#awYes').onclick = () => { st.accepted = true; save(); refresh(); done(); };
  }
  function levelUp(f, t, done) { const o = overlay('<div class="modal"><div class="rays"><div class="n">' + t + '</div></div><div class="big">LEVEL UP!</div><div class="win"><div class="wt"><span>NOTIFICATION</span></div><p style="text-align:center;margin:0">Level ' + f + ' → <b>' + t + '</b></p><div style="text-align:center;margin-top:10px"><button class="btn gold" id="ok">تمام</button></div></div></div>'); o.querySelector('#ok').onclick = done; }
  function rankUp(f, t, done) { const o = overlay('<div class="modal"><div class="rays gold"><div class="n"><div class="rank ' + t + '" style="width:110px;height:124px;font-size:56px">' + t + '</div></div></div><div class="big gold">RANK UP</div><div class="win"><div class="wt"><span>NOTIFICATION</span></div><p style="text-align:center">[SYSTEM] رتبتك اتقيّمت من جديد: ' + f + ' → ' + t + '.</p><div style="text-align:center"><button class="btn gold" id="ok">كمّل</button></div></div></div>'); o.querySelector('#ok').onclick = done; }

  // ---------- views ----------
  function show(v) { view = v; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); document.querySelectorAll('.view').forEach(s => { s.hidden = s.id !== 'v-' + v; }); render(); window.scrollTo(0, 0); }
  function render() {
    if (!R) return;
    ({ status: rStatus, session: rSession, quests: rQuests, week: rWeek, gates: rGates, log: rLog, codex: rCodex })[view]();
    requestAnimationFrame(() => setTimeout(() => document.querySelectorAll('.bar i[data-w]').forEach(i => { i.style.width = i.dataset.w; }), 30));
  }
  const bar = (p, cls) => '<div class="bar ' + (cls || '') + '"><i data-w="' + Math.max(0, Math.min(100, p)).toFixed(1) + '%"></i></div>';
  function ring(val, max, label, sub, color) {
    const p = Math.max(0, Math.min(1, max ? val / max : 0)), r = 30, c = 2 * Math.PI * r;
    return '<div class="ring"><svg viewBox="0 0 76 76" width="76" height="76"><circle cx="38" cy="38" r="' + r + '" stroke="rgba(79,210,255,.15)" stroke-width="7" fill="none"/><circle cx="38" cy="38" r="' + r + '" stroke="' + (color || '#4fd2ff') + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="' + (c * p).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 38 38)" style="filter:drop-shadow(0 0 4px ' + (color || '#4fd2ff') + ')"/><text x="38" y="43" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">' + esc(sub) + '</text></svg><div class="l">' + esc(label) + '</div></div>';
  }

  function rStatus() {
    const got = R.titles.filter(t => t.got);
    const title = (got.find(t => t.id === st.title) || got[got.length - 1] || { name: '—' }).name;
    const ev = R.curEval, wk = R.curWeek, tp = R.todayPlan;
    let h = '<div class="win"><div class="wt"><span>STATUS</span></div><div class="hero"><div class="lvl"><div class="n">' + R.lv.level + '</div><div class="l">LEVEL</div></div>' +
      '<div class="kv"><b>الاسم</b><span>Omar</span><b>Job</b><span>Automation Apprentice</span><b>Title</b><span>' + esc(title) + '</span><b>Streak</b><span>' + R.streak + ' يوم (أحسن ' + R.bestStreak + ')</span></div>' +
      '<div class="rank ' + R.rank.r + '">' + R.rank.r + '</div></div>' + bar(R.lv.into / R.lv.need * 100) + '<div class="barlbl"><span>XP ' + iso(R.lv.into + ' / ' + R.lv.need) + '</span><span>الإجمالي ' + R.total.toLocaleString('en-US') + '</span></div></div>';
    if (ev) h += '<div class="win"><div class="wt"><span>THIS WEEK</span></div><div class="muted" style="text-align:center">الأسبوع ' + ev.n + ' من 26 · ' + iso(esc(ev.week.range)) + ' · يوم ' + ev.elapsed + ' من 7</div><div style="text-align:center;font-weight:700;margin:4px 0 10px">' + esc(ev.week.title) + '</div>' +
      '<div class="rings">' + ring(ev.hours, PLAN.hoursPerWeek, 'ساعات', numIso(ev.hours + '/' + PLAN.hoursPerWeek)) + ring(ev.sessions, 7, 'جلسات', numIso(ev.sessions + '/7'), '#9b6bff') + ring(ev.rebuilds, 5, 'Rebuild', numIso(ev.rebuilds + '/5'), '#5cf2b0') + ring(ev.score, 100, 'التقييم', ev.score + '', '#ffd166') + '</div>' +
      '<p class="muted"><b style="color:var(--soft)">❓ سؤال الأسبوع:</b> ' + esc(ev.week.question) + '</p><p class="muted"><b style="color:var(--soft)">🎯 Deliverable:</b> ' + esc(ev.week.deliverable) + '</p>' +
      (tp ? '<p class="muted"><b style="color:var(--soft)">النهارده (' + tp.day.hours + ' س):</b> ' + esc(tp.day.title) + '</p>' : '') +
      '<div class="row" style="justify-content:center"><button class="btn gold" data-go="session">▶ ابدأ Session</button><button class="btn ghost" data-go="week">التقييم الأسبوعي</button></div></div>';
    h += '<div class="win"><div class="wt"><span>STREAKS</span></div><div class="recs"><div class="rec"><div class="n">' + R.streak + '</div><div class="l">أيام core ورا بعض</div></div><div class="rec"><div class="n">' + R.logStreak + '</div><div class="l">أيام متسجّلة</div></div><div class="rec"><div class="n">' + R.weekStreak + '</div><div class="l">أسابيع 70+</div></div>' +
      '<div class="rec"><div class="n">' + R.tally.rebuilds + '</div><div class="l">Close & Rebuild</div></div><div class="rec"><div class="n">' + (Math.round(R.tally.hours * 10) / 10) + '</div><div class="l">ساعات متسجّلة</div></div><div class="rec"><div class="n">' + R.tally.quizzes + '</div><div class="l">Quizzes</div></div></div></div>';
    h += '<div class="win"><div class="wt"><span>STATS</span></div><div class="stats">' + Object.keys(R.stats).map(k => '<div class="stat"><div class="k">' + k + '<small>' + E.STATS[k][0] + ' · ' + E.STATS[k][1] + '</small></div><div class="v">' + R.stats[k] + '</div></div>').join('') + '</div><div class="muted" style="margin-top:8px">كل stat بيكبر من مبدأ واحد من مبادئ التعلم. مفيش نقط بتتوزّع باليد.</div></div>';
    const nx = R.next;
    if (nx) {
      const reqs = [['Level ' + nx.lv, R.lv.level >= nx.lv, 'دلوقتي ' + R.lv.level], ['Bosses: ' + nx.bosses, R.bosses.length >= nx.bosses, R.bosses.length + ' لحد دلوقتي'], ['Deliverables: ' + nx.deliv, R.tally.deliverables >= nx.deliv, R.tally.deliverables + ' خلصانين']];
      nx.unlocks.forEach(u => reqs.push([E.UNLOCKS.find(x => x.id === u).label, !!R.unlocks[u], '']));
      h += '<div class="win purple"><div class="wt"><span>NEXT RANK: ' + nx.r + '</span></div>' + reqs.filter(r => r[0] !== 'Bosses: 0' && r[0] !== 'Deliverables: 0').map(r => '<div class="q ' + (r[1] ? 'done' : '') + ' lock"><div class="box">' + (r[1] ? '✓' : '') + '</div><div class="txt">' + esc(r[0]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</div></div>').join('') + '</div>';
    }
    h += '<div class="win"><div class="wt"><span>TITLES</span></div><div class="row">' + R.titles.map(t => '<button class="chip ' + (t.got ? (t.name === title ? 'gold' : 'ok') : 'no') + '" data-title="' + t.id + '">' + (t.got ? '' : '🔒 ') + esc(t.name) + '</button>').join('') + '</div><div class="muted" id="tdesc" style="margin-top:8px">دوس على أي لقب تشوف شرطه.</div></div>';
    const el = $('v-status'); el.innerHTML = h;
    el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
    el.querySelectorAll('[data-title]').forEach(b => b.onclick = () => { const t = R.titles.find(x => x.id === b.dataset.title); $('tdesc').textContent = t.name + ': ' + t.desc + (t.got ? '' : ' (مقفول)'); if (t.got) { st.title = t.id; save(); refresh(true); } });
  }

  // ---------- Sessions (wall-clock timer) ----------
  let tickIv = null, wake = null;
  const elapsedMs = a => a ? (a.pausedAt || Date.now()) - a.start - (a.pausedMs || 0) : 0;
  async function wakeOn() { try { if ('wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { /* */ } }
  function wakeOff() { try { if (wake) wake.release(); } catch (e) { /* */ } wake = null; }
  function startTick() { clearInterval(tickIv); tickIv = setInterval(tick, 500); }
  function tick() {
    const a = st.active; if (!a) { clearInterval(tickIv); return; }
    const el = $('sClock'); if (el) el.textContent = clock(elapsedMs(a));
    if (a.cd) {
      const left = a.cd.end - Date.now(); const ce = $('cdClock'); if (ce) ce.textContent = clock(left);
      const cb = $('cdBar'); if (cb) cb.style.width = (100 - Math.max(0, left) / (a.cd.mins * 60000) * 100).toFixed(1) + '%';
      if (left <= 3000 && left > 0 && a.cd.lastBeep !== Math.ceil(left / 1000)) { a.cd.lastBeep = Math.ceil(left / 1000); beep(660, 120); }
      if (left <= 0 && !a.cd.done) { a.cd.done = true; save(); beep(990, 700); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* */ } toast('[SYSTEM]', a.cd.kind === 'struggle' ? '15 دقيقة محاولة خلصت. دلوقتي مسموح تفتح الحل.' : '20 دقيقة Close & Rebuild خلصوا. قارن بالمصدر واكتب الفجوات.', 'gold', 5000); if (!a.steps) a.steps = {}; a.steps[a.cd.kind] = true; save(); render(); }
    }
  }
  function startSession() {
    st.active = { start: Date.now(), pausedMs: 0, pausedAt: null, date: TODAY(), steps: {}, cd: null }; save();
    beep(880, 200); wakeOn(); startTick(); toast('[SYSTEM]', 'الـ Session بدأت. ابدأ بالسؤال والتوقّع (5 دقايق).', '', 3000); render();
  }
  function pauseSession() { const a = st.active; if (!a) return; if (a.pausedAt) { a.pausedMs += Date.now() - a.pausedAt; a.pausedAt = null; if (a.cd && a.cd.pausedLeft != null) { a.cd.end = Date.now() + a.cd.pausedLeft; a.cd.pausedLeft = null; } wakeOn(); } else { a.pausedAt = Date.now(); if (a.cd && !a.cd.done) a.cd.pausedLeft = a.cd.end - Date.now(); wakeOff(); } save(); render(); }
  function stopSession() {
    const a = st.active; if (!a) return;
    const end = a.pausedAt || Date.now(); const minutes = Math.max(1, Math.round(elapsedMs(a) / 60000));
    st.pending = { start: a.start, end, minutes, date: a.date, steps: Object.assign({}, a.steps || {}), mode: null };
    st.active = null; save(); clearInterval(tickIv); wakeOff(); beep(520, 400); render();
  }
  function countdown(kind, mins) { const a = st.active; if (!a) return; a.cd = { kind, mins, end: Date.now() + mins * 60000, done: false }; save(); beep(880, 150); render(); }

  function planFor(date) { const P = E.planIndex(PLAN)[date]; return P ? { week: P.week, day: P.day } : null; }
  function stepsChips(steps, date) {
    const list = E.STEPS.concat(E.dow(date) === 0 ? [E.RECALL] : []);
    return '<div class="steps">' + list.map(S => '<button type="button" class="stepc ' + (steps[S.id] ? 'on' : '') + '" data-step="' + S.id + '"><span class="ck">' + (steps[S.id] ? '✓' : '') + '</span><span class="sl">' + esc(S.label) + '</span><em>+' + S.xp + '</em></button>').join('') + '</div>';
  }
  function bindChips(root, steps) { root.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { const k = b.dataset.step; steps[k] = !steps[k]; b.classList.toggle('on', !!steps[k]); b.querySelector('.ck').textContent = steps[k] ? '✓' : ''; }); }

  function rSession() {
    const a = st.active, p = st.pending, el = $('v-session');
    const pl = planFor((a && a.date) || (p && p.date) || TODAY());
    const planCard = pl ? '<div class="plan"><div class="muted">الأسبوع ' + pl.week.n + ' · ' + esc(pl.day.day) + ' ' + fmtD(pl.day.date) + ' · مخطط ' + pl.day.hours + ' س</div><b>' + esc(pl.day.title) + '</b><details><summary class="muted">تفاصيل المهمة</summary><div class="muted">' + esc(pl.day.text) + '</div></details></div>' : '<div class="muted">مفيش مهمة مخططة للتاريخ ده.</div>';
    let h = '';
    if (p) { el.innerHTML = afterStop(p, pl); bindAfter(el, p, pl); return; }
    if (a) {
      const paused = !!a.pausedAt;
      h += '<div class="win ' + (paused ? '' : 'live') + '"><div class="wt"><span>SESSION ' + (paused ? 'PAUSED' : 'LIVE') + '</span></div><div class="timer" id="sClock">' + clock(elapsedMs(a)) + '</div><div class="muted" style="text-align:center">بدأت ' + hhmm(a.start) + (paused ? ' · متوقفة مؤقتًا' : '') + '</div>' +
        '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="sPause">' + (paused ? '▶ كمّل' : '❚❚ Pause') + '</button><button class="btn red" id="sStop">■ Stop</button></div></div>';
      h += '<div class="win"><div class="wt"><span>TODAY\'S TASK</span></div>' + planCard + '</div>';
      const cd = a.cd;
      h += '<div class="win purple"><div class="wt"><span>PRINCIPLE TIMERS</span></div>' +
        (cd && !cd.done ? '<div class="muted" style="text-align:center">' + (cd.kind === 'struggle' ? '15 دقيقة محاولة قبل الحل' : '20 دقيقة Close & Rebuild: اقفل كل التابات') + '</div><div class="timer sm" id="cdClock">' + clock(cd.end - Date.now()) + '</div><div class="bar"><i id="cdBar" style="width:0"></i></div><div style="text-align:center;margin-top:8px"><button class="btn ghost" id="cdX">إلغاء التايمر</button></div>'
          : '<div class="row" style="justify-content:center"><button class="btn" data-cd="struggle">⏱ 15د محاولة</button><button class="btn" data-cd="rebuild">⏱ 20د Close & Rebuild</button></div>') +
        '<p class="muted">لما التايمر يخلص الخطوة بتتعلّم لوحدها. تقدر تعلّم الخطوات كمان من هنا:</p>' + stepsChips(a.steps || {}, a.date) + '</div>';
      el.innerHTML = h;
      $('sPause').onclick = pauseSession; $('sStop').onclick = () => { if (confirm('توقف الـ Session وتسجّلها؟')) stopSession(); };
      el.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => countdown(b.dataset.cd, b.dataset.cd === 'struggle' ? 15 : 20));
      const x = $('cdX'); if (x) x.onclick = () => { a.cd = null; save(); render(); };
      a.steps = a.steps || {}; el.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { const k = b.dataset.step; a.steps[k] = !a.steps[k]; save(); render(); });
      startTick(); return;
    }
    h += '<div class="win"><div class="wt"><span>SESSIONS</span></div><p class="muted" style="text-align:center;margin-top:0">دوس Start تبدأ الجلسة. التايمر ماشي بساعة الموبايل، فلو قفلت الشاشة أو الصفحة مش هيضيع وقت.</p><div style="text-align:center"><button class="btn gold big-btn" id="sStart">▶ Start Session</button></div></div>';
    h += '<div class="win"><div class="wt"><span>TODAY\'S TASK</span></div>' + planCard + '<p class="muted">شكل الجلسة: 5د سؤال وتوقّع · تطبيق (15د محاولة قبل الحل) · آخر 15–20د Close & Rebuild + سطر Log.</p></div>';
    const todays = st.sessions.filter(s => s.date === TODAY());
    h += '<div class="win"><div class="wt"><span>TODAY\'S SESSIONS</span></div>' + (todays.length ? todays.map(sessRow).join('') : '<div class="muted">مفيش جلسات النهارده لسه.</div>') + '<div style="margin-top:10px"><button class="btn ghost" id="sManual">+ تسجيل جلسة يدوي</button></div></div>';
    el.innerHTML = h;
    $('sStart').onclick = startSession; $('sManual').onclick = () => editSession(null, TODAY());
    el.querySelectorAll('[data-sid]').forEach(b => b.onclick = () => editSession(b.dataset.sid));
  }
  function sessXp(s) { const d = R.days.find(x => x.date === s.date); const m = d && d.sessions.find(x => x.id === s.id); return m ? m._xp : 0; }
  function sessRow(s) {
    const steps = E.STEPS.filter(S => s.steps && s.steps[S.id]).map(S => S.short);
    return '<div class="q" data-sid="' + esc0(s.id) + '"><div class="box">' + (s.steps && s.steps.rebuild ? '✓' : '') + '</div><div class="txt">' + esc(s.topic || 'Session') + '<small>' + (s.start && /^\d+$/.test(String(s.start)) ? hhmm(+s.start) + ' · ' : s.start ? esc(s.start) + ' · ' : '') + (s.minutes != null ? hm(s.minutes) : s.hours != null ? s.hours + ' س' : '⚠ الوقت مش متسجّل') + (steps.length ? ' · ' + esc(steps.join('، ')) : '') + (s.quiz && s.quiz.total ? ' · Quiz ' + s.quiz.correct + '/' + s.quiz.total : '') + ((s.flags || []).length ? ' · ⚠ ' + esc(s.flags.join(' · ')) : '') + '</small></div><div class="xp">+' + sessXp(s) + '</div></div>';
  }

  function afterStop(p, pl) {
    let h = '<div class="win"><div class="wt"><span>SESSION COMPLETE</span></div><div class="timer sm">' + hm(p.minutes) + '</div><div class="muted" style="text-align:center">' + fmtD(p.date) + ' · ' + '<bdi dir="ltr">' + hhmm(p.start) + ' → ' + hhmm(p.end) + '</bdi>' + '</div>' +
      '<label class="f">المدة بالدقايق (عدّلها لو التايمر اشتغل غلط)</label><input type="number" inputmode="numeric" id="pMin" value="' + p.minutes + '">' + (pl ? '<div class="plan" style="margin-top:10px"><div class="muted">المخطط: الأسبوع ' + pl.week.n + ' · ' + esc(pl.day.day) + '</div><b>' + esc(pl.day.title) + '</b></div>' : '') + '</div>';
    if (!p.mode) {
      h += '<div class="win purple"><div class="wt"><span>[SYSTEM]</span></div><p style="text-align:center;margin-top:0">الـ Session خلصت. تختار إيه؟</p><div class="choice"><button class="btn gold" data-mode="checkin">📝 عملنا إيه النهارده؟</button><button class="btn" data-mode="quiz">🧠 Quiz على الـ topic</button></div><div style="text-align:center;margin-top:12px"><button class="btn ghost" id="pDiscard">امسح الجلسة دي</button></div></div>';
      return h;
    }
    if (p.mode === 'quiz') {
      if (!p.quiz) { const qs = QZ.pick(pl ? pl.week.n : 0, 4, p.date + p.start); p.quiz = { items: qs, picks: qs.map(() => null), prompts: QZ.recallPrompts(pl && pl.week, pl && pl.day), recall: '', self: null }; save(); }
      const qz = p.quiz;
      h += '<div class="win purple"><div class="wt"><span>QUIZ</span></div>' + (qz.items.length ? qz.items.map((it, i) => '<div class="qq"><div class="qt">' + (i + 1) + '. ' + esc(it.q) + '</div>' + it.opts.map((o, k) => { const picked = qz.picks[i] === k, ans = qz.picks[i] != null; return '<button dir="' + (/[\u0600-\u06FF]/.test(o) ? 'rtl' : 'ltr') + '" class="opt ' + (ans && k === it.a ? 'right' : '') + (picked && k !== it.a ? ' wrong' : '') + '" data-qi="' + i + '" data-k="' + k + '"' + (ans ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + (qz.picks[i] != null && it.why ? '<div class="muted why">' + esc(it.why) + '</div>' : '') + '</div>').join('') : '<p class="muted">مفيش أسئلة اختيار متكتبة للأسبوع ده لسه، فالـ quiz هنا recall بس.</p>') +
        '<h3>Recall من الذاكرة</h3><ul class="muted">' + qz.prompts.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><textarea dir="auto" id="qRecall" rows="4" placeholder="اكتب من دماغك من غير ما تفتح حاجة…">' + esc0(qz.recall) + '</textarea>' +
        '<div class="muted" style="margin-top:8px">قارن باللي في المصدر. افتكرت قد إيه؟</div><div class="seg">' + [['all', 'كله تقريبًا'], ['half', 'نص نص'], ['little', 'قليل']].map(o => '<button data-self="' + o[0] + '" class="' + (qz.self === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div></div>';
    }
    h += '<div class="win"><div class="wt"><span>' + (p.mode === 'quiz' ? 'LOG' : 'CHECK-IN') + '</span></div>' +
      '<label class="f">الـ Topic</label><input type="text" dir="auto" id="pTopic" value="' + esc0(p.topic != null ? p.topic : pl ? pl.day.title : '') + '">' +
      (p.mode === 'checkin' ? '<label class="f">عملنا إيه النهارده؟</label><textarea dir="auto" id="pDid" rows="3">' + esc0(p.did || '') + '</textarea>' : '') +
      '<label class="f">خطوات المبادئ اللي حصلت فعلًا</label>' + stepsChips(p.steps, p.date) +
      (p.mode === 'checkin' ? '<label class="f">الفجوات اللي طلعت في الـ Rebuild</label><textarea dir="auto" id="pGaps" rows="2">' + esc0(p.gaps || '') + '</textarea><label class="f">ده شبه إيه اللي أعرفه؟</label><input type="text" dir="auto" id="pHook" value="' + esc0(p.hook || '') + '"><label class="f">مشاكل / وقفت فين</label><textarea dir="auto" id="pProb" rows="2">' + esc0(p.problems || '') + '</textarea><label class="f">الخطوة الجاية</label><input type="text" dir="auto" id="pNext" value="' + esc0(p.next || '') + '">' : '') +
      '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn gold" id="pSave">سجّل الجلسة</button>' + (p.mode === 'quiz' ? '<button class="btn ghost" data-mode="checkin">+ check-in كمان</button>' : '<button class="btn ghost" data-mode="quiz">+ Quiz كمان</button>') + '</div></div>';
    return h;
  }
  function readPending(el, p) {
    const v = id => { const x = el.querySelector('#' + id); return x ? x.value : undefined; };
    const m = parseInt(v('pMin'), 10); if (m > 0) p.minutes = m;
    if (v('pTopic') !== undefined) p.topic = v('pTopic'); if (v('pDid') !== undefined) p.did = v('pDid'); if (v('pGaps') !== undefined) p.gaps = v('pGaps');
    if (v('pHook') !== undefined) p.hook = v('pHook'); if (v('pProb') !== undefined) p.problems = v('pProb'); if (v('pNext') !== undefined) p.next = v('pNext');
    if (p.quiz && v('qRecall') !== undefined) p.quiz.recall = v('qRecall');
  }
  function bindAfter(el, p, pl) {
    el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { readPending(el, p); if (p.mode && p.mode !== b.dataset.mode) p.both = true; p.mode = b.dataset.mode; save(); render(); });
    const d = $('pDiscard'); if (d) d.onclick = () => { if (confirm('تمسح الجلسة دي من غير ما تتسجّل؟')) { st.pending = null; save(); render(); } };
    el.querySelectorAll('[data-qi]').forEach(b => b.onclick = () => { readPending(el, p); const i = +b.dataset.qi, k = +b.dataset.k; p.quiz.picks[i] = k; if (k === p.quiz.items[i].a) { const r = b.getBoundingClientRect(); burst(r.left + 30, r.top + 10); } save(); render(); });
    el.querySelectorAll('[data-self]').forEach(b => b.onclick = () => { readPending(el, p); p.quiz.self = b.dataset.self; save(); render(); });
    bindChips(el, p.steps);
    const sv = $('pSave'); if (sv) sv.onclick = () => {
      readPending(el, p);
      const qz = p.quiz; let quiz = null;
      if (qz) { const total = qz.items.length, correct = qz.items.filter((it, i) => qz.picks[i] === it.a).length; quiz = { total, correct, answered: qz.picks.filter(x => x != null).length, recall: qz.recall, self: qz.self, items: qz.items.map((it, i) => ({ q: it.q, pick: qz.picks[i] != null ? it.opts[qz.picks[i]] : null, right: it.opts[it.a] })) }; if (!total) quiz.total = 0; }
      if (qz && qz.recall && qz.recall.trim()) p.steps.rebuild = p.steps.rebuild || false;
      const s = { id: 's' + p.start, src: 'me', mode: p.both ? 'checkin+quiz' : p.mode, date: p.date, start: p.start, end: p.end, minutes: p.minutes, week: pl ? pl.week.n : null, planDate: pl ? pl.day.date : null, plannedTask: pl ? pl.day.title : null, topic: p.topic, did: p.did || '', gaps: p.gaps || '', hook: p.hook || '', problems: p.problems || '', next: p.next || '', steps: p.steps, quiz };
      const before = R.total; st.sessions.push(s); st.pending = null; save(); R = E.compute(PLAN, st, TODAY());
      const gained = R.total - before; const r = sv.getBoundingClientRect(); burst(r.left + 40, r.top, '+' + gained + ' XP');
      toast('[SYSTEM]', 'الجلسة اتسجّلت: ' + hm(s.minutes) + ' · +' + gained + ' XP', 'gold', 4000); refresh();
    };
  }
  function editSession(id, date) {
    const s = id ? st.sessions.find(x => x.id === id) : { id: 'm' + Date.now(), src: 'me', mode: 'manual', date: date || TODAY(), minutes: null, steps: {}, topic: (planFor(date || TODAY()) || { day: { title: '' } }).day.title };
    const steps = Object.assign({}, s.steps || {});
    const o = overlay('<div class="modal"><div class="win"><div class="wt"><span>' + (id ? 'EDIT SESSION' : 'MANUAL SESSION') + '</span></div>' + ((s.flags || []).length ? '<p class="muted" style="color:#ffc2cc">⚠ ' + esc(s.flags.join(' · ')) + '</p>' : '') +
      '<label class="f">التاريخ</label><input type="date" id="eD" value="' + esc0(s.date) + '"><label class="f">المدة بالدقايق (فاضي = مش معروف)</label><input type="number" inputmode="numeric" id="eM" value="' + (s.minutes != null ? s.minutes : s.hours != null ? Math.round(s.hours * 60) : '') + '">' +
      '<label class="f">الـ Topic</label><input type="text" dir="auto" id="eT" value="' + esc0(s.topic || '') + '"><label class="f">عملت إيه</label><textarea dir="auto" id="eDid" rows="3">' + esc0(s.did || '') + '</textarea><label class="f">الفجوات</label><textarea dir="auto" id="eG" rows="2">' + esc0(s.gaps || '') + '</textarea><label class="f">مشاكل</label><textarea dir="auto" id="eP" rows="2">' + esc0(s.problems || '') + '</textarea><label class="f">خطوات المبادئ</label>' + stepsChips(steps, s.date) +
      (s.quiz && s.quiz.total ? '<p class="muted">Quiz: ' + s.quiz.correct + '/' + s.quiz.total + '</p>' : '') +
      '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn gold" id="eS">حفظ</button>' + (id ? '<button class="btn red" id="eDel">مسح</button>' : '') + '<button class="btn ghost" id="eX">إلغاء</button></div></div></div>');
    bindChips(o, steps);
    o.querySelector('#eX').onclick = closeOverlay;
    o.querySelector('#eS').onclick = () => {
      const m = o.querySelector('#eM').value.trim();
      const upd = Object.assign({}, s, { date: o.querySelector('#eD').value || s.date, minutes: m === '' ? null : Math.max(1, parseInt(m, 10)), hours: null, topic: o.querySelector('#eT').value, did: o.querySelector('#eDid').value, gaps: o.querySelector('#eG').value, problems: o.querySelector('#eP').value, steps, src: s.src === 'seed' ? 'me' : s.src });
      if (m === '' && s.hours != null && s.minutes == null) upd.hours = s.hours;
      if (s.src === 'seed') upd.flags = (s.flags || []).filter(f => !(m !== '' && /وقت/.test(f)) && !(steps.rebuild && /Rebuild/.test(f)));
      st.sessions = st.sessions.filter(x => x.id !== s.id).concat([upd]); save(); closeOverlay(); refresh(); toast('[SYSTEM]', 'الجلسة اتحفظت.', '', 1800);
    };
    const del = o.querySelector('#eDel'); if (del) del.onclick = () => {
      if (!confirm('تمسح الجلسة دي؟')) return; const backup = st.sessions.slice();
      st.sessions = st.sessions.filter(x => x.id !== s.id); save(); closeOverlay(); refresh(true);
      toast('[SYSTEM]', 'الجلسة اتمسحت.', 'red', 6000, { label: 'تراجع', fn: () => { st.sessions = backup; save(); refresh(true); } });
    };
  }

  // ---------- Quests (day log) ----------
  function rQuests() {
    const opts = [0, -1, -2].map(n => E.addDays(TODAY(), n));
    if (!R.days.find(x => x.date === qDate)) qDate = R.today;
    const d = R.days.find(x => x.date === qDate) || R.days[R.days.length - 1];
    let h = '';
    if (R.openPenalties.length) h += '<div class="win red glitch"><div class="wt"><span>PENALTY QUEST</span></div><p style="margin:0 0 10px">[SYSTEM] اتلقى ' + R.openPenalties.length + ' فترة فيها يومين أو أكتر فاضيين ورا بعض (' + R.openPenalties.map(p => fmtD(p.from) + ' → ' + fmtD(p.to)).join('، ') + ').</p><p class="muted">لو كنت ذاكرت ومش متسجّل، سجّل الأيام دي والعقوبة تتقفل لوحدها.</p><button class="btn red" id="enterPZ">ادخل الـ Penalty Zone</button></div>';
    h += '<div class="seg">' + opts.map(x => '<button class="' + (x === qDate ? 'on' : '') + '" data-qd="' + x + '">' + (x === TODAY() ? 'النهارده' : fmtD(x)) + '</button>').join('') + '<input type="date" id="qPick" value="' + qDate + '" min="' + PLAN.start + '" max="' + TODAY() + '" style="width:auto;padding:5px;font-size:13px"></div>';
    const pl = d.plan;
    h += '<div class="win"><div class="wt"><span>DAILY QUEST</span></div><div style="text-align:center;font-weight:700">' + (pl ? esc(pl.title) : '—') + '</div><div class="muted" style="text-align:center">' + fmtD(d.date) + (pl ? ' · مخطط ' + pl.hours + ' س · الأسبوع ' + d.week : '') + ' · +' + d.xp + ' XP</div>' + bar(d.quests.filter(q => q.done).length / Math.max(1, d.quests.length || 7) * 100);
    const statusLbl = { session: 'جلسة', minimum: 'يوم حد أدنى', rest: 'راحة', moved: 'اتأجل/اتدمج', missed: 'فات' };
    h += '<div class="muted" style="margin:10px 0 6px">حالة اليوم: <b style="color:var(--soft)">' + (d.status ? statusLbl[d.status] : d.isToday ? 'لسه' : 'مش متسجّل') + '</b>' + (d.mark && d.mark.note ? ' · ' + esc(d.mark.note) : '') + '</div>';
    if (d.status !== 'session') h += '<div class="row">' + [['minimum', '20د Rebuild (حد أدنى)'], ['rest', 'راحة (مرة في الأسبوع)'], ['moved', 'اتأجل/اتدمج'], ['missed', 'فات']].map(m => '<button class="chip ' + (d.status === m[0] ? 'gold' : '') + '" data-mark="' + m[0] + '">' + m[1] + '</button>').join('') + (d.mark && d.mark.status ? '<button class="chip no" data-mark="">مسح</button>' : '') + '</div>';
    h += '<h3>خطوات المبادئ</h3><p class="muted" style="margin-top:0">دوسة واحدة تسجّل الخطوة على آخر جلسة في اليوم ده (ولو مفيش جلسة، بتتعمل جلسة يدوي من غير وقت).</p>';
    const list = E.STEPS.concat(E.dow(d.date) === 0 && d.week >= 2 ? [E.RECALL] : []);
    h += list.map(S => '<div class="q ' + (d.steps[S.id] ? 'done' : '') + '" data-step1="' + S.id + '"><div class="box">' + (d.steps[S.id] ? '✓' : '') + '</div><div class="txt">' + esc(S.label) + '<small>مبدأ ' + S.p + ' · ' + S.stat + '</small></div><div class="xp">+' + S.xp + '</div></div>').join('');
    const extra = d.quests.filter(q => ['hours', 'quiz', 'clear', 'minimum'].includes(q.id));
    h += extra.map(q => '<div class="q lock ' + (q.done ? 'done' : '') + '"><div class="box">' + (q.done ? '✓' : '') + '</div><div class="txt">' + esc(q.label) + '<small>محسوبة من الجلسات</small></div><div class="xp">+' + q.xp + '</div></div>').join('');
    h += '<h3>جلسات اليوم</h3>' + (d.sessions.length ? d.sessions.map(sessRow).join('') : '<div class="muted">مفيش.</div>') + '<div style="margin-top:8px"><button class="btn ghost" id="qAdd">+ جلسة يدوي</button></div></div>';
    const ev = R.curEval;
    if (ev) h += '<div class="win"><div class="wt"><span>WEEKLY QUEST</span></div><div class="muted">الأسبوع ' + ev.n + ': تقييم 70+ يوم السبت = +' + E.XP.weekly + ' XP. دلوقتي ' + ev.score + '/100 (' + ev.grade + ').</div>' + bar(ev.score) + '<div class="barlbl"><span>' + iso(ev.hours + '/12.5') + ' س · ' + iso(ev.rebuilds + '/5') + ' Rebuild</span><span>' + iso(ev.score + '/70') + '</span></div><div style="margin-top:8px"><button class="btn ghost" data-go="week">افتح التقييم الأسبوعي</button></div></div>';
    const el = $('v-quests'); el.innerHTML = h;
    el.querySelectorAll('[data-qd]').forEach(b => b.onclick = () => { qDate = b.dataset.qd; render(); });
    $('qPick').onchange = e => { if (e.target.value) { qDate = e.target.value; render(); } };
    el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
    el.querySelectorAll('[data-mark]').forEach(b => b.onclick = () => { const prev = st.days[d.date] ? Object.assign({}, st.days[d.date]) : null; const m = b.dataset.mark; if (!m) delete st.days[d.date]; else st.days[d.date] = { status: m, note: m === 'minimum' ? '20 دقيقة Close & Rebuild' : '' }; save(); refresh(); toast('[SYSTEM]', m ? 'اليوم اتعلّم: ' + statusLbl[m] : 'اتمسحت الحالة', '', 5000, { label: 'تراجع', fn: () => { if (prev) st.days[d.date] = prev; else delete st.days[d.date]; save(); refresh(true); } }); });
    el.querySelectorAll('[data-step1]').forEach(row => row.onclick = () => {
      const k = row.dataset.step1; const backup = JSON.parse(JSON.stringify(st.sessions));
      let s = st.sessions.filter(x => x.date === d.date).slice(-1)[0];
      const on = !d.steps[k];
      if (!s && on) { s = { id: 'm' + Date.now(), src: 'me', mode: 'manual', date: d.date, minutes: null, steps: {}, topic: pl ? pl.title : '' }; st.sessions.push(s); }
      if (!s) return;
      if (on) s.steps[k] = true; else st.sessions.filter(x => x.date === d.date).forEach(x => { if (x.steps) delete x.steps[k]; });
      save(); if (on) { const r = row.getBoundingClientRect(); burst(r.left + 30, r.top + r.height / 2, '+' + (E.STEPS.concat([E.RECALL]).find(S => S.id === k).xp) + ' XP'); }
      refresh(true); const nr = document.querySelector('[data-step1="' + k + '"]'); if (nr) nr.classList.add('flash');
      toast('[SYSTEM]', on ? 'اتسجّلت.' : 'اتشالت.', '', 5000, { label: 'تراجع', fn: () => { st.sessions = backup; save(); refresh(true); } });
    });
    el.querySelectorAll('[data-sid]').forEach(b => b.onclick = () => editSession(b.dataset.sid));
    $('qAdd').onclick = () => editSession(null, d.date);
    const pz = $('enterPZ'); if (pz) pz.onclick = () => penaltyZone(R.openPenalties[0]);
  }
  function penaltyZone(p) {
    const id = p ? p.id : 'preview';
    const prog = st.penaltyProgress[id] || (st.penaltyProgress[id] = E.PENALTY_TASKS.map(() => false));
    const draw = () => {
      const o = overlay('<div class="modal"><div class="big red glitch">PENALTY ZONE</div><div class="win red"><div class="wt"><span>RECOVERY QUEST</span></div><p style="margin-top:0">' + (p ? '[SYSTEM] ' + p.n + ' أيام مخططة فاضية ورا بعض (' + fmtD(p.from) + ' → ' + fmtD(p.to) + ').' : 'معاينة للي بيفتح لما يومين مخططين يعدّوا فاضيين ورا بعض.') + ' اخلصه في أي وقت.</p>' +
        E.PENALTY_TASKS.map((t, i) => '<div class="q ' + (prog[i] ? 'done' : '') + '" data-pi="' + i + '"><div class="box">' + (prog[i] ? '✓' : '') + '</div><div class="txt">' + esc(t) + '</div></div>').join('') +
        bar(prog.filter(Boolean).length / prog.length * 100, 'red') + '<p class="muted">المكافأة: +' + E.XP.penaltyClear + ' XP. مفيش حاجة بتتخصم.</p><div style="text-align:center"><button class="btn ghost" id="pzX">بعدين</button></div></div></div>', 'redz');
      o.querySelectorAll('[data-pi]').forEach(r => r.onclick = () => {
        const i = +r.dataset.pi; prog[i] = !prog[i]; save();
        if (prog.every(Boolean)) { if (p) st.penalties[id] = true; else delete st.penaltyProgress.preview; save(); closeOverlay(); toast('[SYSTEM]', 'الـ Penalty Quest خلص. نجوت.', 'gold', 4000); refresh(); return; }
        draw();
      });
      o.querySelector('#pzX').onclick = closeOverlay;
    };
    draw();
  }

  // ---------- Weekly evaluation ----------
  function rWeek() {
    const evs = R.evals; if (!evs.length) { $('v-week').innerHTML = '<div class="win"><div class="muted">الخطة لسه مابدأتش.</div></div>'; return; }
    if (wkSel == null || !evs[wkSel - 1]) wkSel = evs.length;
    const ev = evs[wkSel - 1], prev = evs[wkSel - 2] || null, wd = st.weeks[ev.n] || {};
    const N = E.weekNotes(ev, prev);
    const ch = (a, b) => { const d = Math.round((a - b) * 10) / 10; return d > 0 ? '<span style="color:var(--ok)">+' + d + '</span>' : d < 0 ? '<span style="color:var(--red)">' + d + '</span>' : '0'; };
    let h = '<div class="win"><div class="wt"><span>WEEKLY EVALUATION</span></div><div class="wknav"><button class="btn ghost" id="wPrev"' + (wkSel <= 1 ? ' disabled' : '') + '>→</button><div><b>الأسبوع ' + ev.n + '</b><div class="muted">' + iso(esc(ev.week.range)) + (ev.closed ? ' · مقفول' : ' · مفتوح، بيتقفل السبت') + '</div></div><button class="btn ghost" id="wNext"' + (wkSel >= evs.length ? ' disabled' : '') + '>←</button></div>' +
      '<div style="text-align:center;font-weight:700;margin:6px 0">' + esc(ev.week.title) + '</div>' +
      '<div class="score"><div class="grade g' + ev.grade + '">' + ev.grade + '</div><div><div class="sc" dir="ltr">' + ev.score + '<small>/100</small></div><div class="muted">' + (prev ? 'الأسبوع اللي فات: ' + prev.score + ' (' + prev.grade + ') · ' + ch(ev.score, prev.score) : 'أول أسبوع') + '</div><div class="muted">' + (ev.score >= 70 ? (ev.closed ? 'Weekly Quest اتكسب: +' + E.XP.weekly + ' XP' : 'لو فضل 70+ للسبت: +' + E.XP.weekly + ' XP') : 'محتاج 70 للـ Weekly Quest (+' + E.XP.weekly + ' XP)') + '</div></div></div>' + bar(ev.score) + '</div>';
    if (prev) h += '<div class="win"><div class="wt"><span>VS LAST WEEK</span></div><table><tr><th></th><th>ده</th><th>اللي فات</th><th>Δ</th></tr>' + [['ساعات', ev.hours, prev.hours], ['جلسات', ev.sessions, prev.sessions], ['Rebuild', ev.rebuilds, prev.rebuilds], ['تقييم', ev.score, prev.score]].map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + ch(r[1], r[2]) + '</td></tr>').join('') + '</table></div>';
    h += '<div class="win"><div class="wt"><span>SCORE</span></div><table><tr><th>البند</th><th>النقط</th></tr>' + ev.parts.slice(0, 3).map(p => '<tr><td>' + esc(p.label) + '<div class="muted">' + esc(p.info) + '</div></td><td>' + Math.round(p.val) + '/' + p.max + '</td></tr>').join('') + '</table>' +
      '<h3>بنود السبت (دوس تعلّم)</h3>' + E.WEEKLY.map(W => '<div class="q ' + (wd[W.id] ? 'done' : '') + '" data-wk="' + W.id + '"><div class="box">' + (wd[W.id] ? '✓' : '') + '</div><div class="txt">' + esc(W.label) + '<small>مبدأ ' + W.p + ' · ' + W.pts + ' نقط في التقييم</small></div><div class="xp">+' + W.xp + '</div></div>').join('') + '</div>';
    h += '<div class="win"><div class="wt"><span>QUESTION & CHECKER</span></div><p class="muted" style="margin-top:0"><b style="color:var(--soft)">❓</b> ' + esc(ev.week.question) + '</p><textarea dir="auto" id="wAns" rows="3" placeholder="إجابتك بكلامك…">' + esc0(wd.answer || '') + '</textarea>' +
      '<p class="muted"><b style="color:var(--soft)">🎯 Deliverable:</b> ' + esc(ev.week.deliverable) + '</p><p class="muted"><b style="color:var(--soft)">Checker:</b> ' + esc(ev.week.checker) + '</p>' +
      '<label class="f">مين الـ checker؟</label><input type="text" dir="auto" id="wChk" value="' + esc0(wd.checker || '') + '"><label class="f">قالك إيه؟ / الفجوات</label><textarea dir="auto" id="wFb" rows="3">' + esc0(wd.feedback || '') + '</textarea><div style="margin-top:8px"><button class="btn" id="wSave">احفظ</button></div></div>';
    if (N.highlights.length || N.suggestions.length) h += '<div class="win"><div class="wt"><span>REPORT</span></div>' + (N.highlights.length ? '<h3>🏆 Highlights</h3><ul class="hl">' + N.highlights.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + (N.suggestions.length ? '<h3>🎯 Suggestions</h3><ul class="hl">' + N.suggestions.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') + '<div class="row" style="margin-top:10px"><button class="btn ghost" id="wCopy">نسخ كنص</button>' + (navigator.share ? '<button class="btn ghost" id="wShare">Share</button>' : '') + '</div></div>';
    h += '<div class="win"><div class="wt"><span>CHARTS</span></div>' + charts(evs) + '</div>';
    const el = $('v-week'); el.innerHTML = h;
    $('wPrev').onclick = () => { wkSel--; render(); }; $('wNext').onclick = () => { wkSel++; render(); };
    el.querySelectorAll('[data-wk]').forEach(row => row.onclick = () => { const k = row.dataset.wk; const w = st.weeks[ev.n] || (st.weeks[ev.n] = {}); const was = !!w[k]; w[k] = !was; save(); if (!was) { const r = row.getBoundingClientRect(); burst(r.left + 30, r.top + r.height / 2, '+' + E.WEEKLY.find(W => W.id === k).xp + ' XP'); } refresh(); toast('[SYSTEM]', was ? 'اتشالت.' : 'اتسجّلت.', '', 5000, { label: 'تراجع', fn: () => { w[k] = was; save(); refresh(true); } }); });
    $('wSave').onclick = () => { const w = st.weeks[ev.n] || (st.weeks[ev.n] = {}); w.answer = $('wAns').value; w.checker = $('wChk').value; w.feedback = $('wFb').value; save(); toast('[SYSTEM]', 'اتحفظ.', '', 1500); };
    const txt = () => E.weekText(ev, prev) + (wd.checker ? '\nChecker: ' + wd.checker + (wd.feedback ? ' — ' + wd.feedback : '') : '');
    const cp = $('wCopy'); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(txt()); toast('[SYSTEM]', 'اتنسخ.', '', 1500); } catch (e) { overlay('<div class="modal"><div class="win"><textarea dir="auto" rows="14">' + esc0(txt()) + '</textarea><div style="text-align:center;margin-top:8px"><button class="btn" onclick="document.getElementById(\'overlay\').hidden=true">قفل</button></div></div></div>'); } };
    const sh = $('wShare'); if (sh) sh.onclick = () => navigator.share({ title: 'تقييم الأسبوع ' + ev.n, text: txt() }).catch(() => { /* */ });
  }
  function charts(evs) {
    const W = 520, H = 110, n = 26, bw = W / n;
    const lab = '<text x="' + (W - 2) + '" y="' + (H + 16) + '" fill="#7d9cbc" font-size="11" text-anchor="end">أسبوع 1</text><text x="2" y="' + (H + 16) + '" fill="#7d9cbc" font-size="11">أسبوع 26</text>';
    const x = i => W - (i + 1) * bw; // RTL: week 1 on the right
    const bars = (vals, max, color, target) => '<svg viewBox="0 0 ' + W + ' ' + (H + 22) + '" width="100%">' + (target ? '<line x1="0" x2="' + W + '" y1="' + (H - target / max * H) + '" y2="' + (H - target / max * H) + '" stroke="#ffd166" stroke-dasharray="4 4" opacity=".7"/>' : '') + vals.map((v, i) => { const hh = Math.min(1, v / max) * H; return '<rect x="' + (x(i) + 2) + '" y="' + (H - hh) + '" width="' + (bw - 4) + '" height="' + hh + '" fill="' + color + '"><title>' + v + '</title></rect>'; }).join('') + '<line x1="0" x2="' + W + '" y1="' + H + '" y2="' + H + '" stroke="#1d4a7a"/>' + lab + '</svg>';
    const line = (vals, max, color) => { const pts = vals.map((v, i) => (x(i) + bw / 2).toFixed(1) + ',' + (H - v / max * H).toFixed(1)); return '<svg viewBox="0 0 ' + W + ' ' + (H + 22) + '" width="100%"><line x1="0" x2="' + W + '" y1="' + (H - .7 * H) + '" y2="' + (H - .7 * H) + '" stroke="#ffd166" stroke-dasharray="4 4" opacity=".6"/><polyline points="' + pts.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2.5"/>' + pts.map(p => '<circle cx="' + p.split(',')[0] + '" cy="' + p.split(',')[1] + '" r="4" fill="' + color + '"/>').join('') + '<line x1="0" x2="' + W + '" y1="' + H + '" y2="' + H + '" stroke="#1d4a7a"/>' + lab + '</svg>'; };
    return '<h3>ساعات في الأسبوع (الخط = 12.5)</h3>' + bars(evs.map(e => e.hours), 15, '#4fd2ff', 12.5) + '<h3>التقييم الأسبوعي (الخط = 70)</h3>' + line(evs.map(e => e.score), 100, '#ffd166') + '<h3>جلسات (الخط = 7)</h3>' + bars(evs.map(e => e.sessions), 8, '#9b6bff', 7) + '<h3>Close & Rebuild (الخط = 5)</h3>' + bars(evs.map(e => e.rebuilds), 7, '#5cf2b0', 5);
  }

  // ---------- Gates ----------
  function rGates() {
    const t = R.today;
    let h = '<div class="win"><div class="wt"><span>GATES</span></div>';
    const wall = { name: 'Dungeon: الحيطة (أسابيع 1–4)', from: PLAN.weeks[0].start, to: PLAN.weeks[3].days[6].date, detail: 'مبدأ 8: أول فترة هي الأصعب (HTTP، JSON، APIs، أول flows). أبطأ من المتوقع عادي؛ ماتسيبش.' };
    const items = [Object.assign({ kind: 'dungeon' }, wall)];
    for (const ph of PLAN.phases) { const w1 = PLAN.weeks[ph.from - 1], w2 = PLAN.weeks[ph.to - 1]; items.push({ kind: 'gate', name: 'Gate ' + ph.n + ': ' + ph.name, from: w1.start, to: w2.days[6].date, detail: 'أسابيع ' + ph.from + '–' + ph.to + ' · ' + ph.goal + ' · هدف الدخل ' + ph.income + '/شهر' }); const b = R.bossList.find(x => x.id === 'boss' + ph.n); items.push({ kind: 'boss', id: b.id, name: 'Boss ' + ph.n + ': اختبار نهاية المرحلة', from: b.open, to: b.date, detail: 'Rebuild من الذاكرة لأهم flow في المرحلة (درجة من 10) + الـ deliverables شغالة قدام الـ checker (demo) + تقييم الـ checker من 10.' }); }
    h += items.map(g => {
      const rec = g.kind === 'boss' ? R.bosses.find(b => b.id === g.id) : null;
      const status = g.kind === 'boss' ? (rec ? 'Cleared' : t >= g.from ? 'Open' : 'Upcoming') : t > g.to ? 'Cleared' : t >= g.from ? 'Active' : 'Upcoming';
      const cls = status === 'Cleared' ? 'ok' : status === 'Upcoming' ? 'no' : 'gold';
      let extra = '';
      if (g.kind !== 'boss' && status === 'Active') { const tot = Math.round((new Date(g.to) - new Date(g.from)) / 864e5) + 1, el = Math.round((new Date(t) - new Date(g.from)) / 864e5) + 1; extra = bar(el / tot * 100) + '<div class="barlbl"><span>يوم ' + el + ' من ' + tot + '</span><span>' + R.days.filter(x => x.date >= g.from && x.date <= g.to).reduce((a, x) => a + x.xp, 0) + ' XP جوه</span></div>'; }
      if (rec) extra = '<div class="muted">Rebuild ' + rec.recall + '/10 · Checker ' + rec.checker + '/10 · +' + rec.xp + ' XP</div>';
      const btn = g.kind === 'boss' ? '<button class="btn ' + (status === 'Open' ? 'gold' : 'ghost') + '" data-boss="' + g.id + '" style="margin-top:6px">' + (rec ? 'عدّل النتيجة' : 'ادخل الـ Boss Room') + '</button>' : '';
      return '<div class="gate"><div class="ico ' + g.kind + '">' + ({ gate: '◆', boss: '☠', dungeon: '▼' })[g.kind] + '</div><div class="b"><b>' + esc(g.name) + '</b><span class="chip ' + cls + '">' + status + '</span> <span class="muted">' + fmtD(g.from) + (g.to !== g.from ? ' – ' + '\u2068' + fmtD(g.to) + '\u2069' : '') + '</span><div class="muted">' + esc(g.detail) + '</div>' + extra + btn + '</div></div>';
    }).join('') + '</div>';
    h += '<div class="win purple"><div class="wt"><span>UNLOCKS</span></div><div class="muted" style="margin-bottom:6px">Milestones الخطة. علّمها بس لما تحصل فعلًا. +' + E.XP.unlock + ' XP لكل واحدة.</div>' + E.UNLOCKS.map(u => '<div class="q ' + (R.unlocks[u.id] ? 'done' : '') + '" data-un="' + u.id + '"><div class="box">' + (R.unlocks[u.id] ? '✓' : '') + '</div><div class="txt">' + esc(u.label) + '<small>' + (R.unlocks[u.id] ? 'اتفتحت ' + fmtD(R.unlocks[u.id]) : u.stat) + '</small></div><div class="xp">+' + E.XP.unlock + '</div></div>').join('') + '</div>';
    const el = $('v-gates'); el.innerHTML = h;
    el.querySelectorAll('[data-boss]').forEach(b => b.onclick = () => bossRoom(b.dataset.boss));
    el.querySelectorAll('[data-un]').forEach(row => row.onclick = () => { const id = row.dataset.un; if (st.unlocks[id]) { if (confirm('تقفلها تاني؟')) { delete st.unlocks[id]; save(); refresh(); } return; } if (!confirm('"' + E.UNLOCKS.find(u => u.id === id).label + '" حصلت فعلًا؟')) return; st.unlocks[id] = R.today; save(); refresh(); });
  }
  function bossRoom(id) {
    const rec = st.bosses[id] || {}; const prev = R.bosses.filter(b => b.id < id).slice(-1)[0];
    const o = overlay('<div class="modal"><div class="big" style="text-shadow:0 0 24px var(--purple)">BOSS ROOM</div><div class="win purple"><div class="wt"><span>' + id.toUpperCase() + '</span></div><p class="muted" style="margin-top:0">من غير موبايل ومن غير ما تفتح حاجة: ابني أهم flow في المرحلة من الذاكرة، وبعدين اعرض الـ deliverables على الـ checker.' + (prev ? ' آخر Boss: Rebuild ' + prev.recall + '/10، Checker ' + prev.checker + '/10.' : '') + '</p>' +
      '<label class="f">التاريخ</label><input type="date" id="bD" value="' + (rec.date || R.today) + '"><label class="f">Rebuild من الذاكرة (0–10)</label><input type="number" min="0" max="10" id="bR" value="' + (rec.recall != null ? rec.recall : '') + '"><label class="f">تقييم الـ checker (0–10)</label><input type="number" min="0" max="10" id="bC" value="' + (rec.checker != null ? rec.checker : '') + '"><label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="bM"' + (rec.demo ? ' checked' : '') + ' style="width:auto"> الـ deliverables اشتغلت قدام الـ checker (demo)</label>' +
      '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn gold" id="bGo">Defeat the Boss</button><button class="btn ghost" id="bX">انسحاب</button></div></div></div>', 'boss');
    o.querySelector('#bX').onclick = closeOverlay;
    o.querySelector('#bGo').onclick = () => { const r = +o.querySelector('#bR').value, c = +o.querySelector('#bC').value; if (!(r >= 0 && r <= 10 && c >= 0 && c <= 10) || o.querySelector('#bR').value === '' || o.querySelector('#bC').value === '') { o.querySelector('.win').classList.add('shake'); return; } st.bosses[id] = { date: o.querySelector('#bD').value || R.today, recall: r, checker: c, demo: o.querySelector('#bM').checked }; save(); closeOverlay(); toast(st.bosses[id].demo ? 'BOSS CLEARED' : '[SYSTEM]', st.bosses[id].demo ? '+' + E.XP.boss + ' XP، و+' + E.XP.bossImprove + ' لكل رقم أحسن من آخر Boss.' : 'اتسجّل. الـ Boss بيتحسب لما الـ demo يشتغل.', 'gold', 4000); refresh(); };
  }

  // ---------- Log ----------
  let search = '';
  function rLog() {
    const ds = R.days;
    const max = Math.max(...ds.map(d => d.xp), 100), W = 520, H = 110, bw = W / ds.length;
    let svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 22) + '" width="100%">' + ds.map((d, i) => { const hh = d.xp / max * H; return '<rect x="' + (W - (i + 1) * bw + 1) + '" y="' + (H - hh) + '" width="' + Math.max(1, bw - 2) + '" height="' + hh + '" fill="' + (d.core ? '#5cf2b0' : d.status === 'session' ? '#4fd2ff' : '#2a6bb0') + '"><title>' + d.date + ': ' + d.xp + ' XP</title></rect>' + (d.empty ? '<rect x="' + (W - (i + 1) * bw + 1) + '" y="' + (H - 3) + '" width="' + Math.max(1, bw - 2) + '" height="3" fill="#ff4d6d"/>' : ''); }).join('') + '</svg>';
    let h = '<div class="win"><div class="wt"><span>XP PER DAY</span></div>' + svg + '<div class="muted">أخضر = يوم core (فيه Rebuild)، أزرق = جلسة من غير Rebuild، أحمر تحت = يوم فاضي. ' + R.total + ' XP من ' + fmtD(R.start) + '.</div></div>';
    h += '<div class="win"><div class="wt"><span>HISTORY</span></div><input type="text" dir="auto" id="lSearch" placeholder="دوّر (JSON، Postman، 404…)" value="' + esc0(search) + '"><div id="lList"></div></div>';
    $('v-log').innerHTML = h;
    const draw = () => {
      const q = search.trim().toLowerCase();
      const statusLbl = { session: 'جلسة', minimum: 'حد أدنى', rest: 'راحة', moved: 'اتأجل/اتدمج', missed: 'فات' };
      const rows = ds.slice().reverse().filter(d => {
        if (!q) return d.status || d.empty || d.isToday;
        const hay = [d.date, d.plan && d.plan.title, d.mark && d.mark.note].concat(d.sessions.map(s => [s.topic, s.did, s.gaps, s.problems, s.hook, s.next, (s.flags || []).join(' ')].join(' '))).join(' ').toLowerCase();
        return hay.includes(q);
      });
      $('lList').innerHTML = rows.length ? rows.map(d => '<div class="day"><div class="h"><b>' + fmtD(d.date) + (d.isToday ? ' · النهارده' : '') + '</b><span class="xp">+' + d.xp + ' XP</span></div><div class="row">' + (d.status ? '<span class="chip ' + (d.core ? 'ok' : '') + '">' + statusLbl[d.status] + '</span>' : d.empty ? '<span class="chip red">مش متسجّل</span>' : '') + E.STEPS.filter(S => d.steps[S.id]).map(S => '<span class="chip ok">' + esc(S.short) + '</span>').join('') + (R.penalties.some(p => d.date >= p.from && d.date <= p.to) ? '<span class="chip red">Penalty</span>' : '') + '</div>' +
        (d.plan ? '<div class="note">المخطط: ' + esc(d.plan.title) + '</div>' : '') + d.sessions.map(s => '<div class="note sess" data-sid="' + esc0(s.id) + '">▸ ' + esc(s.topic || '') + ' · ' + (s.minutes != null ? hm(s.minutes) : s.hours != null ? s.hours + ' س' : '⚠ الوقت مش متسجّل') + (s.did ? '<br>' + esc(s.did) : '') + (s.problems ? '<br>⚠ ' + esc(s.problems) : '') + ((s.flags || []).length ? '<br><span style="color:#ffc2cc">⚑ ' + esc(s.flags.join(' · ')) + '</span>' : '') + '</div>').join('') + (d.mark && d.mark.note ? '<div class="note">' + esc(d.mark.note) + '</div>' : '') + '</div>').join('') : '<div class="muted">مفيش نتايج.</div>';
      document.querySelectorAll('#lList [data-sid]').forEach(b => b.onclick = () => editSession(b.dataset.sid));
    };
    $('lSearch').oninput = e => { search = e.target.value; draw(); };
    draw();
  }

  // ---------- Codex ----------
  function rCodex() {
    const X = E.XP;
    const rows = E.STEPS.map(S => [S.label + ' (مبدأ ' + S.p + ')', S.xp]).concat([[E.RECALL.label, X.recall], ['المهمة اليومية كاملة (سؤال + تطبيق + Rebuild + Log)', X.dayClear], ['كل ساعة تطبيق (لحد المخطط + 1 س)', X.perHour], ['Quiz (+' + X.quizPass + ' لو 70%+)', X.quiz], ['يوم الحد الأدنى: 20د Close & Rebuild', X.minimum], ['فرجة بس من غير تطبيق', 0]]);
    let h = '<div class="win"><div class="wt"><span>CODEX</span></div><p class="muted" style="margin-top:0">الـ XP بيكافئ مبادئ التعلم، مش الفرجة. يوم مفيش فيه حاجة متسجّلة مايجيبش حاجة.</p><h3>كل يوم</h3><table><tr><th>المهمة</th><th>XP</th></tr>' + rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td>+' + r[1] + '</td></tr>').join('') + '</table>' +
      '<h3>كل أسبوع (السبت)</h3><table><tr><th>البند</th><th>XP</th></tr>' + E.WEEKLY.map(W => '<tr><td>' + esc(W.label) + '</td><td>+' + W.xp + '</td></tr>').join('') + '<tr><td>Weekly Quest: تقييم الأسبوع 70+</td><td>+' + X.weekly + '</td></tr><tr><td>Boss (+' + X.bossImprove + ' لكل رقم أحسن من اللي قبله)</td><td>+' + X.boss + '</td></tr><tr><td>Unlock (milestone)</td><td>+' + X.unlock + '</td></tr><tr><td>Penalty Quest خلص</td><td>+' + X.penaltyClear + '</td></tr></table></div>';
    h += '<div class="win"><div class="wt"><span>WEEKLY SCORE</span></div><table><tr><th>البند</th><th>من</th></tr><tr><td>الساعات ÷ 12.5</td><td>20</td></tr><tr><td>الجلسات ÷ 7 (يوم حد أدنى = نص)</td><td>15</td></tr><tr><td>Close & Rebuild ÷ 5</td><td>15</td></tr>' + E.WEEKLY.map(W => '<tr><td>' + esc(W.label) + '</td><td>' + W.pts + '</td></tr>').join('') + '</table><p class="muted">الدرجة: S 90+ · A 80+ · B 70+ · C 55+ · D 40+ · E أقل. الأسبوع بيتقفل السبت بالليل.</p></div>';
    h += '<div class="win"><div class="wt"><span>LEVELS & RANKS</span></div><p class="muted" style="margin-top:0">Level n → n+1 = 100 + 20 × n XP. الرتب محتاجة Level وحاجات حقيقية:</p><table><tr><th>Rank</th><th>محتاج</th></tr>' + E.RANKS.map(r => '<tr><td><b>' + r.r + '</b></td><td style="color:var(--text)">' + esc(r.label) + '</td></tr>').join('') + '</table></div>';
    h += '<div class="win"><div class="wt"><span>RULES</span></div><ul class="muted" style="padding-right:18px;margin:0"><li>كل جلسة: 5د سؤال وتوقّع، تطبيق (15د محاولة قبل الحل)، آخر 15–20د Close & Rebuild + سطر Log.</li><li>يوم صعب؟ 20 دقيقة Close & Rebuild بس = يوم حد أدنى، بيحافظ على الـ streak.</li><li>راحة: مرة في الأسبوع ماتكسرش حاجة. التانية بتتحسب يوم فاضي.</li><li>يومين مخططين فاضيين ورا بعض بيفتحوا Penalty Quest (Recovery). خلّصه تاخد XP؛ مفيش حاجة بتتخصم. لو كنت ذاكرت ومش متسجّل، سجّل والعقوبة تتقفل.</li><li>Streak = أيام core ورا بعض (جلسة فيها Close & Rebuild أو يوم حد أدنى). الراحة المسموحة والأيام اللي اتأجلت في الخطة ماتكسرهاش.</li><li>مصدر أساسي واحد في الأسبوع؛ أي لينك تاني يروح Later.</li><li>Boss في آخر كل مرحلة (أسابيع 4، 8، 13، 17، 22، 26).</li><li>داتا وهمية بس، ولا حاجة من Petronefertiti.</li></ul>' +
      '<div class="row" style="margin-top:14px"><button class="btn red" id="pvPZ">معاينة الـ Penalty Zone</button><button class="btn ghost" id="exp">Backup (JSON)</button><button class="btn ghost" id="imp">Restore</button></div></div>';
    h += '<div class="win"><div class="wt"><span>DATA</span></div><p class="muted" style="margin-top:0">كل الداتا على الموبايل ده بس (localStorage). مفيش token ولا اتصال بأي حساب. Seed v' + (SEED ? SEED.version : 0) + ' (' + (SEED ? SEED.updated : '') + '): الجلسات اللي البوت سجّلها بتتعلّم "seed"، واللي انت بتسجّله عمره ما بيتكتب فوقه. Restore بيقبل backup كامل أو ملف فيه sessions/days/weeks بس (بيتدمج).</p><div class="muted">' + st.sessions.length + ' جلسة · ' + Object.keys(st.days).length + ' يوم متعلّم.</div></div>';
    const el = $('v-codex'); el.innerHTML = h;
    $('pvPZ').onclick = () => penaltyZone(null);
    $('exp').onclick = () => { const blob = new Blob([JSON.stringify(Object.assign({ app: 'learning-system', exported: new Date().toISOString() }, st), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'learning-system-' + R.today + '.json'; a.click(); };
    $('imp').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json'; i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(t => { try { importData(JSON.parse(t)); toast('[SYSTEM]', 'الداتا رجعت.'); } catch (e) { toast('WARNING', 'الملف ده مش مقروء.', 'red'); } }); }; i.click(); };
  }
  function importData(d) {
    if (d.app === 'learning-system' || d.seen) { delete d.app; delete d.exported; st = Object.assign(st, d); }
    else { // patch: merge sessions by id, days and weeks by key
      const byId = {}; for (const s of st.sessions) byId[s.id] = s; for (const s of (d.sessions || [])) byId[s.id] = Object.assign(byId[s.id] || {}, s);
      st.sessions = Object.values(byId); Object.assign(st.days, d.days || {}); for (const n in (d.weeks || {})) st.weeks[n] = Object.assign(st.weeks[n] || {}, d.weeks[n]);
    }
    save(); refresh();
  }
  window.LearnApp = { importData, state: () => st };

  // ---------- boot ----------
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => show(b.dataset.v));
  $('codexBtn').onclick = () => show('codex');
  $('overlay').addEventListener('click', e => { if (e.target.id === 'overlay' && !busy) closeOverlay(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (st.active && !st.active.pausedAt) wakeOn(); refresh(true); } });
  refresh(params.has('quiet'));
  show(view);
  if (st.active) { startTick(); if (!st.active.pausedAt) wakeOn(); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { /* optional */ });
})();
