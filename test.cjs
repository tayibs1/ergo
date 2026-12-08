// Self-check: every generated answer is re-derived a different way (direct counting or Monte Carlo simulation).
// Run: node test.cjs
const { TEMPLATES, parse, isCorrect, rng } = require('./gen.js');
const assert = require('assert');
const allProblemsT = t => require('./gen.js').allProblems([]).find(p => p.id === t.id);

const rand = rng(987654321); // separate stream from the problem seeds
const ri = n => Math.floor(rand() * n);
const sample = (arr, k) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };

// Monte Carlo: returns [hits, conditioning events].
function simulate(id, p, trials) {
  let hit = 0, seen = 0;
  for (let i = 0; i < trials; i++) {
    if (id === 'bayes-test') {
      const has = rand() < p.p;
      if (!(rand() < (has ? p.s : p.f))) continue;
      seen++; hit += has;
    } else if (id === 'bayes-coin') {
      const biased = ri(p.N) < p.m;
      let h = 0; for (let j = 0; j < p.n; j++) h += rand() < (biased ? p.q : 0.5);
      if (h !== p.k) continue;
      seen++; hit += biased;
    } else { // Monty: player holds door 0, then switches to a random closed door (same as the "specific door" in the prompt).
      const car = ri(p.n);
      const others = Array.from({ length: p.n - 1 }, (_, j) => j + 1);
      const pool = p.informed ? others.filter(d => d !== car) : others;
      const opened = sample(pool, p.k);
      if (opened.includes(car)) continue; // blind host revealed the car: not the scenario asked about
      seen++;
      const closed = others.filter(d => !opened.includes(d));
      const choice = p.ask === 'stick' ? 0 : closed[ri(closed.length)];
      hit += choice === car;
    }
  }
  return [hit, seen];
}

// Monte Carlo mean for expectation templates: returns [mean, standard error].
function simMean(f, trials) {
  let s = 0, s2 = 0;
  for (let i = 0; i < trials; i++) { const x = f(); s += x; s2 += x * x; }
  const m = s / trials; return [m, Math.sqrt(Math.max(0, s2 / trials - m * m) / trials)];
}
const die = () => 1 + ri(6);
const C = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return Math.round(x); };

// Run the printed Python by turning it into JavaScript: indentation becomes braces, range() becomes a for loop.
function runPython(code) {
  const lines = code.split('\n'), out = [], depth = [];
  let js = 'let x;\n';
  for (const raw of lines) {
    const ind = raw.match(/^ */)[0].length; let s = raw.trim();
    while (depth.length && ind <= depth[depth.length - 1]) { depth.pop(); js += '}\n'; }
    let m;
    if ((m = s.match(/^for (\w+) in range\((-?\d+), (-?\d+)\):$/))) { js += `for (let ${m[1]} = ${m[2]}; ${m[1]} < ${m[3]}; ${m[1]}++) {\n`; depth.push(ind); }
    else if ((m = s.match(/^if (.+):$/))) { js += `if (${m[1].replace('==', '===')}) {\n`; depth.push(ind); }
    else if (s === 'else:') { js += 'else {\n'; depth.push(ind); }
    else if ((m = s.match(/^print\((.+)\)$/))) js += `out.push(${m[1]});\n`;
    else js += s + ';\n';
  }
  js += '}\n'.repeat(depth.length);
  new Function('out', js)(out);
  return out;
}

// Nim by brute force: a position is winning if some move leads to a losing one.
const memo = new Map();
function wins(piles) {
  const key = piles.slice().sort().join(',');
  if (memo.has(key)) return memo.get(key);
  let w = false;
  for (let i = 0; i < piles.length && !w; i++) for (let t = 0; t < piles[i] && !w; t++) { const n = piles.slice(); n[i] = t; w = !wins(n); }
  memo.set(key, w); return w;
}

