// Self-check: every generated answer is re-derived a different way (direct counting or Monte Carlo simulation).
// Run: node test.cjs
const { TEMPLATES, parse, isCorrect, rng } = require('./gen.js');
const assert = require('assert');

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

let checks = 0;
for (const t of TEMPLATES) {
  for (let seed = 1; seed <= 15; seed++) {
    const q = t.gen(seed);
    const again = t.gen(seed);
    assert.strictEqual(q.prompt, again.prompt, `${t.id}: same seed must give the same problem`);
    assert.ok(q.answer > 0 && q.answer <= 1, `${t.id} seed ${seed}: answer ${q.answer} is not a probability`);
    assert.ok(!/NaN|undefined/.test(q.prompt + q.solution.join(' ')), `${t.id} seed ${seed}: broken text`);
    if (t.id.startsWith('table')) {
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
const pool = all.filter(x => x.kind !== 'self' && !x.release);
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

console.log(`OK: ${checks} generated problems verified across ${TEMPLATES.length} templates; ${graded}/${BANK.length} bank answers graded correctly (${BANK.length - graded} self-marked); ${all.length} problems in total.`);
