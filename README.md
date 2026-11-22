# Deduce

**LeetCode for reasoning.** Practise the probability and logic problems that timed reasoning interviews use. Generated problems give you fresh numbers every time, every computable answer is verified in code, and you commit your answer before you see anything.

No account. No server. Nothing you answer leaves your browser.

## v1: what's in it

**119 problems:** 7 generated templates that never run out, plus a fixed bank of 112 across quantitative reasoning (30), deductive logic (22), algorithms by hand (22), ML and evaluation (16), programming (12) and estimation (10).

### Generated problems
| # | Problem | Topic | Difficulty |
|---|---|---|---|
| 1 | Hens and Eggs | Conditional probability from a table | Easy |
| 2 | Which Breed Was It? | Reverse conditional from a table | Medium |
| 3 | Positive Result | Bayes with base rates | Medium |
| 4 | Which Coin? | Bayes from a binomial run | Hard |
| 5 | Monty Hall | Classic puzzle | Easy |
| 6 | Monty Hall With n Doors | Classic puzzle, mutated | Medium |
| 7 | The Host Who Doesn't Know | Classic puzzle, mutated | Hard |

### Fixed bank (#8–119)
Every bank problem has a worked solution, a named technique and a target time. 102 are auto-graded (multiple choice, numeric with tolerance, or exact text). The 10 estimation problems are self-marked: you commit your working, see a model decomposition, then mark yourself.

### Features
- **Infinite variants:** each opening of a problem gives new numbers, so you learn the method, not the answer. Every variant has a permalink (`#/p/3/<seed>`).
- **Commit before reveal:** the solution stays hidden until you commit an answer or say "I don't know". Reloading a committed variant doesn't unlock it.
- **Log:** every attempt, with your answer, the right answer, the result and your time against a target.
- **Problem list:** search, plus filters for difficulty, topic and status (new / tried / solved), and your own acceptance rate per problem.

## No answer is trusted

`python build/build.py` runs the bank scripts, which recompute every computable bank answer (graph traversals, shortest paths, digit-sum counts, Collatz chains, factorisations, expectations) and fail on any mismatch, then writes `bank.js`.

`node test.cjs` checks that the page grades every bank answer correctly, and regenerates 15 variants of every template and re-derives each answer a different way: table problems by recounting individual hens, Bayes and Monty Hall problems by Monte Carlo simulation. Any mismatch fails the check. CI runs both on every push.

## Run it

Open `index.html` in a browser (no build needed, `bank.js` is committed), or serve the folder (`python -m http.server`). GitHub Pages works as-is.

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## History

This project started as *Bending Spoons Drill Trainer*. The original single-page app is preserved at the git tag `v0-drill-trainer`.