const PROB = new Set(['table-cond', 'table-reverse', 'bayes-test', 'bayes-coin', 'monty-classic', 'monty-n', 'monty-blind', 'comb-group']);
let checks = 0;
for (const t of TEMPLATES) {
  for (let seed = 1; seed <= 15; seed++) {
    const q = t.gen(seed);
    const again = t.gen(seed);
    assert.strictEqual(q.prompt + (q.code || ''), again.prompt + (again.code || ''), `${t.id}: same seed must give the same problem`);
    assert.ok(Number.isFinite(q.answer), `${t.id} seed ${seed}: answer ${q.answer} is not a number`);
    if (PROB.has(t.id)) assert.ok(q.answer > 0 && q.answer <= 1, `${t.id} seed ${seed}: answer ${q.answer} is not a probability`);
    assert.ok(!/NaN|undefined/.test(q.prompt + (q.code || '') + q.solution.join(' ')), `${t.id} seed ${seed}: broken text`);
    // Grading: the shown answer, rounded the way the prompt asks, is accepted, and a clearly wrong one is not.
    const p = allProblemsT(t), g = p.gen(seed);
    const typed = /≈/.test(q.shown) || !Number.isInteger(q.answer) ? q.answer.toFixed(2) : String(q.answer);
    assert.ok(g.check(t.id === 'churn' ? q.shown : typed), `${t.id} seed ${seed}: correct answer ${typed} marked wrong`);
    assert.ok(!g.check(String(q.answer + 2.5)), `${t.id} seed ${seed}: wrong answer marked right`);
    if (t.id === 'ev-dice') {
      const { two, a, c, t: thr, fee } = q.params;
      const [m, se] = simMean(() => { const v = two ? die() + die() : die(); return two ? (v >= thr ? a : -c) : (v >= thr ? a * v : 0) - fee; }, 300000);
      assert.ok(Math.abs(m - q.answer) < 4 * se + 1e-9, `${t.id} seed ${seed}: sim ${m.toFixed(4)} vs ${q.answer.toFixed(4)}`);
    } else if (t.id === 'ev-empty') {
      const { m: boxes, n } = q.params;
      const [m, se] = simMean(() => { const used = new Set(); for (let i = 0; i < n; i++) used.add(ri(boxes)); return boxes - used.size; }, 200000);
      assert.ok(Math.abs(m - q.answer) < 4 * se + 1e-9, `${t.id} seed ${seed}: sim ${m.toFixed(4)} vs ${q.answer.toFixed(4)}`);
    } else if (t.id === 'comb-group') {
      // Enumerate every subset of the right size and count.
      const { a, b, k, mode, j } = q.params, N = a + b;
      let all = 0, good = 0;
      for (let mask = 0; mask < 1 << N; mask++) {
        let size = 0, inA = 0;
        for (let i = 0; i < N; i++) if (mask >> i & 1) { size++; if (i < a) inA++; }
        if (size !== k) continue;
        all++; good += mode === 'atleast' ? inA >= 1 : inA === j;
      }
      assert.strictEqual(all, C(N, k));
      assert.ok(Math.abs(good / all - q.answer) < 1e-12, `${t.id} seed ${seed}: count ${good}/${all} vs ${q.answer}`);
    } else if (t.id === 'stats-spread') {
      const { xs, mode } = q.params, n = xs.length, mean = xs.reduce((s, x) => s + x, 0) / n;
      const s = xs.slice().sort((x, y) => x - y);
      const want = mode === 'mean' ? mean : mode === 'median' ? (s[Math.floor((n - 1) / 2)] + s[Math.ceil((n - 1) / 2)]) / 2
        : Math.sqrt(xs.reduce((acc, x) => acc + (x - mean) ** 2, 0) / n); // two-pass, unlike the generator
      assert.ok(Math.abs(want - q.answer) < 1e-9, `${t.id} seed ${seed}: ${mode} ${want} vs ${q.answer}`);
    } else if (t.id === 'code-trace') {
      const out = runPython(q.code);
      assert.deepStrictEqual(out, [q.answer], `${t.id} seed ${seed}: running the code gives ${out}, not ${q.answer}`);
    } else if (t.id === 'nim') {
      const { piles } = q.params;
      let n = 0;
      for (let i = 0; i < piles.length; i++) for (let to = 0; to < piles[i]; to++) { const x = piles.slice(); x[i] = to; n += !wins(x); }
      assert.strictEqual(n, q.answer, `${t.id} seed ${seed}: brute force finds ${n} winning moves, not ${q.answer}`);
    } else if (t.id === 'churn') {
      const { S, G, c, m } = q.params;
      let s = S; for (let i = 0; i < m; i++) s = s * (1 - c / 100) + G;
      assert.ok(Math.abs(s - q.answer) < 1e-6, `${t.id} seed ${seed}: month by month ${s} vs ${q.answer}`);
    } else if (t.id.startsWith('table')) {
      // Recount by expanding the table into individual items.
      const { counts, t: thr, b, mode, vals: eggs } = q.params;
      const hens = [];
      counts.forEach((row, i) => row.forEach((c, j) => { for (let x = 0; x < c; x++) hens.push({ breed: i, eggs: eggs[j] }); }));
      const pool = mode === 'given' ? hens.filter(h => h.breed === b) : mode === 'reverse' ? hens.filter(h => h.eggs >= thr) : hens;
      const good = pool.filter(h => (mode === 'reverse' ? h.breed === b : h.eggs >= thr));
      assert.ok(Math.abs(good.length / pool.length - q.answer) < 1e-12, `${t.id} seed ${seed}: recount mismatch`);
    } else {
      const [hit, seen] = simulate(t.id, q.params, 400000);
      const est = hit / seen, tol = 4 * Math.sqrt(q.answer * (1 - q.answer) / seen) + 0.002;
      assert.ok(Math.abs(est - q.answer) < tol, `${t.id} seed ${seed}: sim ${est.toFixed(4)} vs ${q.answer.toFixed(4)} (n=${seen})`);
    }
    checks++;
  }
}

