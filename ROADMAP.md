# Roadmap

## Update 2026-12-08
7 new generated templates (#126–132: dice-game EV, empty boxes, choosing a group, mean/median/SD, code tracing, Nim, growth with churn), tracks, spaced-repetition review, progress by topic with a weekly pace chart, JSON export/import. 132 problems, 14 generated. Every new template is checked by an independent method (simulation, enumeration, game-tree search, running the code).

## v1 shipped (2026-11-22)
New codebase in this folder. 7 generated templates (probability tables ×2, Bayes ×2, Monty Hall ×3) + 112 fixed bank problems, LeetCode-style list with search + difficulty/topic/status filters, per-variant permalinks (`#/p/3/<seed>`), commit-before-reveal, attempt log (localStorage). `node test.cjs` re-derives every answer by recount or Monte Carlo.
The old 112-question bank is ported as fixed problems #8–119 (`build/` scripts still verify it, now emitting `bank.js`). The old app is tagged `v0-drill-trainer`.
Not in v1: the old technique/method libraries and Puppeteer e2e suite (in the tag), spaced repetition, exam mode, live commit → mutation → commit mode, tracks.

**Goal:** be the place people go to get measurably better at reasoning under time pressure, the way LeetCode is for coding patterns.

**Principles that don't change:** every computable answer verified in code · no account needed · nothing about your answers leaves the browser · a single static site until a feature truly needs a server.

---

## Phase 0: Rename and reposition *(now, ~1 day)*
- [x] Rename the repo and update the GitHub Pages URL in the README *(CV and LinkedIn: check)*
- [x] New README framing: LeetCode for reasoning
- [x] Rename the in-app title. Remove any company-specific wording
- [ ] Generic exam presets ("60-min mixed reasoning", "probability sprint"). No presets named after an employer
- [ ] Repo description + topics: `reasoning`, `logic-puzzles`, `spaced-repetition`, `interview-prep`

**Done when:** a stranger landing on the repo understands in 10 seconds what it is and why it's different.

## Phase 1: Structure like LeetCode *(~1–2 weeks)*
- [~] **Difficulty tiers** (Easy / Medium / Hard) on every problem, set from target time and a measured solve rate *(v1: set by hand)*
- [x] **Problem list view** *(v1: topic, difficulty, status; no technique filter yet)*: filter by category, difficulty, technique and status (new / learning / mastered)
- [x] **Tracks** (2026-12-08: seven, every problem in exactly one): curated sequences, e.g. "Probability fundamentals", "Logic puzzles 0→1", "Algorithms by hand", "Estimation"
- [x] **Problem permalinks** (v1: `#/p/<num>/<seed>`) so single problems can be shared
- [x] **Daily problem** (2026-11-28): same problem for everyone each UTC day, countdown to the next, streaks, and counts-only totals after you answer. New problems release Mon/Wed/Fri (`build/bank_part3.py`, approved drafts only); other days cycle through the launch set

**Done when:** you can pick "Medium probability problems I haven't mastered" in two clicks.

## Phase 2: Grow the bank *(~3–6 weeks, ongoing)*
Target **300+ problems**, every computable answer verified.

New categories:
| Category | Examples |
|---|---|
| Combinatorics | counting, inclusion–exclusion, stars and bars |
| Sequences and patterns | number series, recurrence spotting |
| Game theory and strategy | Nim, backward induction, optimal stopping |
| Expected value | linearity of expectation, martingale-style puzzles |
| Data interpretation | read a table or chart under time pressure |
| Critical reasoning | assumption spotting, strengthen/weaken arguments |
| Spatial and visual | grids, rotations, paths |

### Priority families
Build these first: they are the formats timed reasoning tests and interviews most often use. Every problem is original; families, not copies.
| # | Family | Template idea | Mode |
|---|---|---|---|
| 1 | Conditional probability from tables | random two-way table, computed answer | generator |
| 2 | Bayes + binomial | a binomial run feeding a Bayes update | generator |
| 3 | Classic puzzles + mutations | change one condition and re-ask | live mode: commit → mutation → commit |
| 4 | EV / mean / variance / distributions | quick-fire stats | generator, timed |
| 5 | Pseudocode + bitwise reading | "what does this output?", XOR/AND tricks | generator (code from templates, executed for the answer) |
| 6 | Combinatorics / number-theory games | small games with a winning strategy | hand-written + verifier |
| 7 | Data and money arithmetic from a table | multi-step growth, churn, rates | generator |
| 8 | A/B-testing cases | interpret a result: peeking, sample-ratio mismatch, novelty | case mode: written answer + rubric |
| 9 | Logic riddles | ordering, knights/knaves, selection tasks | live mode |
- **Negative marking toggle:** a "no guessing" mode that scores wrong answers below blanks and trains calibrated skipping
- **Warm-up mode:** one puzzle, spoken-style answer, commit before the reveal

- [ ] A technique card for each new method
- [ ] Contribution guide + a CI check that blocks unverified computable answers

## Phase 3: Infinite verified practice *(differentiator, ~2–4 weeks)*
- [x] **Procedurally generated variants** (14 templates): problem templates with random parameters, answers computed by the same code. Practice never runs out, and you can't memorise the answer, only the method
- [~] Generator tests *(15 seeds per template on every push, each answer re-derived a different way; not yet thousands)*: every template is checked across thousands of seeds at build time (solvable, unique answer, within the difficulty band)
- [x] Spaced repetition (2026-12-08, Leitner boxes 1/3/7/14/30/60 days, from the attempt log) schedules the *technique*, serving a fresh variant each time a card is due

**Done when:** a "Bayes with two tests" card shows a new, verified problem on every review.

## Phase 4: Measure improvement *(~2 weeks)*
- [~] **Personal pace curves** *(weekly pace overall + pace per topic; not yet per technique)*: time-to-correct per technique over weeks
- [~] **A "reasoning profile"** *(by topic, weakest first, one click to practise)*: strengths and weaknesses across techniques, with targeted drills
- [x] Export/import progress as a JSON file (cross-device without accounts)
- [x] **Privacy-friendly aggregate analytics** (GoatCounter, 2026-11-28) (e.g. page views and drill counts via a cookieless counter). Never answers or identities. Disclosed in the README
- [ ] Publish per-problem difficulty from aggregate solve rates, opt-in only

**Done when:** I can show real numbers, e.g. "users who drill 10 days cut median solve time by X%."

## Phase 5: Maybe *(only if usage justifies it)*
- Optional accounts for sync
- Community-submitted problems with review
- Leaderboards for the daily problem
- An "explain your reasoning" mode with structured feedback

---

## Success metrics
| Metric | Target by 2027-06 |
|---|---|
| Problems (verified) | 300+ |
| Weekly active users (aggregate counter) | first 100 |
| GitHub stars | 50+ |
| My own pace improvement (tracked) | documented before/after |

## Non-goals
- Copying any company's real test questions. All problems are original or classic puzzles, with sources credited
- Psychometric verbal or abstract-pattern packs (well served elsewhere)
- Paywalls
