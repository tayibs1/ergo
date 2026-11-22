<!-- Moved from career/03-projects/bending-spoons-drill-trainer/drafts on 2026-11-22. Named Ergo on 2026-11-22 ("Deduce" collided with an existing App Store logic app). -->

# Roadmap

## v1 shipped (2026-11-22)
New codebase in this folder. 7 generated templates (probability tables ×2, Bayes ×2, Monty Hall ×3) + 112 fixed bank problems, LeetCode-style list with search + difficulty/topic/status filters, per-variant permalinks (`#/p/3/<seed>`), commit-before-reveal, attempt log (localStorage). `node test.cjs` re-derives every answer by recount or Monte Carlo.
The old 112-question bank is ported as fixed problems #8–119 (`build/` scripts still verify it, now emitting `bank.js`). The old app is tagged `v0-drill-trainer`.
Not in v1: the old technique/method libraries and Puppeteer e2e suite (in the tag), spaced repetition, exam mode, live commit → mutation → commit mode, tracks, daily problem.

**Goal:** be the place people go to get measurably better at reasoning under time pressure, the way LeetCode is for coding patterns.

**Principles that don't change:** every computable answer verified in code · no account needed · nothing about your answers leaves the browser · a single static site until a feature truly needs a server.

---

## Phase 0: Rename and reposition *(now, ~1 day)*
- [ ] Rename the repo and update the GitHub Pages URL everywhere (CV, LinkedIn, README)
- [ ] New README framing: LeetCode for reasoning
- [ ] Rename the in-app title. Remove any company-specific wording
- [ ] Generic exam presets ("60-min mixed reasoning", "probability sprint"). No presets named after an employer
- [ ] Repo description + topics: `reasoning`, `logic-puzzles`, `spaced-repetition`, `interview-prep`

**Done when:** a stranger landing on the repo understands in 10 seconds what it is and why it's different.

## Phase 1: Structure like LeetCode *(~1–2 weeks)*
- [~] **Difficulty tiers** (Easy / Medium / Hard) on every problem, set from target time and a measured solve rate *(v1: set by hand)*
- [x] **Problem list view** *(v1: topic, difficulty, status; no technique filter yet)*: filter by category, difficulty, technique and status (new / learning / mastered)
- [ ] **Tracks**: curated sequences, e.g. "Probability fundamentals", "Logic puzzles 0→1", "Algorithms by hand", "Estimation"
- [x] **Problem permalinks** (v1: `#/p/<num>/<seed>`) so single problems can be shared
- [ ] **Daily problem**: same problem for everyone each day, chosen deterministically from the date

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

### Priority from Glassdoor reports (2026-11-22, `05-companies/bending-spoons/glassdoor-digest.md`) [REPORTED]
Build these **first**: they're what candidates actually report, ordered by how often they appear for Grad DS / AI SWE.
| # | Family | Reported example → template idea | Mode |
|---|---|---|---|
| 1 | **Conditional probability from tables** | two-way table (hens × eggs/week), "P(≥2 eggs)"; correlations table → joint/connected outcomes | generator: random table, computed answer |
| 2 | **Bayes + binomial** | a binomial scenario feeding a Bayes update | generator |
| 3 | **Classic puzzles + mutations** | Monty Hall and variants ("what if the host opens the other / doesn't know") | **live mode**: commit → mutation → commit |
| 4 | EV / mean / variance / distributions / percentages | quick-fire stats | generator, timed |
| 5 | **Pseudocode + bitwise reading** | "what does this output?", AND/OR/XOR tricks | generator (random code from templates, executed for the answer) |
| 6 | Combinatorics / number-theory games | a game on prime factors over a subset of primes | hand-written + verifier |
| 7 | Data/financial arithmetic from a table | compound interest from a rate table | generator |
| 8 | **A/B-testing case** (DS final) | interpret a result: peeking, SRM, novelty effect, multiple variants | case mode: written answer + rubric |
| 9 | Logic riddles (live rounds) | Wason, knights/knaves, position bias (our own 2026 Qs) | live mode |
| 10 | System design (AI SWE only) | URL shortener: assumptions, ID encoding, endpoints | out of scope for v1, link out |
- **Negative marking toggle:** one DS OA is negatively marked, so add a "no guessing" mode that scores wrong answers below blanks and trains calibrated skipping
- **"Every live round opens with a puzzle":** a 5-minute warm-up mode, one puzzle, spoken-style answer, commit before the reveal (Frame-Commit-Revise)

- [ ] A technique card for each new method
- [ ] Contribution guide + a CI check that blocks unverified computable answers

## Phase 3: Infinite verified practice *(differentiator, ~2–4 weeks)*
- [ ] **Procedurally generated variants**: problem templates with random parameters, answers computed by the same code. Practice never runs out, and you can't memorise the answer, only the method
- [ ] Generator tests: every template is checked across thousands of seeds at build time (solvable, unique answer, within the difficulty band)
- [ ] Spaced repetition schedules the *technique*, serving a fresh variant each time a card is due

**Done when:** a "Bayes with two tests" card shows a new, verified problem on every review.

## Phase 4: Measure improvement *(~2 weeks)*
- [ ] **Personal pace curves**: time-to-correct per technique over weeks
- [ ] **A "reasoning profile"**: strengths and weaknesses across techniques, with targeted drills
- [ ] Export/import progress as a JSON file (cross-device without accounts)
- [ ] **Privacy-friendly aggregate analytics** (e.g. page views and drill counts via a cookieless counter). Never answers or identities. Disclosed in the README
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
