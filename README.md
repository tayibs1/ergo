# Ergo

**LeetCode for reasoning.** Practise the probability and logic problems that timed reasoning interviews use. Generated problems give you fresh numbers every time, every computable answer is verified in code, and you commit your answer before you see anything.

**[Start practising →](https://tayibs1.github.io/ergo/)** Free. Use it as a guest, or create an account to keep your progress on any device.

## What's in it

**132 problems:** 14 generated templates that never run out, plus a fixed bank of 118 across quantitative reasoning (35), deductive logic (23), algorithms by hand (22), ML and evaluation (16), programming (12) and estimation (10). New bank problems appear on their release day.

### Generated problems
| # | Problem | Topic | Difficulty |
|---|---|---|---|
| 1 | Read the Table | Conditional probability from a table | Easy |
| 2 | Reverse the Condition | Reverse conditional from a table | Medium |
| 3 | Positive Result | Bayes with base rates | Medium |
| 4 | Which Coin? | Bayes from a binomial run | Hard |
| 5 | Monty Hall | Classic puzzle | Easy |
| 6 | Monty Hall With n Doors | Classic puzzle, mutated | Medium |
| 7 | The Host Who Doesn't Know | Classic puzzle, mutated | Hard |
| 126 | Is the Game Worth Playing? | Expected value of a dice game | Medium |
| 127 | Nobody Picks It | Linearity of expectation | Hard |
| 128 | Choose a Group | Combinatorics, C(n,k) | Medium |
| 129 | Mean, Median, Spread | Summary statistics | Easy |
| 130 | What Does It Print? | Trace Python by hand | Medium |
| 131 | The Winning Move | Nim, game theory | Hard |
| 132 | Subscribers After Churn | Growth with churn | Medium |

Templates added after launch take numbers after the bank, so existing links never change, and stay out of the daily rotation, so past dailies and streaks never change.

### Fixed bank (#8–125)
Every bank problem has a worked solution, a named technique and a target time. 108 are auto-graded (multiple choice, numeric with tolerance, or exact text). The 10 estimation problems are self-marked: you commit your working, see a model decomposition, then mark yourself.

### Features
- **Daily problem:** the same problem for everyone each day (resets at midnight UTC, with a countdown). A brand-new problem releases every Monday, Wednesday and Friday, then joins the bank. Answer it on consecutive days to build a streak. After you answer you see how everyone did: how many tried, the share right first time and the median time (counts only).
- **Where this comes up:** each solution ends with the kinds of tests and interviews that use that type of problem.
- **Infinite variants:** each opening of a problem gives new numbers, so you learn the method, not the answer. Every variant has a permalink (`#/p/3/<seed>`).
- **Commit before reveal:** the solution stays hidden until you commit an answer or say "I don't know". Reloading a committed variant doesn't unlock it.
- **Reason out loud:** a reasoning box on every problem, with a **Speak** button that transcribes you as you talk (browser speech recognition: Chrome, Edge, Safari).
- **Feedback on how you reasoned:** after you commit, your reasoning is checked for structure: did you frame the problem, name a method, show the working, commit to an answer, sense-check it, stay steady (no flip-flopping) and keep it concise. Rule-based, instant, runs in your browser.
- **Tracks:** seven guided sequences (probability, expected value and games, numbers under time pressure, code tracing, logic, estimation, ML), easiest first, with progress and a Continue button. Every problem is in exactly one track.
- **Review (spaced repetition):** problems you've tried come back when they're due. Right within twice the target time pushes the next review out (1, 3, 7, 14, 30, 60 days); a miss brings it back tomorrow. Generated problems return with new numbers, so the method is tested, not memory. Worked out from your attempt history, so it syncs with your account.
- **Progress:** accuracy and pace by topic (weakest first, one click to practise it), a weekly pace chart (time ÷ target on correct answers), and every attempt with your answer, result, time and reasoning score.
- **Export / import:** download your attempts as JSON, or import them into another browser or your account. Duplicates and malformed entries are skipped.
- **Accounts (optional):** sign up with email and password to sync progress across devices, with email-based password reset. Guest progress is added to your account when you sign in.
- **Private problem sets (optional):** an account can own problems that only it can read, for material that can't be published. They appear under **Prep** when that account is signed in. They're self-marked, and can carry follow-ups that play like a live interview: new facts arrive one step at a time, "are you sure?" steps are graded on whether you held or changed your answer, and each model answer stays hidden until you've made that call. Progress shows your hold/change record.
- **Problem list:** search, plus filters for difficulty, topic and status (new / tried / solved), and your own acceptance rate per problem.

## No answer is trusted

`python build/build.py` runs the bank scripts, which recompute every computable bank answer (graph traversals, shortest paths, digit-sum counts, Collatz chains, factorisations, expectations) and fail on any mismatch, then writes `bank.js`.

`node test.cjs` checks that the page grades every bank answer correctly, and regenerates 15 variants of every template and re-derives each answer a different way: table problems by recounting every item; Bayes, Monty Hall and expected-value problems by Monte Carlo simulation; group probabilities by enumerating every subset; Nim by searching the whole game tree; code tracing by running the printed Python; statistics and churn by a second formula. Any mismatch fails the check. CI runs both on every push.

## New problems

New problems live in [`build/bank_part3.py`](build/bank_part3.py), each with a release date and an answer the script recomputes. Drafts stay unpublished until marked approved: `python build/build.py` lists them in `review/pending.md` and only puts approved ones in `bank.js`. Every problem is original. Classic puzzle families are used, but no company's real test questions.

## Privacy

- **Guests:** attempts stay in your browser (localStorage).
- **Signed in:** attempts, including any reasoning you write or speak, are stored in Supabase. Row-level security means only you can read or change them.
- **Daily totals:** counts only (players, share right first time, median time) from signed-in players' first attempts, via a database function that never returns rows.
- **Visit counts:** [GoatCounter](https://www.goatcounter.com), cookieless, no personal data. Problem links are counted without their seed.
- **Private problems:** stored in Supabase with row-level security that lets only the owning account read them. There is no write access from the browser; they're loaded from the SQL Editor.
- **Voice:** speech recognition is provided by your browser. Chrome and Edge send the audio to their speech service to transcribe it. Ergo never sees or stores audio, only the text in the box.

## Run it

Open `index.html` in a browser (no build needed, `bank.js` is committed), or serve the folder (`python -m http.server`). Without accounts configured it runs in guest mode.

## Accounts setup (free)

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/daily_stats.sql`](supabase/daily_stats.sql) for the daily totals.
3. In **Authentication → URL Configuration**, set the Site URL to your site (e.g. `https://tayibs1.github.io/ergo/`).
4. In **Project Settings → API**, copy the Project URL and the `anon` public key into [`config.js`](config.js). Both are safe to publish: the data is protected by row-level security.
5. Optional: [`supabase/private.sql`](supabase/private.sql) creates the owner-only `private_problems` table. Load rows from the SQL Editor; each row's `data` is JSON with `prompt`, `answer`, `title`, `family`, `difficulty` (1–4), and optionally `approach`, `principle`, `pitfall`, `draw`, `followups` and `chain` (a list of `{reveal, ask, answer, why, pressure}`, where `pressure` is `hold`, `move` or null).
6. Optional: [`supabase/metrics.sql`](supabase/metrics.sql) has saved queries for sign-ups, weekly actives, retention and attempts per user. For visit counts, create a free [GoatCounter](https://www.goatcounter.com) site and put its code in `config.js`.

## Roadmap

See [ROADMAP.md](ROADMAP.md).
