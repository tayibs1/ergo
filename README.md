# Ergo

**LeetCode for reasoning.** Practise the probability and logic problems that timed reasoning interviews use. Generated problems give you fresh numbers every time, every computable answer is verified in code, and you commit your answer before you see anything.

**[Start practising →](https://tayibs1.github.io/ergo/)** Free. Use it as a guest, or create an account to keep your progress on any device.

## What's in it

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
- **Reason out loud:** a reasoning box on every problem, with a **Speak** button that transcribes you as you talk (browser speech recognition: Chrome, Edge, Safari).
- **Feedback on how you reasoned:** after you commit, your reasoning is checked for structure: did you frame the problem, name a method, show the working, commit to an answer, sense-check it, stay steady (no flip-flopping) and keep it concise. Rule-based, instant, runs in your browser.
- **Progress:** every attempt, with your answer, the result, your time against a target and your reasoning score.
- **Accounts (optional):** sign up with email and password to sync progress across devices, with email-based password reset. Guest progress is added to your account when you sign in.
- **Problem list:** search, plus filters for difficulty, topic and status (new / tried / solved), and your own acceptance rate per problem.

## No answer is trusted

`python build/build.py` runs the bank scripts, which recompute every computable bank answer (graph traversals, shortest paths, digit-sum counts, Collatz chains, factorisations, expectations) and fail on any mismatch, then writes `bank.js`.

`node test.cjs` checks that the page grades every bank answer correctly, and regenerates 15 variants of every template and re-derives each answer a different way: table problems by recounting individual hens, Bayes and Monty Hall problems by Monte Carlo simulation. Any mismatch fails the check. CI runs both on every push.

## Privacy

- **Guests:** attempts stay in your browser (localStorage).
- **Signed in:** attempts, including any reasoning you write or speak, are stored in Supabase. Row-level security means only you can read or change them.
- **Voice:** speech recognition is provided by your browser. Chrome and Edge send the audio to their speech service to transcribe it. Ergo never sees or stores audio, only the text in the box.

## Run it

Open `index.html` in a browser (no build needed, `bank.js` is committed), or serve the folder (`python -m http.server`). Without accounts configured it runs in guest mode.

## Accounts setup (free)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → URL Configuration**, set the Site URL to your site (e.g. `https://tayibs1.github.io/ergo/`).
4. In **Project Settings → API**, copy the Project URL and the `anon` public key into [`config.js`](config.js). Both are safe to publish: the data is protected by row-level security.

## Roadmap

See [ROADMAP.md](ROADMAP.md).
