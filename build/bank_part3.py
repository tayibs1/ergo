"""
New problems, released on a schedule. Each one is the daily problem on its release date, then joins the bank.

Rules (build.py enforces them):
- Only approved=True problems are published. Drafts are listed in review/pending.md for review.
- Every problem has a stable id (n###) and a release date (YYYY-MM-DD). Never reuse or renumber an id: attempts point at it.
- Every computable answer is recomputed in verify() below, so a wrong answer fails the build.
- Original problems only. Classic puzzle families are fine; never copy a company's real test questions.
"""
import json
from itertools import permutations

Q = []


def add(id, release, approved, cat, q, type, a, w, tech, secs, tol=0, opts=None, disp=None, alts=None, table=None, uses=None):
    Q.append(dict(id=id, release=release, approved=approved, cat=cat, q=q, type=type, a=a, tol=tol, opts=opts, alts=alts,
                  disp=disp if disp is not None else str(a), w=w, tech=tech, secs=secs, table=table, uses=uses))


# ============================ Batch 1 (drafted 2026-11-28, approved 2026-11-29 with edits to n001, n005, n006) ============================

add('n001', '2026-11-30', True, 'code',
    'What does this print?\n\nx = 0\nfor i in 1..20:\n    if i % 3 == 0:\n        x = x + i\n    else if i % 5 == 0:\n        x = x - i\nprint(x)',
    'num', 28,
    'Multiples of 3 up to 20 are added: 3 + 6 + 9 + 12 + 15 + 18 = 63.\n'
    'Multiples of 5 that are not also multiples of 3 are subtracted: 5, 10 and 20 (15 was already added by the first branch). 5 + 10 + 20 = 35.\n'
    '63 - 35 = 28.\nTrap: subtracting 15 as well, which gives 13. An else-if branch never runs once an earlier branch has.',
    'Branch order', 90,
    uses='Predict-the-output questions are a common online-assessment format for software roles. They test whether you trace code exactly rather than skim it.')

add('n002', '2026-12-02', True, 'code',
    'What is 1 XOR 2 XOR 3 XOR ... XOR 100? (XOR is bitwise exclusive or.)',
    'num', 100,
    'Write out the running XOR: 1, 3, 0, 4, 1, 7, 0, 8, ...\n'
    'It repeats every 4: after n it is n when n mod 4 = 0, 1 when n mod 4 = 1, n + 1 when n mod 4 = 2, and 0 when n mod 4 = 3.\n'
    '100 mod 4 = 0, so the answer is 100.\nSanity check on a small case: 1 XOR 2 XOR 3 XOR 4 = 4, matching the rule.',
    'Find the cycle', 120,
    uses='Bitwise tricks come up in coding interviews and online tests. Spotting a repeating pattern from small cases beats brute force.')

add('n003', '2026-12-04', True, 'quant',
    'You roll a fair six-sided die and win its face value in pounds. Before taking the money you may pay £1 to roll again, '
    'but then you must take the second roll. Playing as well as possible, what is your expected winnings, net of any £1 paid? '
    '(Two decimal places.)',
    'num', round(23 / 6, 2), tol=0.01, disp='23/6 ≈ £3.83',
    w='A reroll is worth its expected value minus the fee: 3.5 - 1 = 2.5.\n'
      'So keep any first roll above 2.5 (that is 3, 4, 5 or 6) and reroll a 1 or 2.\n'
      'EV = (3 + 4 + 5 + 6)/6 + (2/6) x 2.5 = 18/6 + 5/6 = 23/6 ≈ 3.83.\n'
      'Sanity check: it must beat never rerolling (3.50), and it does.',
    tech='Compare with the continuation value', secs=150,
    uses='Expected-value games are a staple of quant and data science interviews. The skill is valuing the option to continue, then setting a threshold.')

add('n004', '2026-12-07', True, 'quant',
    'You roll two fair six-sided dice and keep the higher number. What is its expected value? (Two decimal places.)',
    'num', round(161 / 36, 2), tol=0.01, disp='161/36 ≈ 4.47',
    w='P(max ≤ k) = (k/6)^2, so P(max = k) = (k^2 - (k - 1)^2)/36 = (2k - 1)/36.\n'
      'E = (1x1 + 2x3 + 3x5 + 4x7 + 5x9 + 6x11)/36 = 161/36 ≈ 4.47.\n'
      'Sanity check: it sits above a single die (3.5) and below 6.',
    tech='Work with the CDF of the maximum', secs=150,
    uses='Distributions of a max or min appear in probability rounds for quant, data science and ML roles. The CDF trick turns a messy count into one line.')

