/* Omar's Learning Journey engine: pure functions. Turns the 26-week plan + Omar's session log into points, levels, stats, ranks, weekly evaluations. Works in the browser and in node. */
(function (root) {
  'use strict';
  const XP = {
    question: 10, struggle: 15, hands: 20, rebuild: 25, log: 10, hook: 10, recall: 10, dayClear: 20, perHour: 10,
    minimum: 20, quiz: 10, quizPass: 15,
    nophone: 30, teach: 40, check: 30, deliverable: 60, wq: 20, depth: 10, weekly: 100,
    penaltyClear: 50, boss: 150, bossImprove: 50, unlock: 200,
  };
  // The principle steps of one session (stat = the principle it trains)
  const STEPS = [
    { id: 'question', label: 'Question + prediction before opening any source', short: 'Question & prediction', xp: XP.question, stat: 'CUR', p: 2 },
    { id: 'struggle', label: '15 minutes of trying before opening the solution', short: '15-min attempt', xp: XP.struggle, stat: 'GRT', p: 1 },
    { id: 'hands', label: 'Hands-on practice (not just watching)', short: 'Hands-on', xp: XP.hands, stat: 'GRT', p: 1 },
    { id: 'rebuild', label: 'Close & Rebuild from memory + wrote down the gaps', short: 'Close & Rebuild', xp: XP.rebuild, stat: 'MEM', p: 3 },
    { id: 'log', label: 'One line in the Learning Log', short: 'Log line', xp: XP.log, stat: 'DIS', p: 6 },
    { id: 'hook', label: '"What does this remind me of that I already know?" (hook)', short: 'Hook', xp: XP.hook, stat: 'LNK', p: 8 },
  ];
  const RECALL = { id: 'recall', label: 'Delayed recall: 5 things from last week (first 10 min on Sunday)', short: 'Sunday recall', xp: XP.recall, stat: 'MEM', p: 3 };
  const WEEKLY = [
    { id: 'nophone', label: '"No phone" test: I explained 3 ideas from the week out loud', xp: XP.nophone, pts: 10, stat: 'MEM', p: 3 },
    { id: 'teach', label: 'Teach: a 2-minute Loom or 5 lines', xp: XP.teach, pts: 10, stat: 'TCH', p: 5 },
    { id: 'check', label: 'Check: sent it to a checker and wrote down their feedback', xp: XP.check, pts: 10, stat: 'FBK', p: 4 },
    { id: 'deliverable', label: 'This week\'s deliverable is finished and working', xp: XP.deliverable, pts: 10, stat: 'GRT', p: 1 },
    { id: 'question', label: 'Answered the week\'s question in my own words', xp: XP.wq, pts: 5, stat: 'CUR', p: 2 },
    { id: 'depth', label: 'Depth: one primary source, and no new course before the deliverable', xp: XP.depth, pts: 5, stat: 'FOC', p: 7 },
  ];
  const STATS = {
    GRT: ['Grit', 'Trying and hands-on practice (principle 1)'], CUR: ['Curiosity', 'Question and prediction (principle 2)'], MEM: ['Memory', 'Close & Rebuild and recall (principle 3)'],
    FBK: ['Feedback', 'The checker (principle 4)'], TCH: ['Teaching', 'Teach (principle 5)'], DIS: ['Discipline', 'Schedule, log and streak (principle 6)'],
    FOC: ['Focus', 'Depth before volume (principle 7)'], LNK: ['Links', 'The "what does this remind me of" hooks (principle 8)'],
  };
  const UNLOCKS = [
    { id: 'proposal', label: 'First proposal sent (week 10)', stat: 'FBK' },
    { id: 'gig', label: 'Fiverr automation gig live', stat: 'TCH' },
    { id: 'paid', label: 'First paid job', stat: 'GRT' },
    { id: 'review', label: 'First 5-star review', stat: 'FBK' },
    { id: 'retainer', label: 'First retainer / Care plan', stat: 'DIS' },
    { id: 'm400', label: '$400 in a single month', stat: 'FOC' },
  ];
  const RANKS = [
    { r: 'E', n: 1, name: 'Trainee', lv: 1, bosses: 0, deliv: 0, unlocks: [], label: 'The start' },
    { r: 'D', n: 2, name: 'Junior Automation Builder', lv: 10, bosses: 1, deliv: 3, unlocks: [], label: 'Level 10 + Phase 1 review + 3 deliverables' },
    { r: 'C', n: 3, name: 'Automation Developer', lv: 18, bosses: 2, deliv: 7, unlocks: [], label: 'Level 18 + 2 phase reviews + 7 deliverables' },
    { r: 'B', n: 4, name: 'Freelance Automation Specialist', lv: 26, bosses: 3, deliv: 11, unlocks: ['paid'], label: 'Level 26 + 3 phase reviews + 11 deliverables + first paid job' },
    { r: 'A', n: 5, name: 'Senior Automation Consultant', lv: 33, bosses: 5, deliv: 18, unlocks: ['paid', 'retainer'], label: 'Level 33 + 5 phase reviews + 18 deliverables + first retainer' },
    { r: 'S', n: 6, name: 'AI Automation Expert', lv: 40, bosses: 6, deliv: 23, unlocks: ['paid', 'retainer', 'm400'], label: 'Level 40 + 6 phase reviews + 23 deliverables + $400 in a month' },
  ];
  const GRADES = [[90, 'S'], [80, 'A'], [70, 'B'], [55, 'C'], [40, 'D'], [0, 'E']];
  const PENALTY_TASKS = ['20 minutes of Close & Rebuild on the last thing you learned (from memory)', 'Write 5 things you remember from the week, then compare with the source', 'Write the gaps in the Learning Log', 'Write an if-then plan for tomorrow: when ___ I will sit at ___ and start with the question'];

  const pad = n => String(n).padStart(2, '0');
  const toD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const fromD = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  const addDays = (s, n) => { const d = toD(s); d.setUTCDate(d.getUTCDate() + n); return fromD(d); };
  const dow = s => toD(s).getUTCDay();
  const weekStart = s => addDays(s, -dow(s));
  function todayLocal() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function need(level) { return 100 + 20 * level; }
  function levelFromXp(xp) { let lv = 1, rest = xp; while (rest >= need(lv)) { rest -= need(lv); lv++; } return { level: lv, into: rest, need: need(lv) }; }
  const gradeOf = s => GRADES.find(g => s >= g[0])[1];
  const r1 = x => Math.round(x * 10) / 10;
  const iso = x => '\u2066' + x + '\u2069'; // keep 'a / b' left-to-right inside Arabic text

  function planIndex(plan) { const byDate = {}; for (const w of plan.weeks) for (const d of w.days) byDate[d.date] = { week: w, day: d }; return byDate; }
  function weekOf(plan, date) { if (date < plan.start) return plan.weeks[0] || null; const n = Math.floor((toD(date) - toD(plan.start)) / 864e5 / 7) + 1; return plan.weeks[n - 1] || null; }

  /* st: { sessions:[{id,date,start,end,minutes,hours,planDate,covers,topic,mode,did,problems,next,steps:{},quiz,flags:[],src}],
           days:{date:{status:'rest'|'minimum'|'moved'|'missed', note}}, weeks:{n:{nophone,teach,check,deliverable,question,depth,answer,checker,feedback,gaps}},
           bosses:{phaseN:{date,recall,checker,demo}}, unlocks:{id:date}, penalties:{id:true}, accepted, title } */
  function compute(plan, st, today) {
    today = today || todayLocal(); st = st || {};
    const P = planIndex(plan);
    const end = plan.weeks[plan.weeks.length - 1].days[6].date;
    const last = today < end ? today : end;
    const sessions = (st.sessions || []).slice().sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
    const sByDate = {}; for (const s of sessions) (sByDate[s.date] || (sByDate[s.date] = [])).push(s);
    const marks = st.days || {};
    let total = 0;
    const counts = { GRT: 0, CUR: 0, MEM: 0, FBK: 0, TCH: 0, DIS: 0, FOC: 0, LNK: 0 };
    const tally = { sessions: 0, rebuilds: 0, questions: 0, struggles: 0, hooks: 0, quizzes: 0, quizPassed: 0, minimum: 0, teach: 0, checks: 0, deliverables: 0, gradeA: 0, gradeS: 0, hours: 0 };
    const days = [];
    const restInWeek = {};
    // Kickoff days: days before the plan start on which a session was logged, plus today itself when today is
    // before the start (e.g. a warm-up session the day before Week 1). They earn points but are not planned days,
    // never count as empty/missed, and don't belong to any plan week.
    const kick = new Set(sessions.filter(s => s.date < plan.start).map(s => s.date));
    if (today < plan.start) kick.add(today);
    const kickDays = [...kick].sort();
    for (const d of kickDays.concat([])) {
      const ss = sByDate[d] || []; const isToday = d === today;
      if (!ss.length) { days.push({ date: d, plan: null, week: null, status: null, sessions: [], steps: {}, hours: 0, unknownHours: false, quests: [], xp: 0, core: false, minimumDay: false, empty: false, isToday, mark: {}, kickoff: true }); continue; }
      const steps = {}; let hours = 0, minutes = 0, unknownHours = false, dayXp = 0;
      for (const s of ss) { for (const k in (s.steps || {})) if (s.steps[k]) steps[k] = true; if (s.hours == null && s.minutes == null) unknownHours = true; else { const h = s.minutes != null ? s.minutes / 60 : s.hours; hours += h; minutes += h * 60; } }
      const add = (xp, done, stat) => { if (done) { dayXp += xp; total += xp; if (stat) counts[stat]++; } };
      tally.sessions += ss.length;
      for (const S of STEPS) add(S.xp, steps[S.id], S.stat);
      const hx = Math.round(XP.perHour * Math.min(hours, 2.5));
      add(hx, hx > 0, null);
      for (const s of ss) {
        let x = 0; for (const S of STEPS) if (s.steps && s.steps[S.id]) x += S.xp;
        const h = s.minutes != null ? s.minutes / 60 : s.hours; if (h) x += Math.round(XP.perHour * h);
        if (s.quiz && s.quiz.total) { const pass = s.quiz.correct / s.quiz.total >= 0.7; x += XP.quiz + (pass ? XP.quizPass : 0); add(XP.quiz + (pass ? XP.quizPass : 0), true, 'MEM'); tally.quizzes++; if (pass) tally.quizPassed++; }
        s._xp = x;
      }
      const clear = steps.question && steps.hands && steps.rebuild && steps.log;
      add(XP.dayClear, clear, 'DIS');
      if (steps.rebuild) tally.rebuilds++;
      if (steps.question) tally.questions++; if (steps.struggle) tally.struggles++; if (steps.hook) tally.hooks++;
      tally.hours += hours;
      days.push({ date: d, plan: null, week: null, status: 'session', sessions: ss, steps, hours, unknownHours, quests: [], xp: dayXp, core: !!steps.rebuild, minimumDay: false, empty: false, isToday, mark: {}, kickoff: true });
    }
    for (let d = plan.start; d <= last; d = addDays(d, 1)) {
      const pl = P[d]; const ss = sByDate[d] || []; const mk = marks[d] || {};
      const isToday = d === today;
      const q = []; let dayXp = 0;
      const add = (id, label, xp, done, stat, src) => { q.push({ id, label, xp, done: !!done, src: src || 'session' }); if (done) { dayXp += xp; total += xp; if (stat) counts[stat]++; } };
      let status = ss.length ? 'session' : mk.status || (pl && /^↪/.test(pl.day.title) ? 'moved' : null);
      const steps = {}; let hours = 0, unknownHours = false, minutes = 0;
      for (const s of ss) { for (const k in (s.steps || {})) if (s.steps[k]) steps[k] = true; if (s.hours == null && s.minutes == null) unknownHours = true; else { const h = s.minutes != null ? s.minutes / 60 : s.hours; hours += h; minutes += h * 60; } }
      // per-session XP attribution (a step pays once per day, to the first session that did it)
      const paid = {};
      for (const s of ss) {
        let x = 0;
        for (const S of STEPS.concat([RECALL])) if (s.steps && s.steps[S.id] && !paid[S.id] && (S.id !== 'recall' || (dow(d) === 0 && pl && pl.week.n >= 2))) { paid[S.id] = 1; x += S.xp; }
        const h = s.minutes != null ? s.minutes / 60 : s.hours;
        if (h) x += Math.round(XP.perHour * h);
        if (s.quiz && s.quiz.total) { x += XP.quiz; if (s.quiz.correct / s.quiz.total >= 0.7) x += XP.quizPass; }
        s._xp = x;
      }
      let core = false, minimumDay = false;
      if (status === 'session') {
        tally.sessions += ss.reduce((a, s) => a + Math.max(1, (s.covers || []).length), 0);
        for (const S of STEPS) add(S.id, S.label, S.xp, steps[S.id], S.stat);
        if (dow(d) === 0 && pl && pl.week.n >= 2) add('recall', RECALL.label, RECALL.xp, steps.recall, RECALL.stat);
        const cap = (pl ? pl.day.hours : 1.5) + 1;
        const hx = Math.round(XP.perHour * Math.min(hours, cap));
        add('hours', 'Hands-on time: ' + (unknownHours && !hours ? 'not recorded' : r1(hours) + ' h' + (unknownHours ? ' + a session with unknown time' : '')), hx, hx > 0, null);
        for (const s of ss) if (s.quiz && s.quiz.total) { const pass = s.quiz.correct / s.quiz.total >= 0.7; add('quiz', 'Quiz: ' + s.quiz.correct + '/' + s.quiz.total, XP.quiz + (pass ? XP.quizPass : 0), true, 'MEM'); tally.quizzes++; if (pass) tally.quizPassed++; }
        const clear = steps.question && steps.hands && steps.rebuild && steps.log;
        add('clear', 'Full day (question + hands-on + Rebuild + Log)', XP.dayClear, clear, 'DIS');
        if (steps.rebuild) tally.rebuilds++;
        if (steps.question) tally.questions++; if (steps.struggle) tally.struggles++; if (steps.hook) tally.hooks++;
        minimumDay = !!steps.rebuild && minutes > 0 && minutes < 45 && !unknownHours;
        core = !!steps.rebuild;
        tally.hours += hours;
      } else if (status === 'minimum') {
        add('minimum', 'Minimum day: 20 minutes of Close & Rebuild', XP.minimum, true, 'MEM', 'mark');
        minimumDay = true; core = true; tally.rebuilds++; hours = mk.minutes ? mk.minutes / 60 : 1 / 3; tally.hours += hours;
      }
      if (minimumDay) tally.minimum++;
      let empty = false;
      if (status === 'rest') { const ws = weekStart(d); restInWeek[ws] = (restInWeek[ws] || 0) + 1; if (restInWeek[ws] > 1) empty = true; }
      if (!status || status === 'missed') empty = !isToday;
      days.push({ date: d, plan: pl ? pl.day : null, week: pl ? pl.week.n : null, status, sessions: ss, steps, hours, unknownHours, quests: q, xp: dayXp, core, minimumDay, empty, isToday, mark: mk });
    }
    // Penalties: two or more empty planned days in a row (unlogged, missed, or a 2nd rest in the same week)
    const penalties = [];
    for (let i = 0; i < days.length; i++) {
      if (!days[i].empty) continue; let j = i; while (j + 1 < days.length && days[j + 1].empty) j++;
      if (j > i) penalties.push({ id: 'P-' + days[i].date, from: days[i].date, to: days[j].date, n: j - i + 1 });
      i = j;
    }
    const pz = st.penalties || {};
    for (const p of penalties) if (pz[p.id]) { total += XP.penaltyClear; counts.DIS++; const dd = days.find(x => x.date === p.to); if (dd) dd.xp += XP.penaltyClear; }
    // Weekly evaluations
    const evals = [];
    for (const w of plan.weeks) {
      if (w.start > today) break;
      evals.push(weekEval(plan, w, days, st, today));
    }
    for (const ev of evals) {
      const wd = (st.weeks || {})[ev.n] || {};
      for (const W of WEEKLY) if (wd[W.id]) { total += W.xp; counts[W.stat]++; }
      if (wd.teach) tally.teach++; if (wd.check) tally.checks++; if (wd.deliverable) tally.deliverables++;
      if (ev.closed && ev.score >= 70) { total += XP.weekly; ev.weeklyXp = XP.weekly; }
      if (ev.closed && ev.score >= 80) tally.gradeA++; if (ev.closed && ev.score >= 90) tally.gradeS++;
    }
    // Bosses (one per phase, at the phase's last week)
    const bossList = plan.phases.map(ph => ({ id: 'boss' + ph.n, phase: ph, week: ph.to, date: plan.weeks[ph.to - 1].days[6].date, open: plan.weeks[ph.to - 1].start }));
    const bosses = []; let prev = null;
    for (const b of bossList) {
      const rec = (st.bosses || {})[b.id]; if (!rec || !rec.demo) continue;
      let x = XP.boss; const improved = [];
      if (prev) for (const k of ['recall', 'checker']) if (+rec[k] > +prev[k]) { x += XP.bossImprove; improved.push(k); }
      total += x; counts.MEM++; counts.FBK++; bosses.push(Object.assign({ id: b.id, xp: x, improved }, rec)); prev = rec;
    }
    const unlocks = st.unlocks || {}; const unlockCount = UNLOCKS.filter(u => unlocks[u.id]).length;
    total += unlockCount * XP.unlock; for (const u of UNLOCKS) if (unlocks[u.id]) counts[u.stat] += 2;
    const lv = levelFromXp(total);
    let rank = RANKS[0], next = RANKS[1];
    for (let i = 1; i < RANKS.length; i++) {
      const R = RANKS[i];
      const ok = lv.level >= R.lv && bosses.length >= R.bosses && tally.deliverables >= R.deliv && R.unlocks.every(u => unlocks[u]);
      if (ok) { rank = R; next = RANKS[i + 1] || null; } else { next = R; break; }
    }
    // Streaks: core days (session with Close & Rebuild, or a minimum day). Rest (1/week) and moved days don't break it; today counts only once done.
    const neutral = x => (x.status === 'rest' && !x.empty) || x.status === 'moved' || (x.isToday && !x.core);
    let run = 0, best = 0; for (const x of days) { if (x.core) { run++; best = Math.max(best, run); } else if (!neutral(x)) run = 0; }
    let streak = 0; for (let i = days.length - 1; i >= 0; i--) { if (days[i].core) streak++; else if (neutral(days[i])) continue; else break; }
    let logStreak = 0; for (let i = days.length - 1; i >= 0; i--) { const x = days[i]; if (x.status && x.status !== 'missed' && !x.empty) logStreak++; else if (x.isToday) continue; else break; }
    let weekStreak = 0; for (let i = evals.length - 1; i >= 0; i--) { const e = evals[i]; if (e.score >= 70) weekStreak++; else if (!e.closed) continue; else break; }
    const stats = {}; for (const k in counts) stats[k] = 10 + Math.floor(counts[k] / 2);
    const T = []; const t = (id, name, desc, got) => T.push({ id, name, desc, got: !!got });
    t('player', 'First Step', 'Started the journey.', st.accepted);
    t('rebuild1', 'Rebuilder', 'First Close & Rebuild from memory.', tally.rebuilds >= 1);
    t('rebuild10', 'Memory Architect', '10 sessions with a Close & Rebuild.', tally.rebuilds >= 10);
    t('curious', "Things I Don't Know", '10 sessions started with a question and a prediction (like Feynman\'s notebook).', tally.questions >= 10);
    t('struggle', 'Productive Struggle', 'Tried for 15 minutes before opening the solution 10 times.', tally.struggles >= 10);
    t('hook', 'Hook Builder', '10 "what does this remind me of?" hooks.', tally.hooks >= 10);
    t('quiz', 'Quiz Sharp', '5 quizzes passed with 70% or more.', tally.quizPassed >= 5);
    t('never', 'Never Empty', 'A hard day where you did the minimum instead of leaving it empty.', tally.minimum >= 1);
    t('teacher', 'Teacher', 'First Teach (Loom or 5 lines).', tally.teach >= 1);
    t('feynman', "Feynman's Apprentice", '4 weeks with a Teach.', tally.teach >= 4);
    t('checked', 'Under Review', 'First time you sent work to a checker.', tally.checks >= 1);
    t('weekA', 'A-Grade Week', 'A week scored 80+.', tally.gradeA >= 1);
    t('weekS', 'S-Grade Week', 'A week scored 90+.', tally.gradeS >= 1);
    t('streak7', 'Unbroken', '7 core days in a row.', best >= 7);
    t('weeks4', 'Momentum', '4 weeks in a row scored 70+.', weekStreak >= 4);
    t('wall', 'Through the Wall', 'Passed the Phase 1 review (the hardest first stretch, weeks 1–4).', bosses.some(b => b.id === 'boss1'));
    t('paid', 'First Dollar', 'First paid job.', unlocks.paid);
    const curEval = evals[evals.length - 1] || null;
    return { today, start: plan.start, days, total, lv, rank, next, stats, counts, tally, evals, curEval, penalties, openPenalties: penalties.filter(p => !pz[p.id]), bosses, bossList, unlocks, unlockCount, titles: T, streak, bestStreak: best, logStreak, weekStreak, todayPlan: P[today] || null, curWeek: weekOf(plan, today) };
  }

  function weekEval(plan, w, days, st, today) {
    const wd = (st.weeks || {})[w.n] || {};
    const wkDays = days.filter(x => x.date >= w.start && x.date <= w.days[6].date);
    const hours = wkDays.reduce((a, x) => a + (x.hours || 0), 0);
    const unknown = wkDays.filter(x => x.unknownHours).length;
    const sessions = wkDays.reduce((a, x) => a + (x.status === 'session' ? Math.max(1, x.sessions.reduce((b, s) => b + Math.max(1, (s.covers || []).length), 0)) * (x.minimumDay ? 0.5 : 1) : x.status === 'minimum' ? 0.5 : 0), 0);
    const rebuilds = wkDays.filter(x => x.steps.rebuild || x.status === 'minimum').length;
    const empty = wkDays.filter(x => x.empty).length;
    const parts = [
      { id: 'hours', label: 'Hours vs plan', max: 20, val: 20 * Math.min(1, hours / plan.hoursPerWeek), info: iso(r1(hours) + ' / ' + plan.hoursPerWeek) + ' h' + (unknown ? ' (' + unknown + (unknown === 1 ? ' session with unknown time)' : ' sessions with unknown time)') : '') },
      { id: 'sessions', label: 'Sessions vs plan', max: 15, val: 15 * Math.min(1, sessions / 7), info: iso(r1(sessions) + ' / 7') },
      { id: 'rebuilds', label: 'Close & Rebuild', max: 15, val: 15 * Math.min(1, rebuilds / 5), info: iso(rebuilds + ' / 5') },
    ].concat(WEEKLY.map(W => ({ id: W.id, label: W.label, max: W.pts, val: wd[W.id] ? W.pts : 0, info: wd[W.id] ? '✓' : '—' })));
    const score = Math.round(parts.reduce((a, p) => a + p.val, 0));
    const closed = today > w.days[6].date;
    const end = w.days[6].date; const elapsed = Math.min(7, Math.floor((toD(today < end ? today : end) - toD(w.start)) / 864e5) + 1);
    return { n: w.n, week: w, start: w.start, end, closed, elapsed, hours: r1(hours), unknown, sessions: r1(sessions), rebuilds, empty, parts, score, grade: gradeOf(score), data: wd, weeklyXp: 0 };
  }

  // Highlights and suggestions for a weekly report (data-driven, like the tracker's weekly report)
  function weekNotes(ev, prev) {
    const H = [], S = [];
    if (prev) { const dh = r1(ev.hours - prev.hours); if (dh > 0) H.push(dh + ' h more than last week.'); if (ev.score > prev.score) H.push('The score went up from ' + prev.score + ' to ' + ev.score + '.'); }
    if (ev.rebuilds >= 5) H.push('Close & Rebuild in ' + ev.rebuilds + ' sessions: the most important principle in the plan.');
    if (ev.data.teach) H.push('You taught what you learned (Teach).'); if (ev.data.check) H.push('A checker reviewed your work.');
    if (ev.data.deliverable) H.push('The deliverable is done.');
    if (ev.unknown) S.push(ev.unknown + (ev.unknown === 1 ? ' session has' : ' sessions have') + ' no recorded time; record the time so the score is accurate (or use the Sessions timer).');
    if (ev.hours < 12.5 * ev.elapsed / 7 * 0.8) S.push('Hours are behind the plan so far; set an if-then plan: when ___ I will sit at ___.');
    if (ev.rebuilds < Math.min(5, ev.elapsed)) S.push('Do more Close & Rebuild: the last 15–20 minutes of every session, even a short one.');
    if (ev.empty >= 2) S.push(ev.empty + ' completely empty days; on a hard day, do just 20 minutes of Rebuild (a minimum day).');
    if (!ev.data.nophone) S.push('Do the "no phone" test on Saturday (20 minutes).');
    if (!ev.data.teach) S.push('Teach: a 2-minute Loom or 5 lines, and send it to the checker.');
    if (!ev.data.question) S.push('Answer the week\'s question in your own words: ' + ev.week.question);
    return { highlights: H, suggestions: S };
  }

  function weekText(ev, prev) {
    const n = weekNotes(ev, prev);
    const L = ['📊 Week ' + ev.n + ' evaluation (' + iso(ev.week.range) + ')' + (ev.closed ? '' : ' — still open'), ev.week.title, 'Score: ' + ev.score + '/100 (' + ev.grade + ')' + (prev ? ' · last week ' + prev.score + ' (' + prev.grade + ')' : ''), ''];
    for (const p of ev.parts) L.push('• ' + p.label + ': ' + Math.round(p.val) + '/' + p.max + ' (' + p.info + ')');
    if (ev.data.answer) L.push('', '❓ ' + ev.week.question, '↳ ' + ev.data.answer);
    if (n.highlights.length) L.push('', '🏆 ' + n.highlights.join(' '));
    if (n.suggestions.length) L.push('', '🎯 ' + n.suggestions.join(' '));
    return L.join('\n');
  }

  root.LearnEngine = { compute, weekEval, weekNotes, weekText, levelFromXp, need, XP, STEPS, RECALL, WEEKLY, STATS, UNLOCKS, RANKS, GRADES, PENALTY_TASKS, todayLocal, addDays, dow, weekStart, gradeOf, planIndex, weekOf };
})(typeof window !== 'undefined' ? window : globalThis);
