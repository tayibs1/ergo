// Deduce v1 problem generators. Each template turns a seed into a problem whose answer is computed by the same code.
// Classic script (not an ES module) so index.html also works when opened from file://; test.cjs loads it via module.exports.
(function (root) {
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const sum = a => a.reduce((s, x) => s + x, 0);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const frac = (n, d) => { const g = gcd(n, d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
  const dec = x => String(+x.toFixed(4));
  const exact = (n, d) => `${frac(n, d)} ≈ ${dec(n / d)}`;

  // ---------- 1–2. Conditional probability from a two-way table ----------
  const BREEDS = ['Leghorn', 'Sussex', 'Orpington', 'Plymouth Rock', 'Rhode Island Red', 'Wyandotte'];
  const EGGS = [3, 4, 5, 6, 7];

  function table(seed, reverse) {
    const r = rng(seed);
    const breeds = shuffle(r, BREEDS).slice(0, 3);
    const counts = breeds.map(() => EGGS.map(() => int(r, 0, 9)));
    counts.forEach(row => { row[EGGS.length - 1] = Math.max(1, row[EGGS.length - 1]); }); // no empty row or column we divide by
    const t = int(r, 4, 6);
    const b = int(r, 0, 2);
    const hiCols = EGGS.map((e, j) => j).filter(j => EGGS[j] >= t);
    const rowHi = row => sum(hiCols.map(j => row[j]));
    const total = sum(counts.map(sum));
    const allHi = sum(counts.map(rowHi));
    const mode = reverse ? 'reverse' : pick(r, ['marginal', 'given']);
    const ev = `lays at least ${t} eggs`;
    let q, n, d, sol;
    if (mode === 'marginal') {
      q = `A hen is chosen at random from the whole flock. What is the probability she ${ev} a week?`;
      n = allHi; d = total;
      sol = [`Numerator: add every cell in the columns ${t}+ eggs, across all breeds: ${allHi}.`,
        `Denominator: every hen in the table: ${total}.`];
    } else if (mode === 'given') {
      q = `A ${breeds[b]} hen is chosen at random. What is the probability she ${ev} a week?`;
      n = rowHi(counts[b]); d = sum(counts[b]);
      sol = [`"Given ${breeds[b]}" shrinks the world to the ${breeds[b]} row: ${d} hens.`,
        `Of those, ${n} are in the ${t}+ columns.`];
    } else {
      q = `A hen chosen at random turns out to lay at least ${t} eggs a week. What is the probability she is a ${breeds[b]}?`;
      n = rowHi(counts[b]); d = allHi;
      sol = [`"Given ${t}+ eggs" shrinks the world to the ${t}+ columns: ${allHi} hens across all breeds.`,
        `Of those, ${n} are ${breeds[b]}s. Note this is P(breed | eggs), not P(eggs | breed): the denominator is the column total, not the row total.`];
    }
    return {
      params: { counts, t, b, mode, eggs: EGGS },
      prompt: `A farm counted how many eggs each hen laid last week. ${q}`,
      table: { head: ['Breed', ...EGGS.map(e => `${e} eggs`)], rows: breeds.map((name, i) => [name, ...counts[i]]) },
      answer: n / d, shown: exact(n, d),
      solution: [...sol, `P = ${n}/${d} = ${exact(n, d)}.`],
      technique: 'Conditioning = restricting the denominator. Name the "given" part first, then count inside it.',
    };
  }

  // ---------- 3. Bayes with base rates ----------
  const CONTEXTS = [
    { pop: 'patients screened', cond: 'have the disease', one: 'has the disease', test: 'The test', pos: 'tests positive' },
    { pop: 'incoming emails', cond: 'are spam', one: 'is spam', test: 'The spam filter', pos: 'is flagged' },
    { pop: 'card transactions', cond: 'are fraudulent', one: 'is fraudulent', test: 'The fraud model', pos: 'is flagged' },
  ];

  function bayesTest(seed) {
    const r = rng(seed);
    const c = pick(r, CONTEXTS);
    const p = pick(r, [0.5, 1, 2, 5, 10]); // percent
    const s = pick(r, [80, 90, 95, 99]);   // percent of true cases caught
    const f = pick(r, [1, 2, 5, 10]);      // percent of non-cases wrongly flagged
    const N = 100000;
    const sick = Math.round(N * p / 100), well = N - sick;
    const tp = Math.round(sick * s / 100), fp = Math.round(well * f / 100);
    return {
      params: { p: p / 100, s: s / 100, f: f / 100 },
      prompt: `${p}% of ${c.pop} ${c.cond}. ${c.test} catches ${s}% of those that do, and wrongly flags ${f}% of those that don't. One chosen at random ${c.pos}. What is the probability it ${c.one}?`,
      answer: tp / (tp + fp), shown: exact(tp, tp + fp),
      solution: [`Natural frequencies: imagine ${N.toLocaleString('en-GB')}. ${sick.toLocaleString('en-GB')} ${c.cond}, ${well.toLocaleString('en-GB')} don't.`,
        `True positives: ${s}% of ${sick.toLocaleString('en-GB')} = ${tp.toLocaleString('en-GB')}. False positives: ${f}% of ${well.toLocaleString('en-GB')} = ${fp.toLocaleString('en-GB')}.`,
        `P = ${tp}/(${tp} + ${fp}) = ${exact(tp, tp + fp)}.`],
      technique: 'Bayes via natural frequencies: count true and false positives in an imagined population. A low base rate means many false positives.',
    };
  }

  // ---------- 4. Bayes from a binomial run ----------
  function bayesCoin(seed) {
    const r = rng(seed);
    const N = int(r, 2, 5), m = int(r, 1, N - 1);
    const q = pick(r, [0.6, 0.7, 0.75, 0.8, 0.9]);
    const n = int(r, 3, 6), k = int(r, Math.ceil(n / 2), n);
    const lb = q ** k * (1 - q) ** (n - k), lf = 0.5 ** n;
    const ans = (m * lb) / (m * lb + (N - m) * lf);
    return {
      params: { N, m, q, n, k },
      prompt: `A bag holds ${N} coins: ${m} biased (heads with probability ${q}) and ${N - m} fair. You draw one at random, flip it ${n} times and get ${k} heads. What is the probability the coin is biased?`,
      answer: ans, shown: `≈ ${dec(ans)}`,
      solution: [`Prior: P(biased) = ${m}/${N}, P(fair) = ${N - m}/${N}.`,
        `Likelihood of exactly this run: biased ${q}^${k}·${dec(1 - q)}^${n - k} = ${dec(lb)}; fair 0.5^${n} = ${dec(lf)}. The C(${n},${k}) factor is the same for both, so it cancels.`,
        `Posterior = (${m}·${dec(lb)}) / (${m}·${dec(lb)} + ${N - m}·${dec(lf)}) ≈ ${dec(ans)}.`],
      technique: 'Posterior ∝ prior × likelihood. Constants shared by every hypothesis (like the binomial coefficient) cancel.',
    };
  }

  // ---------- 5–7. Monty Hall and mutations ----------
  function doorsFor(r, n, k) {
    const others = shuffle(r, Array.from({ length: n - 1 }, (_, i) => i + 2));
    const opened = others.slice(0, k).sort((a, b) => a - b);
    const target = others[k];
    return { opened, target };
  }
  const list = a => (a.length === 1 ? `door ${a[0]}` : `doors ${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

  function montyClassic(seed) {
    const r = rng(seed);
    const ask = pick(r, ['switch', 'stick']);
    const { opened, target } = doorsFor(r, 3, 1);
    const n = ask === 'switch' ? 2 : 1;
    return {
      params: { n: 3, k: 1, ask, informed: true },
      prompt: `Three doors: one car, two goats. You pick door 1. The host, who knows where the car is and always opens a goat door you didn't pick, opens door ${opened[0]}. What is your probability of winning the car if you ${ask === 'switch' ? `switch to door ${target}` : 'stick with door 1'}?`,
      answer: n / 3, shown: exact(n, 3),
      solution: ['Your first pick is right 1/3 of the time, and the host\'s action can\'t change that: he can always open a goat door.',
        `So sticking wins 1/3 and switching wins the remaining 2/3. Answer: ${exact(n, 3)}.`],
      technique: 'Ask what the host\'s action tells you. A forced, informed reveal leaves your original door\'s probability unchanged.',
    };
  }

  function montyN(seed) {
    const r = rng(seed);
    const n = int(r, 4, 8), k = int(r, 1, n - 2);
    const { opened, target } = doorsFor(r, n, k);
    const num = n - 1, den = n * (n - 1 - k);
    return {
      params: { n, k, informed: true },
      prompt: `${n} doors: one car, the rest goats. You pick door 1. The host, who knows where the car is, opens ${list(opened)}, all goats. You switch to door ${target}. What is your probability of winning?`,
      answer: num / den, shown: exact(num, den),
      solution: [`Door 1 still wins with probability 1/${n}; the informed host can always reveal goats.`,
        `The other ${n - 1}/${n} is shared equally by the ${n - 1 - k} unopened doors you didn't pick.`,
        `P = (${n - 1}/${n}) / ${n - 1 - k} = ${exact(num, den)}.`],
      technique: 'Your door keeps its prior; the rest of the probability spreads evenly over the doors still closed.',
    };
  }

  function montyBlind(seed) {
    const r = rng(seed);
    const n = int(r, 3, 6), k = int(r, 1, n - 2);
    const { opened, target } = doorsFor(r, n, k);
    return {
      params: { n, k, informed: false },
      prompt: `${n} doors: one car, the rest goats. You pick door 1. This host does NOT know where the car is: he opens ${k === 1 ? 'one of the other doors' : `${k} of the other doors`} at random (${list(opened)}), and by luck ${k === 1 ? 'it shows a goat' : 'they all show goats'}. You switch to door ${target}. What is your probability of winning?`,
      answer: 1 / (n - k), shown: exact(1, n - k),
      solution: ['A random reveal treats your door and the others the same way, so it carries no information that favours any closed door.',
        `Given the reveal showed only goats, the car is equally likely to be behind any of the ${n - k} closed doors, yours included.`,
        `P = ${exact(1, n - k)}. Switching neither helps nor hurts.`],
      technique: 'What matters is the process that produced the evidence, not the evidence alone. Same goats, different host, different answer.',
    };
  }

  const TEMPLATES = [
    { num: 1, id: 'table-cond', title: 'Hens and Eggs', topic: 'Probability tables', diff: 'Easy', target: 90, gen: s => table(s, false) },
    { num: 2, id: 'table-reverse', title: 'Which Breed Was It?', topic: 'Probability tables', diff: 'Medium', target: 120, gen: s => table(s, true) },
    { num: 3, id: 'bayes-test', title: 'Positive Result', topic: 'Bayes', diff: 'Medium', target: 120, gen: bayesTest },
    { num: 4, id: 'bayes-coin', title: 'Which Coin?', topic: 'Bayes', diff: 'Hard', target: 180, gen: bayesCoin },
    { num: 5, id: 'monty-classic', title: 'Monty Hall', topic: 'Classic puzzles', diff: 'Easy', target: 60, gen: montyClassic },
    { num: 6, id: 'monty-n', title: 'Monty Hall With n Doors', topic: 'Classic puzzles', diff: 'Medium', target: 120, gen: montyN },
    { num: 7, id: 'monty-blind', title: 'The Host Who Doesn\'t Know', topic: 'Classic puzzles', diff: 'Hard', target: 120, gen: montyBlind },
  ];

  // Accepts "2/3", "0.667", "66.7%". Two decimal places is enough to be marked correct.
  function parse(s) {
    s = String(s).replace(/\s+/g, '');
    let m;
    if ((m = s.match(/^(\d*\.?\d+)\/(\d*\.?\d+)$/))) return +m[2] ? +m[1] / +m[2] : NaN;
    if ((m = s.match(/^(\d*\.?\d+)%$/))) return +m[1] / 100;
    return /^\d*\.?\d+$/.test(s) ? +s : NaN;
  }
  const isCorrect = (s, ans) => Math.abs(parse(s) - ans) <= 0.005 + 1e-9;

  // ---------- Fixed problems from the verified bank (bank.js, built by build/build.py) ----------
  const CATS = { quant: 'Quantitative', logic: 'Deductive logic', algos: 'Algorithms', ml: 'ML and evaluation', code: 'Programming', fermi: 'Estimation' };
  const norm = v => String(v).trim().toLowerCase().replace(/[\s,£$%]/g, '');
  // Same grading rules as the original Drill Trainer. null = self-marked.
  function bankCheck(q, raw) {
    if (q.type === 'mc') return raw === q.opts[q.a];
    if (q.type === 'num') { const n = parseFloat(String(raw).replace(/[\s,£$%]/g, '')); return !isNaN(n) && Math.abs(n - q.a) <= q.tol + 1e-9; }
    if (q.type === 'text') return (q.alts && q.alts.length ? q.alts : [q.a]).some(x => norm(x) === norm(raw));
    return null;
  }
  const short = s => { s = s.split('\n')[0]; return s.length > 64 ? s.slice(0, 61).replace(/\s+\S*$/, '') + '…' : s; };

  // Generated templates first (#1–7), then the bank (#8 onward). Every problem's gen(seed) returns a check(raw).
  function allProblems(bank) {
    const gen = TEMPLATES.map(t => ({ ...t, gen: s => { const p = t.gen(s); return { ...p, check: raw => isCorrect(raw, p.answer) }; } }));
    const fixed = (bank || []).map((q, i) => ({
      num: TEMPLATES.length + 1 + i, id: q.id, title: short(q.q), topic: CATS[q.cat] || q.cat, fixed: true,
      diff: q.secs <= 60 ? 'Easy' : q.secs <= 120 ? 'Medium' : 'Hard', // shortcut: difficulty from target time, switch to measured solve rates (roadmap phase 1)
      target: q.secs,
      gen: () => ({ prompt: q.q, options: q.type === 'mc' ? q.opts : null, kind: q.type, check: raw => bankCheck(q, raw),
        shown: q.disp, solution: q.w.split('\n').filter(Boolean), technique: q.tech }),
    }));
    return gen.concat(fixed);
  }

  const api = { rng, TEMPLATES, parse, isCorrect, bankCheck, allProblems };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Deduce = api;
})(this);
