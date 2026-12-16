# Learning System: Rules

The same idea as Hunter System and the Calisthenics Tracker, but applied to the AI Automation plan (26 weeks) and the 8 learning principles. XP rewards the principles, not watching.

## Session
- Tap **Start** in the Session tab. The timer runs on the phone's clock, so closing the screen or reloading doesn't lose time. There is Pause and Resume.
- Inside a session there are two principle timers: **15-min attempt** before you open the solution, and **20-min Close & Rebuild**. When a timer finishes, its step is ticked automatically.
- When you tap **Stop**: it calculates the duration (you can edit it), shows today's task from the plan, and you choose:
  1. **What did we do today?**: what you did, the principle steps that happened, the gaps, "what does this remind me of", problems, next step.
  2. **Topic quiz**: 4 multiple-choice questions that are graded automatically (from the week's question bank) + a recall question from memory that you grade yourself.
- Then the session is saved (date, start and end, duration, week, task, answers or quiz result, steps, and XP). If you stopped it by mistake you can edit or delete it (with undo).

## Daily XP
| Task | XP |
|---|---|
| Question + prediction before opening any source (principle 2) | 10 |
| 15 minutes of trying before the solution (principle 1) | 15 |
| Hands-on practice, not watching (principle 1) | 20 |
| Close & Rebuild from memory + the gaps (principle 3) | 25 |
| One line in the Learning Log (principle 6) | 10 |
| "What does this remind me of that I already know?" (principle 8) | 10 |
| Sunday recall: 5 things from last week (from week 2) | 10 |
| Full daily quest (question + hands-on + Rebuild + Log) | 20 |
| Each hour of hands-on work (up to planned + one hour) | 10 |
| Quiz (+15 if 70% or more) | 10 |
| Minimum day: 20 minutes of Close & Rebuild | 20 |
| Just watching | 0 |

Each step counts once per day.

## Weekly (Saturday)
| Item | XP | Evaluation points |
|---|---|---|
| "No phone" test (explain 3 ideas out loud) | 30 | 10 |
| Teach: a 2-minute Loom or 5 lines | 40 | 10 |
| Check: sent to a checker and wrote down their feedback | 30 | 10 |
| The deliverable is finished and working | 60 | 10 |
| Answered the week's question in your own words | 20 | 5 |
| Depth: one primary source and no new course | 10 | 5 |
| **Weekly Quest: week score 70+** | **100** | |

## Weekly evaluation (out of 100)
- Hours ÷ 12.5: **20**
- Sessions ÷ 7 (a minimum day counts half): **15**
- Close & Rebuild ÷ 5: **15**
- The Saturday items above: **50**

Grade: **S** from 90 · **A** from 80 · **B** from 70 · **C** from 55 · **D** from 40 · **E** below that. The week runs Sunday to Saturday and closes Saturday night.
In the Eval tab you pick the week, compare it with the previous week, see data-driven highlights and suggestions, and copy it as text or share it. There are also charts: hours, score, sessions, and Rebuilds per week.

## Levels and ranks
- Going from Level n to n+1 needs 100 + 20 × n XP.
- **E**: the start
- **D**: Level 10 + Phase 1 Boss + 3 deliverables
- **C**: Level 18 + 2 Bosses + 7 deliverables
- **B**: Level 26 + 3 Bosses + 11 deliverables + first paid job
- **A**: Level 33 + 5 Bosses + 18 deliverables + first retainer
- **S**: Level 40 + 6 Bosses + 23 deliverables + $400 in a month

## Bosses and gates
- Each phase (Phase 1–6) is a gate. Weeks 1–4 are the "Wall" Dungeon (principle 8).
- The Boss is in the last week of each phase (weeks 4, 8, 13, 17, 22, 26): Rebuild the most important flow from memory (out of 10), the deliverables running in front of the checker, and the checker's rating (out of 10).
- The Boss counts once the demo works: +150 XP, and +50 for each score better than the previous Boss.
- Unlocks: first proposal, the Fiverr gig, first paid job, first review, first retainer, and $400 in a month. Each is +200 XP and is ticked only when it actually happens.

## Days and penalties
- Each day has a status: session, minimum (20-min Rebuild), rest, moved/merged, or missed. A day that isn't logged is not assumed to be done.
- One rest day per week breaks nothing; a second one counts as an empty day.
- **Penalty**: two or more planned days in a row left empty open a Recovery Quest:
  - 20-min Rebuild
  - 5 things from memory
  - The gaps in the Log
  - An if-then plan for tomorrow

  Finishing it gives +50 XP, and nothing is deducted. If you studied but didn't log it, log it and the penalty closes by itself.

## Streaks and stats
- **Streak**: core days in a row. A day is core if it has a session with a Close & Rebuild, or if it was a minimum day. Allowed rest days and moved days don't break it.
- There is also a streak of logged days, and a streak of weeks scored 70+.
- **Stats**: 8, one per principle:
  - GRT: trying and hands-on practice
  - CUR: the question
  - MEM: the Rebuild
  - FBK: the checker
  - TCH: Teach
  - DIS: consistency
  - FOC: depth
  - LNK: hooks

## Data
Everything is stored on the phone (localStorage), with no token and no connection to any account. Backup and Restore use a JSON file from the Codex (❖ button). Dummy data only, nothing from Petronefertiti.