// Answer parsing.
assert.ok(isCorrect('2/3', 2 / 3) && isCorrect('0.67', 2 / 3) && isCorrect('66.7%', 2 / 3) && isCorrect(' 0.6667 ', 2 / 3));
assert.ok(!isCorrect('0.5', 2 / 3) && !isCorrect('', 0) && !isCorrect('abc', 0.5) && !isCorrect('1/0', 0.5));
assert.ok(Number.isNaN(parse('')));

// Fixed bank: the build already recomputed each answer; here, check the page grades each canonical answer as correct.
const BANK = require('vm').runInNewContext(require('fs').readFileSync(__dirname + '/bank.js', 'utf8') + ';BANK');
const { bankCheck, allProblems } = require('./gen.js');
let graded = 0;
for (const q of BANK) {
  if (q.type === 'self') { assert.strictEqual(bankCheck(q, 'anything'), null); continue; }
  const right = q.type === 'mc' ? q.opts[q.a] : String(q.a);
  assert.ok(bankCheck(q, right), `${q.id}: its own answer ${right} is marked wrong`);
  assert.ok(!bankCheck(q, q.type === 'mc' ? q.opts[(q.a + 1) % q.opts.length] : 'zzz'), `${q.id}: a wrong answer is marked right`);
  graded++;
}
const all = allProblems(BANK);
assert.strictEqual(new Set(all.map(p => p.num)).size, all.length, 'problem numbers must be unique');
all.forEach(p => { const g = p.gen(1); assert.ok(g.prompt && g.solution.length && g.technique && g.check, `#${p.num} incomplete`); });

// Reasoning feedback.
const { feedback } = require('./feedback.js');
assert.strictEqual(feedback('two thirds'), null, 'too short to grade');
const good = feedback('We are given 3 doors and asked for the chance switching wins. Using conditioning: my first pick is right 1 out of 3, so switching wins 1 minus 1/3. So the answer is 2/3. Sanity check: it is between 0 and 1 and bigger than a half, which makes sense.', { prompt: 'Three doors 3', technique: 'Ask what the host action tells you' });
assert.strictEqual(good.score, good.total, 'well-structured answer passes every check: ' + JSON.stringify(good.checks.filter(c => !c.ok)));
const shaky = feedback('um I think it is a half, actually wait, no, actually maybe two thirds, um, or maybe a half');
assert.ok(!shaky.checks.find(c => c.key === 'steady').ok && !shaky.checks.find(c => c.key === 'concise').ok && shaky.score <= 2, 'flip-flopping and fillers are flagged');