add('n005', '2026-12-09', True, 'quant',
    'A subscription app starts January with 20,000 subscribers. Each month it first loses the churn percentage of the subscribers it had '
    'at the start of that month, then gains the new sign-ups shown. How many subscribers does it have at the end of March? '
    '(Nearest whole number.)',
    'num', 21627, tol=1, disp='21,627',
    table={'head': ['Month', 'Churn', 'New sign-ups'], 'rows': [['January', '5%', '1,500'], ['February', '4%', '1,200'], ['March', '6%', '2,000']]},
    w='January: 20,000 x 0.95 + 1,500 = 20,500.\nFebruary: 20,500 x 0.96 + 1,200 = 19,680 + 1,200 = 20,880.\n'
      'March: 20,880 x 0.94 + 2,000 = 19,627.2 + 2,000 = 21,627.2, which rounds to 21,627.\n'
      'Trap: adding the churn rates (15%) and applying them once. Churn compounds on a changing base, so go month by month.',
    tech='Step through the table in order', secs=150,
    uses='Reading a table and doing multi-step arithmetic under time pressure is a common numerical reasoning and analyst-test format.')

add('n006', '2026-12-11', True, 'logic',
    'Five runners, A to E, finish a race with no ties.\n'
    '1. A finished after C but before B.\n'
    '2. D finished immediately after B.\n'
    '3. E was neither first nor last.\n'
    '4. E and C did not finish next to each other.\n'
    'Who finished third?',
    'text', 'E', alts=['E', 'Runner E'],
    w='Clue 2 makes B, D a block, and clue 1 puts C and A before it: C ... A ... B D.\n'
      'E has four possible gaps: before C, between C and A, between A and B, or after D. (Not between B and D: clue 2 makes them adjacent.)\n'
      'Clue 3 rules out before C (first) and after D (last), leaving two orders: C E A B D or C A E B D.\n'
      'Clue 4 rules out C E A B D, because E is next to C. So the order is C A E B D and E is third.',
    tech='Place the rigid blocks first', secs=150,
    uses='Ordering and constraint puzzles are common in logic tests and live reasoning rounds. They reward fixing the most constrained pieces first.')


def verify():
    by = {q['id']: q for q in Q}
    x = 0
    for i in range(1, 21):
        if i % 3 == 0: x += i
        elif i % 5 == 0: x -= i
    assert by['n001']['a'] == x == 28
    r = 0
    for i in range(1, 101): r ^= i
    assert by['n002']['a'] == r
    best = max(sum(v if v >= t else 3.5 - 1 for v in range(1, 7)) / 6 for t in range(1, 8))
    assert abs(best - 23 / 6) < 1e-12 and abs(by['n003']['a'] - best) <= by['n003']['tol']
    e = sum(max(a, b) for a in range(1, 7) for b in range(1, 7)) / 36
    assert abs(e - 161 / 36) < 1e-12 and abs(by['n004']['a'] - e) <= by['n004']['tol']
    n = 20000
    for churn, new in [(0.05, 1500), (0.04, 1200), (0.06, 2000)]: n = n * (1 - churn) + new
    assert abs(by['n005']['a'] - n) <= by['n005']['tol'], n
    sols = []
    for p in permutations('ABCDE'):
        pos = {c: i for i, c in enumerate(p)}
        if pos['C'] < pos['A'] < pos['B'] and pos['D'] == pos['B'] + 1 and pos['E'] not in (0, 4) and abs(pos['E'] - pos['C']) > 1:
            sols.append(p)
    assert len(sols) == 1 and sols[0][2] == by['n006']['a'], sols
    print('all scheduled answers verified')


verify()
print('scheduled questions:', len(Q), '-', sum(q['approved'] for q in Q), 'approved')
json.dump(Q, open('bank_part3.json', 'w'))
