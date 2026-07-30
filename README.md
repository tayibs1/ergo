# Drill Trainer

A spaced-repetition trainer for timed technical assessments: fast quantitative work, deductive logic, estimation, algorithms traced by hand, short programming problems and ML evaluation reasoning.

**[Open the trainer](https://tayibs1.github.io/Bending-Spoons-Drill-Trainer/)**

112 questions, every computable answer verified at build time. One HTML file, no dependencies, no build step needed to run it. Progress is saved in your browser and survives closing the tab.

## Why

Some technical hiring processes screen with timed reasoning tasks rather than conventional coding rounds. Candidates consistently report that the limiting factor is pace, not knowledge, and that the questions are deliberately unlike the job.

Most preparation material is a static list of questions with answers underneath, which is close to the least effective way to revise. This applies methods that have evidence behind them: you commit to an answer before anything is revealed, cards are scheduled against forgetting, categories are interleaved rather than blocked, and every question is timed against a target so you can see exactly where you are slow.

## What is in it

| Category | Questions | Covers |
|---|---|---|
| Quantitative | 30 | Ratios, rates, compound growth, probability, Bayes, mental arithmetic |
| Deductive logic | 22 | Conditionals, knights and knaves, weighing, pigeonhole, syllogisms |
| Algorithms | 22 | BFS and DFS, topological sort, cycle detection, shortest path, complexity |
| ML and evaluation | 16 | Baselines, precision and recall, leakage, calibration, drift, RAG failure modes |
| Programming | 12 | Problems too large to solve by hand |
| Estimation | 10 | Fermi decomposition with stated assumptions |

Every question carries a worked solution, a named technique and a target time. 102 are auto-graded. The 10 estimation questions are self-marked against a model decomposition, because what is being assessed there is the structure of the reasoning rather than the number.

Alongside the questions there are 48 technique cards covering the methods each category rewards, and 7 cards on revision method itself.

## Modes

**Drill.** One card at a time. You must answer before the solution appears. A chronograph ring tracks you against the question's target time, and the card is rescheduled based on how you did. Includes a mixed drill across all categories and a weakest-areas drill that pulls from your two lowest-accuracy categories.

**Exam.** Every question visible, one clock, no feedback until the end, with a live pace indicator telling you which question you should be on. Seven presets. This trains triage, which is a different skill from knowing the answers.

**Review.** The spaced-repetition queue, showing the five-box distribution and what has fallen due.

**Techniques.** The method library.

**Progress.** Accuracy donuts per category, pace against target, a twelve-week activity heatmap, a daily streak, and a specific recommendation for what to do next.

## Method

- **Retrieval practice.** Nothing is revealed until you commit, including when you expect to be wrong. Producing an answer from memory builds far more durable recall than rereading a worked example.
- **Spaced repetition.** Five Leitner boxes at 0, 1, 3, 7 and 21 days. A correct answer promotes a card and pushes it further out. A miss returns it to box one.
- **Interleaving.** The mixed drill is the default. Blocked practice on a single category feels productive because it gets easier within the session, and transfers worse.
- **Deliberate practice.** The weakest-areas drill targets your lowest-accuracy categories rather than the ones you enjoy.
- **Desirable difficulty.** Target times are set slightly tighter than a realistic pace, so the real thing feels slower.
- **Self-explanation.** Every solution names the technique being tested, so a miss becomes a method rather than an isolated fact.

## Answer verification

No answer in this repository was written by hand and trusted.

`build/bank_part1.py` and `build/bank_part2.py` recompute their own answers and assert them: graph traversals, Dijkstra distances, digit-sum counts, Collatz chain lengths, prime factorisations, lattice-path counts and expectation values. A wrong answer fails the build rather than reaching a user. This caught a genuine error during development, where a digit-sum count was wrong by 14.

`build/build.py` then validates the merged bank and refuses to emit anything if it finds a duplicate id, a missing field, a multiple-choice answer index out of range, a floating-point answer with zero tolerance, or a text answer its own matcher would reject.

Both checks run in CI on every push, along with a guard that fails if `index.html` has drifted from the sources it is generated from.

## Testing

`test/e2e.js` drives a real headless browser through the app and asserts 25 behaviours, including:

- The app loads with no console errors, in both themes
- A card can be answered and produces a verdict, worked solution and technique tag
- Answers are written to `localStorage`
- **Progress survives a full page reload**, which is the property most likely to silently break
- The theme preference survives a reload
- Six accuracy donuts and 84 heatmap cells render
- The exam clock actually counts down, and marking works
- No horizontal overflow at 390px wide
- The app does not crash when storage is blocked, shows a warning, and stays usable

Run them locally:

```bash
npm install puppeteer
node test/e2e.js
```

Screenshots are written to `test/screenshots/`.

## Building

`index.html` is generated and committed, so the site works with no build step. To regenerate after editing questions or the template:

```bash
python3 build/build.py
```

```
build/
  bank_part1.py      quantitative and logic, with self-verification
  bank_part2.py      estimation, algorithms, programming, ML, with assertions
  techniques.json    48 technique cards
  methods.json       7 revision-method cards
  template.html      app source, with __BANK__ __TECH__ __METHOD__ placeholders
  build.py           runs the banks, validates, injects, writes index.html
```

Python 3.9 or newer. No packages required.

## Adding questions

Append an `add(...)` call in whichever bank file fits. The signature is:

```python
add(category, question_text, type, answer, working, technique, target_seconds,
    tol=0, opts=None, disp=None, alts=None)
```

`type` is one of:

- `num` — numeric, matched within `tol`. Give a non-zero tolerance for any non-integer answer or the build will reject it.
- `mc` — multiple choice. `a` is the index into `opts`.
- `text` — string match, case and whitespace insensitive. Put every acceptable phrasing in `alts`.
- `self` — self-marked. `w` should contain a model answer and a note on what is being marked.

If the answer is computable, compute it in the `verify()` function rather than typing it in. That is the point of the build.

## Deployment

The site is a single static file. To publish it on GitHub Pages: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**. Because the app lives in `index.html` at the repository root, it will be served at the project URL with no further configuration.

It also runs from `file://` with no server at all, which is useful offline. The webfont is the only network request, and it falls back to a system stack if unavailable.

## Storage

Progress lives under two `localStorage` keys, `drill-trainer-v1` and `drill-trainer-theme`, in the browser you use. It is not synced between devices and there is no account or server: nothing leaves your machine.

Private browsing usually blocks storage. The app detects this, shows a banner explaining that results will not persist, and continues to work for the session.

**Progress → Reset all progress** clears everything, behind a confirmation.

## Accessibility and support

Keyboard operable throughout: <kbd>Enter</kbd> checks an answer and advances, <kbd>Esc</kbd> ends a drill session, and number keys select multiple-choice options. Focus is visible on every control, `prefers-reduced-motion` is respected, and the layout is responsive to 390px.

Tested in current Chromium. Uses no APIs newer than ES2020.

## Licence

MIT. See [LICENSE](LICENSE).