// Daily problem: deterministic, released problems win their day, launch set cycles without repeats, streak counts days in a row.
const { daily, streak, utcDay, nextReset } = require('./gen.js');
const fresh = { ...all[10], id: 'n999', num: 999, release: '2027-01-06' };
const withNew = all.concat(fresh);
assert.strictEqual(daily(withNew, '2027-01-06').problem.id, 'n999', 'a problem released today is the daily');
assert.deepStrictEqual(daily(withNew, '2027-01-05'), daily(all, '2027-01-05'), 'adding new problems never changes other days');
const pool = all.filter(x => x.kind !== 'self' && !x.release && !x.added);
// Problems added after launch must not move any daily: these were the dailies before the 2026-12-08 additions.
const SNAPSHOT = { '2026-12-08': 'q094@0', '2026-12-09': 'n005@0', '2026-12-10': 'q105@0', '2027-01-15': 'q015@0', '2027-03-01': 'q025@0', '2027-06-30': 'q092@0' };
for (const [day, want] of Object.entries(SNAPSHOT)) { const d = daily(all, day); assert.strictEqual(`${d.problem.id}@${d.seed}`, want, `daily for ${day} changed`); }
assert.strictEqual(all.find(p => p.id === 'q000').num, 8, 'bank numbering must not move');
assert.strictEqual(all.find(p => p.id === 'n006').num, 125, 'bank numbering must not move');
assert.deepStrictEqual(all.map(p => p.num), all.map(p => p.num).slice().sort((a, b) => a - b), 'list is sorted by number');
const firstDay = Date.UTC(2027, 0, 1) / 86400000, start = Math.ceil(firstDay / pool.length) * pool.length;
const cycle = Array.from({ length: pool.length }, (_, i) => daily(all, utcDay((start + i) * 86400000)).problem.id);
assert.strictEqual(new Set(cycle).size, pool.length, 'every launch problem appears once per cycle');
assert.ok(cycle.every(id => !all.find(x => x.id === id && x.kind === 'self')), 'self-marked problems are never the daily');
const g = daily(all, '2027-03-02'); assert.strictEqual(g.seed, g.problem.fixed ? 0 : 20270302, 'generated dailies use the date as the seed');
const did = day => { const d = daily(all, day); return { at: day + 'T09:00:00Z', pid: d.problem.id, seed: d.seed }; };
const log = ['2027-02-01', '2027-02-02', '2027-02-03', '2027-02-05', '2027-02-06'].map(did);
assert.strictEqual(streak(log, all, '2027-02-06'), 2, 'gap on the 4th resets');
assert.strictEqual(streak(log, all, '2027-02-07'), 2, 'today not done yet keeps the streak');
assert.strictEqual(streak(log, all, '2027-02-08'), 0, 'a missed day ends it');
assert.strictEqual(nextReset(Date.UTC(2027, 1, 6, 23, 59)), Date.UTC(2027, 1, 7), 'resets at UTC midnight');

// Tracks: every problem is in exactly one track, in the listed order.
const { TRACKS, trackProblems, schedule, due, profile, weekly, mergeLog, INTERVALS } = require('./gen.js');
const inTrack = new Map();
for (const tr of TRACKS) trackProblems(tr, all).forEach(p => inTrack.set(p.id, (inTrack.get(p.id) || 0) + 1));
assert.deepStrictEqual(all.filter(p => inTrack.get(p.id) !== 1).map(p => p.num), [], 'every problem belongs to exactly one track');
assert.strictEqual(trackProblems(TRACKS[0], all)[0].id, 'table-cond', 'listed ids come first, in order');

// Spaced repetition.
const P = all.find(p => p.id === 'table-cond'); // target 90 s
const at = (day, correct, secs = 30) => ({ id: day + correct + secs, at: day + 'T10:00:00Z', pid: P.id, seed: 1, correct, secs });
const one = log => schedule(log, all)[0];
assert.strictEqual(one([at('2027-01-01', true)]).due, '2027-01-04', 'first correct answer: due in 3 days');
assert.strictEqual(one([at('2027-01-01', true), at('2027-01-01', true)]).box, 1, 'two right on the same day only move up once');
assert.strictEqual(one([at('2027-01-01', true), at('2027-01-04', true), at('2027-01-11', true)]).due, '2027-01-25', 'box 3: due in 14 days');
assert.strictEqual(one([at('2027-01-01', true), at('2027-01-04', false)]).due, '2027-01-05', 'a miss sends it back: due tomorrow');
assert.strictEqual(one([at('2027-01-01', true, 500)]).box, 0, 'right but over 2x target time does not move up');
assert.strictEqual(schedule([{ ...at('2027-01-01', null) }], all).length, 0, 'unmarked self-marked attempts are not scheduled');
let box = 0; for (let i = 0; i < 20; i++) box = one(Array.from({ length: i + 1 }, (_, d) => at(utcDay(Date.UTC(2027, 0, 1 + d * 70)), true))).box;
assert.strictEqual(box, INTERVALS.length - 1, 'box is capped');
assert.deepStrictEqual(due([at('2027-01-01', true)], all, '2027-01-03'), [], 'not due early');
assert.strictEqual(due([at('2027-01-01', true)], all, '2027-01-04').length, 1, 'due on the day');

