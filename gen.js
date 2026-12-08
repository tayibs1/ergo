// Ergo problem generators. Each template turns a seed into a problem whose answer is computed by the same code.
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
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const frac = (n, d) => { const g = gcd(n, d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
  const dec = x => String(+x.toFixed(4));
  const exact = (n, d) => `${frac(n, d)} ≈ ${dec(n / d)}`;

  // ---------- 1–2. Conditional probability from a two-way table ----------
  // Names start with a consonant so "a <name> <item>" reads correctly.
  const SCENES = [
    { intro: 'An online shop logged how many days each parcel took to arrive last month, by courier.', row: 'Courier', item: 'parcel',
      names: ['Swiftly', 'Parcelo', 'RoadRun', 'Boxwise', 'Nextday', 'Dropit'], vals: [1, 2, 3, 4, 5], unit: 'days', ev: t => `took at least ${t} days to arrive` },
    { intro: 'A help desk logged how many hours each ticket took to resolve last week, by team.', row: 'Team', item: 'ticket',
      names: ['Billing', 'Refunds', 'Shipping', 'Delivery', 'Login', 'Payments'], vals: [1, 2, 3, 4, 5], unit: 'hours', ev: t => `took at least ${t} hours to resolve` },
    { intro: 'A garden centre counted how many flowers each plant produced this season, by variety.', row: 'Variety', item: 'plant',
      names: ['Begonia', 'Petunia', 'Marigold', 'Geranium', 'Zinnia', 'Pansy'], vals: [3, 4, 5, 6, 7], unit: 'flowers', ev: t => `produced at least ${t} flowers` },
  ];

  function table(seed, reverse) {
    const r = rng(seed);
    const sc = pick(r, SCENES), vals = sc.vals, item = sc.item, row = sc.row.toLowerCase();
    const names = shuffle(r, sc.names).slice(0, 3);
    const counts = names.map(() => vals.map(() => int(r, 0, 9)));
    counts.forEach(rw => { rw[vals.length - 1] = Math.max(1, rw[vals.length - 1]); }); // no empty row or column we divide by
    const t = vals[int(r, 1, 3)];
    const b = int(r, 0, 2);
    const hiCols = vals.map((v, j) => j).filter(j => vals[j] >= t);
    const rowHi = rw => sum(hiCols.map(j => rw[j]));
    const total = sum(counts.map(sum));
    const allHi = sum(counts.map(rowHi));
    const mode = reverse ? 'reverse' : pick(r, ['marginal', 'given']);
    const ev = sc.ev(t), cols = `${t}+ ${sc.unit} columns`;
    let q, n, d, sol;
    if (mode === 'marginal') {
      q = `A ${item} is chosen at random from the whole table. What is the probability it ${ev}?`;
      n = allHi; d = total;
      sol = [`Numerator: add every cell in the ${cols}, across every ${row}: ${allHi}.`,
        `Denominator: every ${item} in the table: ${total}.`];
    } else if (mode === 'given') {
      q = `A ${names[b]} ${item} is chosen at random. What is the probability it ${ev}?`;
      n = rowHi(counts[b]); d = sum(counts[b]);
      sol = [`"Given ${names[b]}" shrinks the world to the ${names[b]} row: ${d} ${item}s.`,
        `Of those, ${n} are in the ${cols}.`];
    } else {
      q = `A ${item} chosen at random ${ev}. What is the probability it was a ${names[b]} ${item}?`;
      n = rowHi(counts[b]); d = allHi;
      sol = [`"Given it ${ev}" shrinks the world to the ${cols}: ${allHi} ${item}s across every ${row}.`,
        `Of those, ${n} are ${names[b]}. Note this is P(${row} | outcome), not P(outcome | ${row}): the denominator is the column total, not the row total.`];
    }
    return {
      params: { counts, t, b, mode, vals },
      prompt: `${sc.intro} ${q}`,
      table: { head: [sc.row, ...vals.map(v => `${v} ${v === 1 ? sc.unit.slice(0, -1) : sc.unit}`)], rows: names.map((name, i) => [name, ...counts[i]]) },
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

  // ---------- 126. Expected value of a dice game ----------
  function evDice(seed) {
    const r = rng(seed);
    const two = r() < 0.5, c = int(r, 1, 4);
    let a, t, n, d, q, sol, fee = 0;
    if (!two) {
      a = int(r, 1, 3); t = int(r, 3, 5);
      const wins = []; for (let f = t; f <= 6; f++) wins.push(f);
      const pay = a * sum(wins);
      fee = int(r, Math.max(1, Math.floor(pay / 6) - 1), Math.ceil(pay / 6) + 1); // near break-even, so the sign isn't obvious
      n = pay - 6 * fee; d = 6;
      q = `It costs £${fee} to play. Roll one fair die: if it shows ${t} or more, you win £${a} for every pip (a 6 pays £${6 * a}). Otherwise you win nothing.`;
      sol = ['Each face has probability 1/6, so add up what each face pays and divide by 6.',
        `Winning faces ${wins.join(', ')} pay £${wins.map(f => a * f).join(' + £')} = £${pay}, so the expected winnings are ${pay}/6 = ${exact(pay, 6)}.`,
        `Take off the £${fee} fee: EV = ${exact(pay, 6).split(' ')[0]} − ${fee} = ${exact(n, d)}.`];
    } else {
      a = int(r, 2, 6); t = int(r, 7, 10);
      let w = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) w += i + j >= t;
      n = a * w - c * (36 - w); d = 36;
      q = `Roll two fair dice. If the total is ${t} or more, you win £${a}. Otherwise you pay £${c}.`;
      sol = [`Totals 7, 8, 9, 10, 11, 12 come up 6, 5, 4, 3, 2, 1 ways out of 36. So a total of ${t} or more happens ${w} ways.`,
        `EV = P(win)·£${a} − P(lose)·£${c} = (${w}·${a} − ${36 - w}·${c})/36.`,
        `= ${exact(n, d)}.`];
    }
    return {
      params: { two, a, c, t, fee },
      prompt: `${q} What is your expected profit per game, in £? Give it to two decimal places (negative if you lose on average).`,
      answer: n / d, shown: exact(n, d),
      solution: [...sol, n > 0 ? 'Positive: on average you gain, so the game is worth playing.' : n < 0 ? 'Negative: on average you lose, so decline.' : 'Exactly zero: a fair game.'],
      technique: 'Expected value = sum over outcomes of probability × payoff. Count losses as negative payoffs.',
    };
  }

  // ---------- 127. Linearity of expectation: empty boxes ----------
  const BOXES = [
    { what: 'customers', verb: 'picks one of', where: 'checkout lanes', one: 'lane', none: 'lanes nobody uses' },
    { what: 'requests', verb: 'is sent to one of', where: 'servers', one: 'server', none: 'servers that get no requests' },
    { what: 'balls', verb: 'lands in one of', where: 'boxes', one: 'box', none: 'empty boxes' },
  ];
  function emptyBoxes(seed) {
    const r = rng(seed), b = pick(r, BOXES);
    const m = int(r, 3, 8), n = int(r, 4, 12);
    const pe = ((m - 1) / m) ** n, ans = m * pe;
    return {
      params: { m, n },
      prompt: `${n} ${b.what}: each independently ${b.verb} ${m} ${b.where}, chosen uniformly at random. What is the expected number of ${b.none}? Give your answer to two decimal places.`,
      answer: ans, shown: `≈ ${dec(ans)}`,
      solution: [`Give each ${b.one} an indicator: 1 if it ends up unused, 0 otherwise. The answer is the sum of their expectations.`,
        `A given ${b.one} is missed by one of the ${b.what} with probability ${m - 1}/${m}, and by all ${n} with probability (${m - 1}/${m})^${n} ≈ ${+pe.toPrecision(4)}.`,
        `Expected number = ${m} × (${m - 1}/${m})^${n} ≈ ${dec(ans)}. Linearity holds even though the ${b.where} are not independent of each other.`],
      technique: 'Linearity of expectation: split a count into 0/1 indicators and add their probabilities. No independence needed.',
    };
  }

  // ---------- 128. Combinatorics: choosing a group ----------
  const GROUPS = [['engineers', 'designers'], ['juniors', 'seniors'], ['red marbles', 'blue marbles'], ['analysts', 'developers']];
  const choose = (n, k) => { if (k < 0 || k > n) return 0; let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return Math.round(x); };
  function group(seed) {
    const r = rng(seed), [A, B] = pick(r, GROUPS);
    const a = int(r, 3, 6), b = int(r, 3, 6), k = int(r, 3, 5), N = a + b, tot = choose(N, k);
    let mode, j, n, ask, sol;
    if (b >= k && r() < 0.35) {
      mode = 'atleast'; j = 1; n = tot - choose(b, k);
      ask = `at least one of them is one of the ${A}`;
      sol = [`Complement: P(at least one) = 1 − P(none). "None" means all ${k} come from the ${b} ${B}: C(${b},${k}) = ${choose(b, k)} ways.`,
        `All sets of ${k}: C(${N},${k}) = ${tot}.`, `P = 1 − ${choose(b, k)}/${tot} = ${exact(n, tot)}.`];
    } else {
      mode = 'exact'; j = int(r, Math.max(1, k - b), Math.min(a, k - 1)); n = choose(a, j) * choose(b, k - j);
      ask = `exactly ${j} of them ${j === 1 ? 'is one of the' : 'are'} ${A}`;
      sol = [`All sets of ${k} from ${N}: C(${N},${k}) = ${tot}.`,
        `Sets with exactly ${j} of the ${A}: choose those, C(${a},${j}) = ${choose(a, j)}, times the rest from the ${B}, C(${b},${k - j}) = ${choose(b, k - j)}. That gives ${n}.`,
        `P = ${n}/${tot}${frac(n, tot) === `${n}/${tot}` ? '' : ` = ${frac(n, tot)}`} ≈ ${dec(n / tot)}.`];
    }
    return {
      params: { a, b, k, mode, j },
      prompt: `A group has ${a} ${A} and ${b} ${B}. ${k} of them are chosen at random, with every set of ${k} equally likely. What is the probability that ${ask}?`,
      answer: n / tot, shown: exact(n, tot),
      solution: sol,
      technique: 'Count favourable sets over all sets with C(n,k). For "at least one", count the complement.',
    };
  }

  // ---------- 129. Mean, median, standard deviation ----------
  function spread(seed) {
    const r = rng(seed);
    const n = int(r, 5, 8), xs = Array.from({ length: n }, () => int(r, 1, 20));
    const mode = pick(r, ['mean', 'median', 'sd']);
    const s = xs.slice().sort((x, y) => x - y), tot = sum(xs), mean = tot / n;
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const sq = sum(xs.map(x => x * x)), v = Math.max(0, sq / n - mean * mean), sd = Math.sqrt(v);
    const ans = { mean, median: med, sd }[mode];
    const label = { mean: 'mean', median: 'median', sd: 'standard deviation (population: divide by n, not n − 1)' }[mode];
    const sol = {
      mean: [`Sum = ${tot}, n = ${n}.`, `Mean = ${tot}/${n} = ${dec(mean)}.`],
      median: [`Sort: ${s.join(', ')}.`, n % 2 ? `n = ${n} is odd, so the median is the middle value: ${med}.`
        : `n = ${n} is even, so the median is the average of the two middle values: (${s[n / 2 - 1]} + ${s[n / 2]})/2 = ${med}.`],
      sd: [`Mean = ${tot}/${n} = ${dec(mean)}.`, `Mean of the squares = ${sq}/${n} = ${dec(sq / n)}.`,
        `Variance = mean of squares − mean² = ${dec(v)}.`, `SD = √${dec(v)} ≈ ${dec(sd)}.`],
    }[mode];
    return {
      params: { xs, mode },
      prompt: `Data: ${xs.join(', ')}. What is the ${label}? Give your answer to two decimal places.`,
      answer: ans, shown: dec(ans),
      solution: sol,
      technique: mode === 'median' ? 'Median: sort first. With an even count, average the two middle values.'
        : mode === 'sd' ? 'Variance = mean of the squares − square of the mean. SD is its square root.'
          : 'Mean = sum ÷ count. Add in pairs that make round numbers to go faster.',
    };
  }

  // ---------- 130. Trace code by hand ----------
  const OPS = [['x + i', 'x - C'], ['x ^ i', 'x + C'], ['x + i', 'x * 2'], ['x ^ i', 'x ^ C'], ['x + 2 * i', 'x - 1'], ['x - i', 'x + C']];
  const step = (expr, x, i, c) => ({ 'x + i': x + i, 'x - i': x - i, 'x ^ i': x ^ i, 'x + 2 * i': x + 2 * i,
    'x - C': x - c, 'x + C': x + c, 'x * 2': x * 2, 'x ^ C': x ^ c, 'x - 1': x - 1 })[expr];
  function trace(seed) {
    const r = rng(seed), [o1, o2] = pick(r, OPS);
    const c = int(r, 1, 5), x0 = int(r, 0, 9), lo = int(r, 0, 3), hi = lo + int(r, 5, 8), k = int(r, 2, 4), rem = int(r, 0, k - 1);
    const code = [`x = ${x0}`, `for i in range(${lo}, ${hi}):`, `    if i % ${k} == ${rem}:`, `        x = ${o1.replace('C', c)}`,
      '    else:', `        x = ${o2.replace('C', c)}`, 'print(x)'].join('\n');
    let x = x0; const rows = [];
    for (let i = lo; i < hi; i++) { const hit = i % k === rem; x = step(hit ? o1 : o2, x, i, c); rows.push(`i = ${i}: ${hit ? 'if' : 'else'} branch, x = ${x}.`); }
    const xor = /\^/.test(o1 + o2);
    return {
      params: { code }, code,
      prompt: 'What does this Python code print?',
      answer: x, shown: String(x),
      solution: [`range(${lo}, ${hi}) runs i = ${lo} to ${hi - 1}: the end is excluded, so ${hi - lo} passes. Start with x = ${x0}.`, ...rows,
        ...(xor ? ['^ is bitwise XOR: compare the numbers bit by bit, 1 where they differ. For example 5 ^ 3 = 101 ^ 011 = 110 = 6.'] : []),
        `It prints ${x}.`],
      technique: 'Trace with a table: one row per pass, one column per variable. Check the loop bounds first: range excludes its end.',
    };
  }

  // ---------- 131. Nim: count the winning moves ----------
  function nim(seed) {
    const r = rng(seed), k = int(r, 3, 4);
    let piles, X;
    do { piles = Array.from({ length: k }, () => int(r, 1, k === 3 ? 7 : 5)); X = piles.reduce((s, p) => s ^ p, 0); } while (X === 0 && r() < 0.8);
    const wins = piles.map((p, i) => ({ i, p, to: p ^ X })).filter(m => X && m.to < m.p);
    const bin = p => p.toString(2).padStart(3, '0');
    return {
      params: { piles },
      prompt: `${k} piles of stones: ${piles.join(', ')}. Two players take turns. On your turn you remove any number of stones (at least one) from a single pile. Whoever takes the last stone wins. You move first. How many different first moves guarantee you a win with perfect play? Taking from a different pile, or a different number of stones, counts as a different move.`,
      answer: wins.length, shown: String(wins.length),
      solution: [`Write the piles in binary: ${piles.map(bin).join(', ')}. Their XOR (the nim-sum) is ${bin(X)} = ${X}.`,
        X ? `A move wins exactly when it leaves a nim-sum of 0. For a pile of p that means reducing it to p XOR ${X}, which is only possible if that is smaller than p. So each pile gives at most one winning move.`
          : 'The nim-sum is already 0. Any move makes it non-zero, and your opponent can always reply to bring it back to 0. No first move wins.',
        ...wins.map(m => `Pile ${m.i + 1}: ${m.p} XOR ${X} = ${m.to} < ${m.p}, so take ${m.p - m.to}.`),
        `Answer: ${wins.length}.`],
      technique: 'Nim: XOR the pile sizes. Zero means the player to move loses. Otherwise, move so the XOR becomes zero.',
    };
  }

  // ---------- 132. Growth with churn ----------
  function churn(seed) {
    const r = rng(seed);
    const S = 100 * int(r, 10, 50), G = 10 * int(r, 10, 50), c = pick(r, [2, 3, 4, 5, 8, 10]), m = int(r, 3, 12);
    const keep = 1 - c / 100, star = G / (c / 100), gap = (S - star) * keep ** m, ans = star + gap;
    const first = []; let s = S; for (let i = 0; i < Math.min(3, m); i++) { s = s * keep + G; first.push(dec(s)); }
    return {
      params: { S, G, c, m },
      prompt: `A subscription app has ${S.toLocaleString('en-GB')} subscribers. Each month, ${c}% of the subscribers it had at the start of that month cancel, and ${G} new people subscribe. How many subscribers will it have after ${m} months? Round to the nearest whole number.`,
      answer: ans, shown: String(Math.round(ans)),
      solution: [`Each month: next = this × ${keep} + ${G}.`,
        `Steady state: the level where ${c}% of it equals ${G}, so ${G}/${c / 100} = ${dec(star)}.`,
        `The gap to the steady state shrinks by a factor of ${keep} every month: (${S} − ${dec(star)}) × ${keep}^${m} = ${dec(gap)}.`,
        `Subscribers = ${dec(star)} + ${dec(gap)} ≈ ${Math.round(ans)}. Month by month the first values are ${first.join(', ')}…`],
      technique: 'Constant inflow with proportional outflow settles at inflow ÷ rate. The gap to that level shrinks geometrically.',
    };
  }

  const U = {
    ev: 'Expected-value games are a staple of quant and trading interviews, and the same sum drives pricing, risk and A/B-test decisions.',
    lin: 'Linearity of expectation is a favourite in quant and data science interviews because it turns a hard counting problem into a one-liner.',
    comb: 'Counting sets with C(n,k) underpins probability rounds in quant, data and software interviews, and sampling questions at work.',
    stats: 'Summary statistics by hand are common in numerical tests and data analyst screens, and spotting the wrong one is a daily analytics skill.',
    code: 'Predicting what code outputs is a frequent online-assessment format for software roles. It tests exact tracing, not skimming.',
    game: 'Small strategy games test whether you can find an invariant instead of searching every line. They appear in quant and puzzle rounds.',
    growth: 'Growth-with-churn arithmetic comes up in product, consulting and analyst cases, and in any subscription business.',
    table: 'Reading conditional probabilities off a table is a staple of numerical reasoning tests and data science screens. The usual trap is dividing by the wrong total.',
    bayes: 'Base-rate questions come up in data science, ML and quant interviews, and in any job that acts on alerts: screening tests, spam filters, fraud models.',
    coin: 'Updating a belief from evidence is the core of probability rounds for quant and data roles, and of everyday A/B-test and model-evaluation work.',
    monty: 'Classic puzzles and their twists are popular in live problem-solving rounds. Interviewers change one condition to see whether you reason or recall.',
  };
  const TEMPLATES = [
    { num: 1, id: 'table-cond', title: 'Read the Table', topic: 'Probability tables', diff: 'Easy', target: 90, uses: U.table, gen: s => table(s, false) },
    { num: 2, id: 'table-reverse', title: 'Reverse the Condition', topic: 'Probability tables', diff: 'Medium', target: 120, uses: U.table, gen: s => table(s, true) },
    { num: 3, id: 'bayes-test', title: 'Positive Result', topic: 'Bayes', diff: 'Medium', target: 120, uses: U.bayes, gen: bayesTest },
    { num: 4, id: 'bayes-coin', title: 'Which Coin?', topic: 'Bayes', diff: 'Hard', target: 180, uses: U.coin, gen: bayesCoin },
    { num: 5, id: 'monty-classic', title: 'Monty Hall', topic: 'Classic puzzles', diff: 'Easy', target: 60, uses: U.monty, gen: montyClassic },
    { num: 6, id: 'monty-n', title: 'Monty Hall With n Doors', topic: 'Classic puzzles', diff: 'Medium', target: 120, uses: U.monty, gen: montyN },
    { num: 7, id: 'monty-blind', title: 'The Host Who Doesn\'t Know', topic: 'Classic puzzles', diff: 'Hard', target: 120, uses: U.monty, gen: montyBlind },
    // Added after launch: numbered after the bank so existing links keep their numbers, and kept out of the daily
    // launch set (`added`) so past dailies and streaks don't change. tol = how far an answer may be from the exact value.
    { num: 126, id: 'ev-dice', title: 'Is the Game Worth Playing?', topic: 'Expected value', diff: 'Medium', target: 120, uses: U.ev, added: '2026-12-08', hint: 'e.g. 1.25 or -0.5', gen: evDice },
    { num: 127, id: 'ev-empty', title: 'Nobody Picks It', topic: 'Expected value', diff: 'Hard', target: 180, uses: U.lin, added: '2026-12-08', hint: 'e.g. 2.41', gen: emptyBoxes },
    { num: 128, id: 'comb-group', title: 'Choose a Group', topic: 'Combinatorics', diff: 'Medium', target: 150, uses: U.comb, added: '2026-12-08', gen: group },
    { num: 129, id: 'stats-spread', title: 'Mean, Median, Spread', topic: 'Statistics', diff: 'Easy', target: 90, uses: U.stats, added: '2026-12-08', hint: 'e.g. 7.25', gen: spread },
    { num: 130, id: 'code-trace', title: 'What Does It Print?', topic: 'Programming', diff: 'Medium', target: 120, uses: U.code, added: '2026-12-08', tol: 0, hint: 'e.g. 42', gen: trace },
    { num: 131, id: 'nim', title: 'The Winning Move', topic: 'Game theory', diff: 'Hard', target: 240, uses: U.game, added: '2026-12-08', tol: 0, hint: 'e.g. 2', gen: nim },
    { num: 132, id: 'churn', title: 'Subscribers After Churn', topic: 'Quantitative', diff: 'Medium', target: 180, uses: U.growth, added: '2026-12-08', tol: 1, hint: 'e.g. 4210', gen: churn },
  ];

  // Accepts "2/3", "0.667", "66.7%", "-1.5", "£1.25", "4,210". Two decimal places is enough to be marked correct.
  function parse(s) {
    s = String(s).replace(/[\s,£$]+/g, '');
    let m;
    if ((m = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/))) return +m[2] ? +m[1] / +m[2] : NaN;
    if ((m = s.match(/^(-?\d*\.?\d+)%$/))) return +m[1] / 100;
    return /^-?\d*\.?\d+$/.test(s) ? +s : NaN;
  }
  const isCorrect = (s, ans, tol = 0.005) => Math.abs(parse(s) - ans) <= tol + 1e-9;

  // ---------- Fixed problems from the verified bank (bank.js, built by build/build.py) ----------
  const CATS = { quant: 'Quantitative', logic: 'Deductive logic', algos: 'Algorithms', ml: 'ML and evaluation', code: 'Programming', fermi: 'Estimation' };
  // Where each kind of problem shows up. Generic on purpose: no company names, no claims about any specific test.
  const USES = {
    quant: 'Rates, percentages and averages appear in numerical reasoning tests, consulting cases and analyst screens, usually against the clock.',
    logic: 'Deductive puzzles are common in logic tests and live reasoning rounds. They show whether you can hold several constraints and check every case.',
    algos: 'Tracing an algorithm by hand is a common software interview step, and it is how you debug without a computer.',
    ml: 'Evaluation and data-leakage questions come up in ML engineer and data scientist interviews, and in real model reviews.',
    code: 'Predicting what code outputs is a frequent online-assessment format for software roles. It tests exact tracing, not skimming.',
    fermi: 'Estimation questions are used in consulting, product and engineering interviews to see how you structure an unknown.',
  };
  const norm = v => String(v).trim().toLowerCase().replace(/[\s,£$%]/g, '');
  // Same grading rules as the original Drill Trainer. null = self-marked.
  function bankCheck(q, raw) {
    if (q.type === 'mc') return raw === q.opts[q.a];
    if (q.type === 'num') { const n = parseFloat(String(raw).replace(/[\s,£$%]/g, '')); return !isNaN(n) && Math.abs(n - q.a) <= q.tol + 1e-9; }
    if (q.type === 'text') return (q.alts && q.alts.length ? q.alts : [q.a]).some(x => norm(x) === norm(raw));
    return null;
  }
  const short = s => { s = s.split('\n')[0]; return s.length > 64 ? s.slice(0, 61).replace(/\s+\S*$/, '') + '…' : s; };

  // Every problem's gen(seed) returns a check(raw). Templates keep the numbers they were given; the bank takes the
  // free numbers in order (#8–125 at launch), so a new bank problem never takes a template's number. Sorted by number.
  function allProblems(bank) {
    const gen = TEMPLATES.map(t => ({ ...t, kind: 'num', release: null, gen: s => { const p = t.gen(s); return { ...p, check: raw => isCorrect(raw, p.answer, t.tol) }; } }));
    const taken = new Set(TEMPLATES.map(t => t.num));
    let free = 0;
    const nextNum = () => { do free++; while (taken.has(free)); return free; };
    const fixed = (bank || []).map(q => ({
      num: nextNum(), id: q.id, title: short(q.q), topic: CATS[q.cat] || q.cat, fixed: true,
      diff: q.secs <= 60 ? 'Easy' : q.secs <= 120 ? 'Medium' : 'Hard', // shortcut: difficulty from target time, switch to measured solve rates (roadmap phase 1)
      target: q.secs, kind: q.type, release: q.release || null, uses: q.uses || USES[q.cat] || '', text: q.q,
      gen: () => ({ prompt: q.q, table: q.table || null, options: q.type === 'mc' ? q.opts : null, kind: q.type, check: raw => bankCheck(q, raw),
        shown: q.disp, solution: q.w.split('\n').filter(Boolean), technique: q.tech }),
    }));
    return gen.concat(fixed).sort((a, b) => a.num - b.num);
  }

  // ---------- Daily problem and streak (all days are UTC) ----------
  const DAY = 86400000;
  const utcDay = d => new Date(d).toISOString().slice(0, 10);
  const prevDay = day => utcDay(Date.parse(day + 'T00:00:00Z') - DAY);
  const nextReset = now => Date.parse(utcDay(now) + 'T00:00:00Z') + DAY;

  // A problem released today is the daily. Otherwise pick from the launch set (problems with no release date, auto-graded),
  // in a fixed shuffled order per cycle, so every problem appears once before any repeats. The launch set never changes,
  // so past dailies (and streaks) stay the same when new problems are added.
  function daily(problems, day) {
    const seed = +day.replace(/-/g, '');
    let p = problems.find(x => x.release === day);
    if (!p) {
      const pool = problems.filter(x => !x.release && !x.added && x.kind !== 'self');
      const n = Math.floor(Date.parse(day + 'T00:00:00Z') / DAY);
      p = shuffle(rng(1000 + Math.floor(n / pool.length)), pool)[n % pool.length];
    }
    return { problem: p, seed: p.fixed ? 0 : seed, day };
  }

  // Days in a row with a committed answer to that day's daily. Today not done yet doesn't break it.
  function streak(log, problems, today) {
    const done = new Set(log.filter(e => !isNaN(Date.parse(e.at))).map(e => `${utcDay(e.at)}|${e.pid}|${e.seed}`));
    const did = day => { const d = daily(problems, day); return done.has(`${day}|${d.problem.id}|${d.seed}`); };
    let day = did(today) ? today : prevDay(today), n = 0;
    while (did(day)) { n++; day = prevDay(day); }
    return n;
  }

  // ---------- Tracks: curated sequences, easiest first ----------
  // `ids` are placed first in the order given; bank problems matching `more` follow, sorted by target time.
  const PROB_RE = /probab|chance|odds|at random|randomly/i;
  const TRACKS = [
    { id: 'probability', title: 'Probability fundamentals', blurb: 'Read a table, condition correctly, count sets, update with Bayes, then the Monty Hall twists.',
      ids: ['table-cond', 'table-reverse', 'comb-group', 'bayes-test', 'monty-classic', 'monty-n', 'monty-blind', 'bayes-coin'],
      more: p => p.topic === 'Quantitative' && PROB_RE.test(p.text) && !/expected/i.test(p.text) },
    { id: 'expectation', title: 'Expected value and games', blurb: 'Price a game, use linearity, and find the winning move instead of searching.',
      ids: ['ev-dice', 'ev-empty', 'nim'], more: p => /expected|players alternate|take turns|whoever/i.test(p.text) },
    { id: 'numbers', title: 'Numbers under time pressure', blurb: 'Percentages, rates, averages and growth: the arithmetic of numerical tests and cases.',
      ids: ['stats-spread', 'churn'], more: p => p.topic === 'Quantitative' && !PROB_RE.test(p.text) && !/expected/i.test(p.text) },
    { id: 'code', title: 'Trace code by hand', blurb: 'Predict output exactly and run algorithms on paper, the way online assessments ask.',
      ids: ['code-trace'], more: p => (p.topic === 'Programming' || p.topic === 'Algorithms') && !/expected|players alternate/i.test(p.text) },
    { id: 'logic', title: 'Logic puzzles 0→1', blurb: 'Hold several constraints at once and check every case.', more: p => p.topic === 'Deductive logic' },
    { id: 'estimation', title: 'Estimation', blurb: 'Structure an unknown: state assumptions, chain factors, sanity-check.', more: p => p.topic === 'Estimation' },
    { id: 'ml', title: 'ML and evaluation', blurb: 'Metrics, leakage and evaluation traps from ML and data science interviews.', more: p => p.topic === 'ML and evaluation' },
  ];
  function trackProblems(tr, problems) {
    const head = (tr.ids || []).map(id => problems.find(p => p.id === id)).filter(Boolean);
    const rest = problems.filter(p => p.fixed && tr.more && tr.more(p) && !head.includes(p)).sort((a, b) => a.target - b.target || a.num - b.num);
    return head.concat(rest);
  }

  // ---------- Spaced repetition, worked out from the attempt log (so it syncs with accounts for free) ----------
  // Leitner boxes. Right within 2× target time moves a problem up a box (once per day); wrong or skipped sends it back
  // to box 0; right but slow keeps its box. A generated problem is reviewed with fresh numbers, so the method is what's tested.
  const INTERVALS = [1, 3, 7, 14, 30, 60]; // days until due, by box
  function schedule(log, problems) {
    const byId = new Map(problems.map(p => [p.id, p])), per = new Map();
    const entries = log.filter(e => byId.has(e.pid) && (e.correct === true || e.correct === false) && !isNaN(Date.parse(e.at)));
    entries.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    for (const e of entries) {
      const p = byId.get(e.pid), day = utcDay(e.at), s = per.get(e.pid) || { box: 0, last: null, upOn: null };
      if (!e.correct) { s.box = 0; s.upOn = null; }
      else if (e.secs <= 2 * p.target && s.upOn !== day) { s.box = Math.min(s.box + 1, INTERVALS.length - 1); s.upOn = day; }
      s.last = day; per.set(e.pid, s);
    }
    return [...per].map(([pid, s]) => ({ problem: byId.get(pid), box: s.box, last: s.last, due: utcDay(Date.parse(s.last + 'T00:00:00Z') + INTERVALS[s.box] * DAY) }))
      .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.box - b.box || byNum(a.problem, b.problem)));
  }
  const due = (log, problems, today) => schedule(log, problems).filter(x => x.due <= today);

  // ---------- Progress: per-topic profile and weekly pace ----------
  // Pace = time taken ÷ target time on correct answers, so problems of different length compare. 1.0 = on target.
  const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  // Public numbers sort numerically; private ones (P1, P2…) after them, in order.
  const byNum = (a, b) => String(a.num).localeCompare(String(b.num), 'en', { numeric: true });
  function profile(log, problems) {
    const byId = new Map(problems.map(p => [p.id, p])), rows = new Map();
    for (const e of log) {
      const p = byId.get(e.pid); if (!p || e.correct === null || e.correct === undefined) continue;
      const r = rows.get(p.topic) || { topic: p.topic, attempts: 0, correct: 0, paces: [] };
      r.attempts++; if (e.correct) { r.correct++; r.paces.push(e.secs / p.target); }
      rows.set(p.topic, r);
    }
    return [...rows.values()].map(r => ({ topic: r.topic, attempts: r.attempts, correct: r.correct, acc: r.correct / r.attempts, pace: median(r.paces) }))
      .sort((a, b) => a.acc - b.acc || (b.pace || 0) - (a.pace || 0));
  }
  const weekOf = at => { const d = new Date(utcDay(at) + 'T00:00:00Z'); return utcDay(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY); }; // Monday
  function weekly(log, problems) {
    const byId = new Map(problems.map(p => [p.id, p])), weeks = new Map();
    for (const e of log) {
      const p = byId.get(e.pid); if (!p || e.correct === null || e.correct === undefined || isNaN(Date.parse(e.at))) continue;
      const k = weekOf(e.at), w = weeks.get(k) || { week: k, attempts: 0, correct: 0, paces: [] };
      w.attempts++; if (e.correct) { w.correct++; w.paces.push(e.secs / p.target); }
      weeks.set(k, w);
    }
    return [...weeks.values()].sort((a, b) => (a.week < b.week ? -1 : 1)).map(w => ({ week: w.week, attempts: w.attempts, acc: w.correct / w.attempts, pace: median(w.paces) }));
  }

  // ---------- Export / import of the attempt log ----------
  // Merge by attempt id; keeps only well-formed entries, so a hand-edited or foreign file can't break the page.
  function mergeLog(current, incoming) {
    const ok = e => e && typeof e === 'object' && typeof e.pid === 'string' && e.pid.length <= 64 && !isNaN(Date.parse(e.at)) && Number.isFinite(+e.secs)
      && (e.correct === true || e.correct === false || e.correct === null);
    const seen = new Set(current.map(e => e.id)), added = [];
    for (const e of Array.isArray(incoming) ? incoming : []) {
      if (!ok(e)) continue;
      // The account table's id is a uuid, so anything else gets a new id.
      const clean = { id: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(e.id) ? e.id.toLowerCase() : null, at: new Date(e.at).toISOString(), pid: e.pid, seed: Number(e.seed) || 0,
        input: String(e.input ?? '').slice(0, 500), answer: String(e.answer ?? '').slice(0, 200), correct: e.correct, secs: Math.max(0, Math.round(+e.secs)), reasoning: String(e.reasoning ?? '').slice(0, 5000) };
      if (clean.id && seen.has(clean.id)) continue;
      seen.add(clean.id); added.push(clean);
    }
    return added;
  }

  // ---------- Private problems (rows from the owner-only private_problems table) ----------
  // Self-marked: you compare your working with the model answer. Optional `chain`: follow-up stages played one at a
  // time; a stage with `pressure` ('hold' or 'move') asks you to hold or change your answer, and is graded on that choice.
  // Numbered P1, P2… by position so they never collide with public problem numbers.
  const PDIFF = ['Easy', 'Easy', 'Medium', 'Hard', 'Hard'], PTARGET = [90, 90, 120, 240, 360];
  function privateProblems(rows) {
    const list = (rows || []).filter(r => r && r.data && typeof r.data.prompt === 'string' && typeof r.id === 'string')
      .sort((a, b) => (a.position || 0) - (b.position || 0) || (a.id < b.id ? -1 : 1));
    return list.map((r, i) => {
      const d = r.data, lvl = Math.max(1, Math.min(4, +d.difficulty || 2));
      const chain = Array.isArray(d.chain) ? d.chain.filter(s => s && typeof s.ask === 'string') : [];
      return {
        num: `P${i + 1}`, id: r.id, title: String(d.title || r.id), topic: d.family ? String(d.family).replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()) : 'Private', fixed: true, private: true,
        diff: PDIFF[lvl], target: PTARGET[lvl], kind: 'self', release: null, uses: '', confidence: String(d.confidence || ''), stages: chain.length,
        gen: () => ({ prompt: d.prompt, table: null, options: null, kind: 'self', check: () => null, shown: String(d.answer || ''),
          solution: Array.isArray(d.approach) ? d.approach.map(String) : [], technique: String(d.principle || ''), pitfall: d.pitfall ? String(d.pitfall) : '',
          draw: d.draw ? String(d.draw) : '', followups: Array.isArray(d.followups) ? d.followups.map(String) : [], chain }),
      };
    });
  }
  // A stage attempt is logged as "<id>#<stage number>". Pressure stages store the choice in input and the right call in answer.
  const stageId = (id, k) => `${id}#${k}`;
  function pressureStats(log) {
    const out = { hold: { right: 0, total: 0 }, move: { right: 0, total: 0 } };
    for (const e of log) {
      if (!String(e.pid).includes('#') || !(e.answer in out)) continue;
      out[e.answer].total++; if (e.input === e.answer) out[e.answer].right++;
    }
    return out;
  }

  const api = { rng, TEMPLATES, parse, isCorrect, bankCheck, allProblems, utcDay, nextReset, daily, streak,
    TRACKS, trackProblems, INTERVALS, schedule, due, profile, weekly, mergeLog, privateProblems, stageId, pressureStats };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Ergo = api;
})(this);