// Progress profile and weekly pace.
const prof = profile([at('2027-01-04', true, 45), at('2027-01-05', false), at('2027-01-12', true, 90)], all);
assert.strictEqual(prof.length, 1); assert.strictEqual(prof[0].attempts, 3); assert.strictEqual(prof[0].correct, 2);
assert.strictEqual(prof[0].pace, (0.5 + 1) / 2, 'pace = median of time / target on correct answers');
const wk = weekly([at('2027-01-04', true, 45), at('2027-01-10', false), at('2027-01-11', true, 90)], all); // Mon 4th, Sun 10th, Mon 11th
assert.deepStrictEqual(wk.map(w => [w.week, w.attempts]), [['2027-01-04', 2], ['2027-01-11', 1]], 'weeks start on Monday');

// Import: well-formed entries only, deduplicated by id, ids must be uuids.
const U1 = '123e4567-e89b-42d3-a456-426614174000';
const merged = mergeLog([{ id: U1 }], [{ id: U1, at: '2027-01-01T00:00:00Z', pid: 'nim', secs: 5, correct: true }, { id: 'not-a-uuid', at: '2027-01-02T00:00:00Z', pid: 'nim', secs: 5, correct: false },
  { at: 'nonsense', pid: 'nim', secs: 1, correct: true }, { at: '2027-01-02T00:00:00Z', pid: 'nim', secs: 1, correct: 'yes' }, null, 'x']);
assert.strictEqual(merged.length, 1, 'duplicates and malformed entries are dropped'); assert.strictEqual(merged[0].id, null, 'a non-uuid id is replaced');
assert.deepStrictEqual(mergeLog([], { not: 'a list' }), []);
const kept = mergeLog([], [{ id: U1, at: '2027-01-01T09:30:00Z', pid: 'nim', seed: 42, input: '2', answer: '2', correct: true, secs: 61.4, reasoning: 'r' }])[0];
assert.deepStrictEqual(kept, { id: U1, at: '2027-01-01T09:30:00.000Z', pid: 'nim', seed: 42, input: '2', answer: '2', correct: true, secs: 61, reasoning: 'r' }, 'import keeps every field');

// Private problems: built from table rows, numbered P1.. by position, malformed rows dropped, self-marked.
const { privateProblems, stageId, pressureStats } = require('./gen.js');
const priv = privateProblems([
  { id: 'b', position: 2, data: { title: 'Second', family: 'Logic', difficulty: 3, prompt: 'Q2', answer: 'A2', approach: ['s'], principle: 'p',
    chain: [{ ask: 'Final?', answer: 'Yes', why: 'w', pressure: 'hold' }, { reveal: 'New data', ask: 'Now?', answer: 'Changed', why: 'w', pressure: 'move' }, { nope: 1 }] } },
  { id: 'a', position: 1, data: { title: 'First', prompt: 'Q1', answer: 'A1' } },
  { id: 'bad', position: 0, data: { title: 'No prompt' } }, null]);
assert.deepStrictEqual(priv.map(p => [p.num, p.id]), [['P1', 'a'], ['P2', 'b']], 'ordered by position, malformed rows dropped');
assert.strictEqual(priv[1].stages, 2, 'stages without an ask are dropped');
const pg = priv[1].gen(0);
assert.ok(pg.prompt === 'Q2' && pg.shown === 'A2' && pg.check('anything') === null && pg.kind === 'self', 'self-marked with the model answer');
assert.strictEqual(priv[1].diff, 'Hard'); assert.strictEqual(priv[0].diff, 'Medium', 'missing difficulty defaults to 2');
assert.ok(!all.some(p => priv.some(q => q.num === p.num)), 'private numbers never collide with public ones');
assert.ok(stageId('live-w-perspective-xx-long-id-0123456789012345', 9).length <= 64, 'stage ids fit attempts.problem_id');
const ps = pressureStats([{ pid: 'b#1', input: 'hold', answer: 'hold' }, { pid: 'b#2', input: 'hold', answer: 'move' }, { pid: 'b#2', input: 'move', answer: 'move' },
  { pid: 'b', input: 'hold', answer: 'hold' }, { pid: 'b#3', input: 'x', answer: 'model text' }]);
assert.deepStrictEqual(ps, { hold: { right: 1, total: 1 }, move: { right: 1, total: 2 } }, 'pressure stats count only pressure stages');
assert.strictEqual(daily(all.concat(priv), '2027-01-15').problem.id, daily(all, '2027-01-15').problem.id, 'private problems never change the daily');

console.log(`OK: ${checks} generated problems verified across ${TEMPLATES.length} templates; ${graded}/${BANK.length} bank answers graded correctly (${BANK.length - graded} self-marked); ${all.length} problems in total.`);
