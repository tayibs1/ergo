Q = []

def add(cat, q, type, a, w, tech, secs, tol=0, opts=None, disp=None, alts=None):
    Q.append(dict(cat=cat, q=q, type=type, a=a, tol=tol, opts=opts, alts=alts,
                  disp=disp if disp is not None else str(a), w=w, tech=tech, secs=secs))

# ============================ ESTIMATION ============================
C = 'fermi'
EST = 'What is marked: a chain of independent factors, every assumption stated aloud, round numbers, and a sanity check at the end. The number matters far less than the visible structure. A stated wrong assumption scores well. A bare number scores nothing.'

add(C, 'Estimate how many piano tuners work in London. Show your decomposition.',
    'self', None,
    'London 9m people, 2.5 per household, about 3.6m households.\n1 in 100 owns a piano: 36,000, plus institutions, call it 45,000.\nTuned once a year: 45,000 tunings.\nA tuner does 4 a day, 5 days, 45 weeks: about 900 a year.\n45,000 / 900 = 50, widen for part-time and commercial work: 100 to 300.\n\n' + EST,
    'Chain of factors', 240, disp='Roughly 100 to 300')

add(C, 'A mobile photo app has 50 million monthly active users. Estimate its annual cloud storage cost.',
    'self', None,
    'Say 200 photos at 3 MB plus some video, about 1 GB per user.\n50m x 1 GB = 50 PB. Object storage about 20 per TB per month.\n50,000 TB x 20 = 1m per month, 12m a year on storage alone.\nAdd egress and redundancy: 20m to 50m a year.\nNote the levers: tiering cold data, compression, deduplication. Egress often exceeds storage.\n\n' + EST,
    'Chain of factors', 240, disp='Tens of millions per year')

add(C, 'Estimate how many push notifications a top-20 consumer app sends worldwide per day.',
    'self', None,
    'Top-20 app: 100 to 300m monthly actives, take 200m.\nDaily actives 20 to 40% of monthly: about 60m.\nNotifications also reach lapsed users, so the reachable base is larger, say 120m.\nAt 2 to 3 each per day: 250 to 350m a day.\nName the binding constraint: over-notifying drives uninstalls, which caps the rate.\n\n' + EST,
    'Chain of factors', 240, disp='Hundreds of millions per day')

add(C, 'Estimate the number of petrol stations in the United Kingdom.',
    'self', None,
    'UK 67m people, roughly 33m cars.\nA car fills up weekly-ish, say 50 times a year: 1.65bn fills.\nA station serves maybe 500 cars a day, 180,000 a year.\n1.65bn / 180,000 = about 9,000. The true figure is around 8,000.\n\n' + EST,
    'Chain of factors', 240, disp='Roughly 8,000 to 10,000')

add(C, 'Estimate how much money a large city spends on street lighting electricity per year.',
    'self', None,
    'Take a city of 1m people, roughly 1 street light per 10 people: 100,000 lights.\nModern LED at 80 W, running 10 hours a night: 0.8 kWh a day, about 290 kWh a year.\n100,000 x 290 = 29m kWh. At 0.20 per kWh: about 6m a year.\nSanity check: 6 per resident per year is plausible.\n\n' + EST,
    'Chain of factors', 240, disp='Single-digit millions per year')

add(C, 'Estimate the total GPU-hours needed to train a mid-sized language model from scratch.',
    'self', None,
    'Take a 7B parameter model on 1 trillion tokens.\nRule of thumb: training FLOPs is about 6 x parameters x tokens = 6 x 7e9 x 1e12 = 4.2e22 FLOPs.\nA modern accelerator delivers about 4e14 FLOP/s at realistic utilisation.\n4.2e22 / 4e14 = 1e8 seconds = about 29,000 GPU-hours.\nSanity check: 1,000 GPUs for about 30 hours, which matches published runs.\n\n' + EST,
    'Chain of factors', 300, disp='Order of 10^4 to 10^5 GPU-hours')

add(C, 'Estimate how many customer support tickets a 20-million-user subscription app receives per day.',
    'self', None,
    'Contact rate for consumer apps runs about 0.1 to 1% of monthly actives per month. Take 0.3%.\n20m x 0.003 = 60,000 tickets a month, so about 2,000 a day.\nSanity check on staffing: an agent handles 40 a day, so about 50 agents. Plausible.\n\n' + EST,
    'Chain of factors', 240, disp='Order of 1,000 to 5,000 per day')

add(C, 'Estimate the weight of all the water in an Olympic swimming pool, in tonnes.',
    'self', None,
    '50 m x 25 m x 2 m = 2,500 cubic metres.\nOne cubic metre of water is 1 tonne, so 2,500 tonnes.\nAnchor on the fact that water density is exactly 1 tonne per cubic metre. It converts volume to mass instantly.\n\n' + EST,
    'Anchor on constants', 150, disp='About 2,500 tonnes')

add(C, 'Estimate how many words a person speaks in a lifetime.',
    'self', None,
    'About 15,000 words a day is a common research figure.\n15,000 x 365 = 5.5m a year.\nOver 75 speaking years: about 400m words.\nSanity check: that is roughly 4,000 novels worth, which feels right.\n\n' + EST,
    'Chain of factors', 180, disp='Order of 10^8 words')

add(C, 'Estimate the annual revenue of a single busy coffee shop in central London.',
    'self', None,
    '300 customers a day at an average spend of 5: 1,500 a day.\nOpen 360 days: about 540,000 a year.\nSanity check against costs: rent maybe 80,000, staff 200,000, goods 150,000. Thin but viable, which suggests the estimate is the right order.\n\n' + EST,
    'Chain of factors', 180, disp='Roughly 0.5m per year')

# ============================ ALGORITHMS ============================
C = 'algos'

add(C, 'Undirected graph with edges A-B, A-C, B-D, C-D, C-E, D-F, E-F.\nBreadth-first search from A, neighbours in alphabetical order. Give the visit order, letters only.',
    'text', 'ABCDEF', 'Visit A, queue B and C. Visit B, queue D. Visit C, queue E. Visit D, queue F. Then E, then F.\nMark nodes as seen when they enter the queue, never when they leave, or they get queued twice.',
    'Mark on enqueue', 90, disp='A B C D E F', alts=['ABCDEF'])

add(C, 'Undirected graph with edges A-B, A-C, B-D, C-D, C-E, D-F, E-F.\nDepth-first search from A, neighbours in alphabetical order, going as deep as possible first. Give the visit order.',
    'text', 'ABDCEF', 'A, then B (first alphabetically). From B go to D. From D go to C. From C go to E. From E go to F.\nDFS commits to a branch; BFS fans out. Same graph, different order.',
    'Depth before breadth', 90, disp='A B D C E F', alts=['ABDCEF'])

add(C, 'Directed acyclic graph with edges A to B, A to C, B to D, C to D, D to E.\nGive a valid topological ordering.',
    'text', 'ABCDE', 'In-degree zero is A alone. Removing A frees B and C, either order. D needs both. Then E.\nA B C D E or A C B D E, both valid.',
    'In-degree peeling', 90, disp='A B C D E (A C B D E also valid)', alts=['ABCDE', 'ACBDE'])

add(C, 'Directed graph with edges A to B, B to C, C to D, D to B. Is it acyclic?',
    'mc', 1, 'B to C to D to B returns to a node still on the path, so there is a cycle. A merely feeds in.\nIn DFS a cycle is exactly a back edge, one pointing to a node still on the recursion stack.',
    'Back edge means cycle', 60, opts=['Yes, acyclic', 'No, it contains a cycle'], disp='No: B to C to D to B')

add(C, 'Weighted undirected graph: A-B = 1, A-C = 4, B-C = 2, B-D = 6, C-D = 3.\nLength of the shortest path from A to D?',
    'num', 6, 'A-B-D = 7. A-C-D = 7. A-B-C-D = 1 + 2 + 3 = 6.\nFewest hops is not shortest. Dijkstra relaxes C from 4 down to 3 via B, then reaches D at 6.',
    'Relax, do not count hops', 90, tol=0, disp='6, via A to B to C to D')

add(C, 'Weighted undirected graph: A-B = 2, A-C = 5, B-C = 1, B-D = 7, C-D = 3, C-E = 6, D-E = 1.\nLength of the shortest path from A to E?',
    'num', 7, 'A-B = 2, A-B-C = 3, A-B-C-D = 6, A-B-C-D-E = 7. Compare A-C-E = 11 and A-B-D-E = 10.\nShortest is 7.',
    'Relax, do not count hops', 120, tol=0, disp='7, via A to B to C to D to E')

add(C, 'You need the k largest of n items, k much smaller than n. Best worst-case time complexity?',
    'mc', 1, 'Keep a min-heap of size k, walk the list once, each item costing at most log k. That is O(n log k) with O(k) space.\nSorting is O(n log n), worse for small k. Quickselect is O(n) average but O(n squared) worst case.',
    'Bound the structure, not the data', 75, opts=['O(n log n)', 'O(n log k)', 'O(nk)', 'O(k log n)'], disp='O(n log k)')

add(C, 'What is the time complexity of a binary search over a sorted array of n items?',
    'mc', 1, 'Each comparison halves the search space, so it takes log base 2 of n steps: O(log n).',
    'Halving means log', 30, opts=['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], disp='O(log n)')

add(C, 'A loop runs i from 1 to n. Inside, a second loop runs j from i to n. What is the time complexity?',
    'mc', 2, 'The inner loop runs n, then n-1, then n-2 and so on. The sum is n(n+1)/2, which is O(n squared).\nA triangular loop is still quadratic; the constant halves but the order does not.',
    'Sum the inner work', 60, opts=['O(n)', 'O(n log n)', 'O(n squared)', 'O(2^n)'], disp='O(n squared)')

add(C, 'What is the average-case time complexity of a lookup in a hash table with good distribution?',
    'mc', 0, 'O(1) on average. Worst case degrades to O(n) if every key collides into one bucket.',
    'State the case', 30, opts=['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], disp='O(1) average, O(n) worst')

add(C, 'You must detect whether any duplicate exists in an unsorted list of n items, using O(n) extra space. Best time complexity?',
    'mc', 0, 'Walk once, inserting into a hash set and checking membership: O(n) time.\nSorting first would be O(n log n) and is the answer only when extra space is forbidden.',
    'Trade space for time', 60, opts=['O(n)', 'O(n log n)', 'O(n squared)', 'O(log n)'], disp='O(n)')

add(C, 'A complete binary tree has 63 nodes. What is its height, counting a single-node tree as height 0?',
    'num', 5, 'A complete binary tree of height h has 2^(h+1) - 1 nodes. 2^6 - 1 = 63, so h = 5.',
    'Powers of two', 60, tol=0, disp='5')

add(C, 'How many edges does a tree with n nodes have?',
    'text', 'n-1', 'Exactly n - 1. Every node except the root contributes exactly one edge to its parent.\nAn extra edge would create a cycle; one fewer would disconnect it.',
    'Counting invariants', 45, disp='n - 1', alts=['n-1', 'n minus 1'])

add(C, 'In a graph with V vertices and E edges stored as an adjacency list, what is the time complexity of a full breadth-first search?',
    'mc', 2, 'Every vertex is enqueued once and every edge examined once, giving O(V + E).\nWith an adjacency matrix it would be O(V squared), because scanning each row costs V regardless of edge count.',
    'Count both vertices and edges', 60, opts=['O(V)', 'O(E)', 'O(V + E)', 'O(V squared)'], disp='O(V + E)')

add(C, 'A directed graph has edges A to B, A to C, B to D, C to D, D to A. How many distinct cycles does it contain?',
    'num', 2, 'Cycles must return to a start. A to B to D to A, and A to C to D to A. That is 2.\nD to A is the only edge closing back, so enumerate paths from A to D: two of them.',
    'Enumerate closing edges', 90, tol=0, disp='2')

add(C, 'What is the worst-case time complexity of quicksort, and what causes it?',
    'mc', 2, 'O(n squared), caused by consistently poor pivot choice, for example always picking the smallest element on already-sorted input.\nRandomised or median-of-three pivots make this vanishingly unlikely, giving O(n log n) in practice.',
    'Name the degenerate case', 60,
    opts=['O(n log n), nothing causes worse', 'O(n log n), caused by duplicates', 'O(n squared), caused by poor pivot choice', 'O(2^n), caused by recursion depth'],
    disp='O(n squared), from poor pivot choice')

add(C, 'You need to repeatedly extract the smallest element from a changing collection of n items. Which structure gives the best complexity, and what is it per operation?',
    'mc', 1, 'A binary min-heap gives O(log n) per insert and per extract-min, with O(1) peek.\nA sorted array gives O(1) extraction but O(n) insertion, which loses once the collection changes often.',
    'Match structure to operation mix', 75,
    opts=['Sorted array, O(1)', 'Binary heap, O(log n)', 'Hash table, O(1)', 'Linked list, O(1)'],
    disp='Binary heap, O(log n)')

add(C, 'Given a sorted array of n integers, find whether any two sum to a target. Best time complexity with O(1) extra space?',
    'mc', 1, 'Two pointers from both ends: if the sum is too big move the right pointer in, if too small move the left out. O(n) time, O(1) space.\nA hash set is also O(n) time but needs O(n) space, so it fails the constraint.',
    'Exploit the sortedness', 75, opts=['O(log n)', 'O(n)', 'O(n log n)', 'O(n squared)'], disp='O(n) with two pointers')

add(C, 'A recursive function calls itself twice per invocation and recurses to depth n. How many calls in total, to the nearest order?',
    'mc', 2, 'The call tree doubles at each level, so total calls are about 2^(n+1) - 1, which is O(2^n).\nThis is why naive recursive Fibonacci is unusable and memoisation collapses it to O(n).',
    'Branching factor to the depth', 60, opts=['O(n)', 'O(n squared)', 'O(2^n)', 'O(n log n)'], disp='O(2^n)')

add(C, 'How many comparisons are needed in the worst case to find both the minimum and maximum of n items, better than the naive 2n?',
    'mc', 1, 'Pair up elements first: compare within each pair (n/2 comparisons), then feed the smaller into a min tournament and the larger into a max tournament (n/2 - 1 each).\nTotal about 3n/2 - 2.',
    'Pair before comparing', 90, opts=['n - 1', 'about 3n/2', 'about 2n', 'n log n'], disp='About 3n/2 - 2')

add(C, 'You have a stream of unknown length and must keep one uniformly random item using O(1) memory. What is the probability you should replace the held item with the nth arrival?',
    'text', '1/n', 'Reservoir sampling: replace with probability 1/n on the nth item.\nBy induction every item ends up held with probability 1/N at the end.',
    'Reservoir sampling', 90, disp='1/n', alts=['1/n', '1 over n', '1/N'])

add(C, 'An adjacency matrix for a graph with 10,000 vertices and 50,000 edges. Roughly how much memory versus an adjacency list, in order terms?',
    'mc', 1, 'The matrix is V squared = 100 million entries. The list is proportional to V + E = 60,000.\nSo the matrix is roughly a thousand times larger. Sparse graphs always want lists.',
    'Sparse means list', 75,
    opts=['About the same', 'Matrix is roughly 1,000x larger', 'List is larger', 'Matrix is roughly 10x larger'],
    disp='Matrix is roughly 1,000x larger')

# ============================ PROGRAMMING ============================
C = 'code'
# answers computed below and asserted
add(C, 'How many integers from 1 to 1,000,000 inclusive are divisible by 3 or 5 but not by 7?',
    'num', 400000, 'print(sum(1 for n in range(1,1000001) if (n%3==0 or n%5==0) and n%7!=0))\n\nCheck by inclusion-exclusion: 333333 + 200000 - 66666 = 466667 divisible by 3 or 5, minus those also divisible by 7, leaving exactly 400,000.\nWrite the loop, then confirm with the closed form. Two routes to the same number is the habit.',
    'Brute force then verify', 300, tol=0, disp='400,000')

add(C, 'Call a number balanced if its digit sum equals the digit sum of its square (9 works: 9 and 81 both sum to 9).\nHow many balanced numbers are there from 1 to 200,000 inclusive?',
    'num', 2319, 'ds = lambda x: sum(int(c) for c in str(x))\nprint(sum(1 for n in range(1,200001) if ds(n)==ds(n*n)))\n\nString conversion is the fastest thing to write under pressure. Do not reach for divmod unless performance demands it.\nUseful check: balanced numbers have digit sum congruent to 0 or 1 mod 9.',
    'Write the helper first', 300, tol=0, disp='2,319')

add(C, 'Each term is half the previous if even, or three times it plus one if odd, stopping at 1.\nWhich start below 1,000,000 gives the longest sequence?',
    'num', 837799, 'Memoise, or it is far too slow:\n\ncache={1:1}\ndef L(n):\n    s=[]\n    while n not in cache:\n        s.append(n); n = n//2 if n%2==0 else 3*n+1\n    v=cache[n]\n    while s: v+=1; cache[s.pop()]=v\n    return v\nprint(max(range(1,1000000), key=L))\n\nTwo traps: intermediate values exceed the bound so a fixed array indexed by value fails, and plain recursion hits the stack limit.',
    'Memoise the overlap', 420, tol=0, disp='837,799 (chain of 525)')

add(C, 'What is the sum of all even Fibonacci numbers below 4,000,000?',
    'num', 4613732, 'a,b=1,2; t=0\nwhile b<4000000:\n    if b%2==0: t+=b\n    a,b=b,a+b\nprint(t)\n\nEvery third Fibonacci number is even, so you could step by threes, but the direct loop is quicker to write and fast enough.',
    'Iterate, do not recurse', 240, tol=0, disp='4,613,732')

add(C, 'What is the largest prime factor of 600,851,475,143?',
    'num', 6857, 'n=600851475143; f=2\nwhile f*f<=n:\n    if n%f==0: n//=f\n    else: f+=1\nprint(n)\n\nDividing out each factor as you find it keeps n shrinking, so the loop finishes instantly. Trial division up to the original square root would be far slower.',
    'Divide out as you go', 300, tol=0, disp='6,857')

add(C, 'How many integers from 1 to 1,000,000 inclusive are palindromes when written in base 10?',
    'num', 1998, "print(sum(1 for n in range(1,1000001) if str(n)==str(n)[::-1]))\n\nString reversal is the one-liner. Counting by digit length is the analytic route: 9 + 9 + 90 + 90 + 900 + 900 = 1998, and 1,000,000 itself is not a palindrome.",
    'String tricks beat arithmetic', 240, tol=0, disp='1,998')

add(C, 'Starting at the top-left of a 20 by 20 grid and moving only right or down, how many routes are there to the bottom-right corner?',
    'num', 137846528820, 'It is C(40,20), the number of ways to choose which 20 of the 40 moves go right.\n\nfrom math import comb; print(comb(40,20))\n\nRecognising a lattice path as a binomial coefficient turns an exponential search into one line.',
    'Recognise the combinatorial form', 300, tol=0, disp='137,846,528,820')

add(C, 'How many integers from 1 to 100,000 inclusive have a digit sum divisible by 7?',
    'num', 14281, 'print(sum(1 for n in range(1,100001) if sum(int(c) for c in str(n))%7==0))\n\nBrute force is instant at this size. Only reach for digit dynamic programming when the bound is astronomically large.',
    'Brute force then verify', 240, tol=0, disp='14,281')

add(C, 'Two players alternate removing 1, 2 or 3 stones from a pile of 21, and whoever takes the last stone wins. Does the first player win with perfect play?',
    'mc', 0, 'Positions that are multiples of 4 lose for whoever faces them. 21 mod 4 = 1, so the first player takes 1, leaving 20, and thereafter always restores a multiple of 4.\n\nprint([n%4!=0 for n in range(1,22)][-1])\n\nCompute the losing positions bottom-up rather than reasoning about 21 directly.',
    'Find the losing positions', 300, opts=['Yes, the first player wins', 'No, the second player wins'],
    disp='Yes: take 1, leaving a multiple of 4')

add('quant', 'A fair coin is flipped until two heads appear in a row. What is the expected number of flips?',
    'num', 6, 'Let E be the answer, A the state after one head.\nE = 1 + 0.5E + 0.5A, and A = 1 + 0.5(0) + 0.5E.\nSolving gives E = 6.\nSimulate to confirm: average over a million trials converges to 6.',
    'Set up state equations', 300, tol=0, disp='6 flips')

add('quant', 'You roll a fair six-sided die six times. What is the expected number of distinct faces seen, to two decimal places?',
    'num', 3.99, 'By linearity of expectation, each face appears with probability 1 - (5/6)^6.\nExpected distinct = 6 x (1 - (5/6)^6) = 3.99.\nLinearity works even though the events are dependent, which is what makes it powerful.',
    'Linearity of expectation', 300, tol=0.02, disp='3.99 faces')

add(C, 'How many distinct ways can you climb 30 stairs taking 1, 2 or 3 steps at a time?',
    'num', 53798080, 'Tribonacci: f(n) = f(n-1) + f(n-2) + f(n-3), with f(0)=1, f(1)=1, f(2)=2.\n\na,b,c=1,1,2\nfor _ in range(3,31): a,b,c = b,c,a+b+c\nprint(c)\n\nBuild bottom-up. Naive recursion here is exponential and will not finish.',
    'Bottom-up beats recursion', 300, tol=0, disp='53,798,080')

# ============================ ML AND EVALUATION ============================
C = 'ml'

add(C, 'A classifier scores 99% accuracy detecting a condition present in 1% of cases. What does this tell you?',
    'mc', 2, 'Predicting the majority class every time already gives 99%. The number carries no information.\nAlways ask for the majority-class baseline before reading any accuracy figure.',
    'Compare to the baseline', 60,
    opts=['The model is excellent', 'The model is adequate', 'Nothing: the trivial baseline also scores 99%', 'The model is overfitting'],
    disp='Nothing: the trivial baseline matches it')

add(C, 'A model has precision 0.9 and recall 0.3. What does that mean in plain terms?',
    'mc', 1, 'Precision 0.9 means 90% of its positive predictions are right. Recall 0.3 means it catches only 30% of true positives.\nSo it is right when it speaks, but it stays silent most of the time.',
    'Precision versus recall', 75,
    opts=['It catches most positives but is often wrong', 'It is usually right when it fires, but misses most positives',
          'It is wrong 90% of the time', 'Precision and recall are interchangeable here'],
    disp='Right when it fires, but misses 70% of positives')

add(C, 'Time-series data is split randomly into train and test. What is the specific failure?',
    'mc', 1, 'Random splitting puts future rows in training, so the model learns from information unavailable at prediction time.\nThe result is a leak-inflated score that collapses on a genuine forward holdout. Use a temporal or expanding walk-forward split.',
    'Temporal leakage', 75,
    opts=['The test set is too small', 'Future information leaks into training, inflating the score',
          'Classes become imbalanced', 'Nothing, random splitting is standard'],
    disp='Future data leaks into training')

add(C, 'You standardise features using the mean and standard deviation of the entire dataset, then cross-validate. What is wrong?',
    'mc', 0, 'The scaler has already seen the validation folds, so their statistics leak into training. Scores come out optimistic.\nFit the scaler inside each fold, on training data only.',
    'Fit inside the fold', 75,
    opts=['Validation statistics leak into training, inflating scores', 'Standardisation should never be used',
          'It only matters for tree models', 'Nothing is wrong'],
    disp='Fold-local preprocessing is required')

add(C, 'You test 40 model configurations and pick the best validation score. Why is that score misleading?',
    'mc', 1, 'With 40 tries, the maximum is inflated by chance alone; you have partly selected noise.\nHold out a final untouched test set, or correct for multiple testing, as with a deflated Sharpe ratio in finance.',
    'Multiple testing', 90,
    opts=['It is not misleading', 'Selecting the max over many trials captures noise, so it overstates true performance',
          'Forty is too few to matter', 'Only relevant for deep learning'],
    disp='The maximum over many trials is optimistically biased')

add(C, 'A model outputs 0.9 for a class that occurs 60% of the time when it says 0.9. What property does it lack?',
    'mc', 1, 'It is miscalibrated: predicted probabilities do not match observed frequencies.\nMeasure with Brier score, expected calibration error or a reliability diagram, and fix with Platt scaling or isotonic regression.',
    'Calibration', 75,
    opts=['Accuracy', 'Calibration', 'Recall', 'Convergence'],
    disp='Calibration')

add(C, 'A production model gradually degrades although the code is unchanged. What is the most likely cause, and how would you detect it?',
    'mc', 2, 'The input distribution has drifted away from training. Detect it by monitoring feature distributions, for example with population stability index or a KS test, and by tracking live performance against a holdout.\nNothing broke in the code; the world moved.',
    'Drift monitoring', 90,
    opts=['A memory leak, found via profiling', 'Overfitting, found via cross-validation',
          'Data drift, found by monitoring input distributions and live metrics', 'Vanishing gradients'],
    disp='Data drift, caught by distribution monitoring')

add(C, 'In retrieval-augmented generation, the model produces a fluent answer citing a document that does not support it. What are you measuring when you catch this?',
    'mc', 1, 'Faithfulness, sometimes called groundedness: whether the answer is actually entailed by the retrieved context.\nIt is distinct from retrieval quality, since retrieval can succeed while generation still drifts.',
    'Faithfulness versus retrieval', 75,
    opts=['Retrieval recall', 'Answer faithfulness or groundedness', 'Latency', 'Perplexity'],
    disp='Faithfulness (groundedness)')

add(C, 'Your RAG system answers well on questions whose answers sit in a single chunk but fails when evidence spans several documents. What is the first thing to change?',
    'mc', 2, 'The retrieval strategy. Single-chunk retrieval cannot assemble multi-hop evidence.\nOptions: retrieve more chunks, use query decomposition, or run iterative retrieval. Changing the model rarely fixes a retrieval-shaped problem.',
    'Diagnose the stage, not the model', 90,
    opts=['Increase the model size', 'Lower the temperature', 'Change retrieval: more chunks, query decomposition or multi-hop', 'Add more training data'],
    disp='Fix retrieval, not generation')

add(C, 'Training loss keeps falling while validation loss starts rising. What is happening and what is the standard response?',
    'mc', 0, 'Overfitting. Stop early at the validation minimum, and add regularisation, dropout, more data or a smaller model.',
    'Read the two curves', 60,
    opts=['Overfitting: use early stopping and regularisation', 'Underfitting: train longer',
          'The learning rate is too low', 'The data is shuffled incorrectly'],
    disp='Overfitting: early stopping plus regularisation')

add(C, 'Which metric would you prioritise for a fraud detector where missing fraud is far costlier than a false alarm?',
    'mc', 1, 'Recall, since the cost of a false negative dominates. Then tune the decision threshold to buy recall at an acceptable precision.\nThe threshold is the lever, and the metric should follow the cost asymmetry.',
    'Match metric to cost', 75,
    opts=['Precision', 'Recall', 'Accuracy', 'Training loss'],
    disp='Recall, with threshold tuning')

add(C, 'What does an AUC of 0.5 tell you about a binary classifier?',
    'mc', 2, 'It ranks no better than random. AUC is the probability a random positive is scored above a random negative, so 0.5 is chance.\nBelow 0.5 means it is anti-correlated and could be inverted.',
    'Interpret the scale', 60,
    opts=['It is perfect', 'It is 50% accurate', 'It ranks no better than chance', 'It is well calibrated'],
    disp='No better than chance')

add(C, 'You must compare two models on 300 test examples where one scores 84% and the other 86%. What should you do before declaring a winner?',
    'mc', 1, 'Test whether the difference is statistically distinguishable. On 300 examples a 2-point gap is well within noise.\nMcNemar on the paired predictions is the standard choice, since both models saw the same examples.',
    'Test the difference', 90,
    opts=['Declare the second model better', 'Run a paired significance test such as McNemar', 'Retrain both', 'Increase the learning rate'],
    disp='Run a paired significance test')

add(C, 'An LLM feature must never fabricate a financial figure. What is the architectural fix rather than the prompting fix?',
    'mc', 2, 'Keep the number out of the model entirely. Compute it in deterministic code and let the model only present it.\nPrompting reduces the rate of fabrication; architecture removes the possibility.',
    'Constrain, do not persuade', 90,
    opts=['Ask the model politely not to make things up', 'Lower the temperature to zero',
          'Compute figures in deterministic services and let the model only present them', 'Fine-tune on more financial text'],
    disp='Deterministic computation, model presents only')

add(C, 'You want to know whether a new ranking model is better in production. What is the correct evaluation approach?',
    'mc', 1, 'A randomised online experiment, an A/B test, on live traffic with a pre-registered metric and duration.\nOffline metrics can mislead because ranking changes shift user behaviour, which offline data cannot capture.',
    'Online beats offline for ranking', 90,
    opts=['Compare offline NDCG only', 'Run a randomised A/B test with a pre-registered metric',
          'Ship it and watch revenue', 'Ask users which they prefer'],
    disp='Randomised A/B test')

add(C, 'A dataset has 95% negatives. You oversample the positives until balanced, then report accuracy on the same balanced set. What is wrong?',
    'mc', 0, 'The evaluation set no longer reflects reality, so the reported accuracy does not transfer. Worse, duplicated positives can appear in both train and test.\nRebalance training if you like, but always evaluate on the true distribution.',
    'Evaluate on the real distribution', 90,
    opts=['Evaluation on a rebalanced set does not reflect production, and duplicates can leak across the split',
          'Oversampling is always wrong', 'Accuracy is the only valid metric', 'Nothing is wrong'],
    disp='Evaluate on the true class distribution')

# ---------- verify the computable programming answers ----------
def verify():
    assert sum(1 for n in range(1,1000001) if (n%3==0 or n%5==0) and n%7!=0) == 400000
    ds = lambda x: sum(int(c) for c in str(x))
    assert sum(1 for n in range(1, 200001) if ds(n) == ds(n * n)) == 2319
    cache = {1: 1}
    def L(n):
        s = []
        while n not in cache:
            s.append(n); n = n // 2 if n % 2 == 0 else 3 * n + 1
        v = cache[n]
        while s: v += 1; cache[s.pop()] = v
        return v
    assert max(range(1, 1000000), key=L) == 837799
    a, b, t = 1, 2, 0
    while b < 4000000:
        if b % 2 == 0: t += b
        a, b = b, a + b
    assert t == 4613732
    n, f = 600851475143, 2
    while f * f <= n:
        if n % f == 0: n //= f
        else: f += 1
    assert n == 6857
    assert sum(1 for n in range(1, 1000001) if str(n) == str(n)[::-1]) == 1998
    from math import comb
    assert comb(40, 20) == 137846528820
    assert sum(1 for n in range(1, 100001) if sum(int(c) for c in str(n)) % 7 == 0) == 14281
    assert abs(6 * (1 - (5 / 6) ** 6) - 3.99) < 0.01
    a2, b2, c2 = 1, 1, 2
    for _ in range(3, 31): a2, b2, c2 = b2, c2, a2 + b2 + c2
    assert c2 == 53798080
    # graph checks
    from collections import deque, defaultdict
    import heapq
    g = {'A': ['B','C'],'B':['A','D'],'C':['A','D','E'],'D':['B','C','F'],'E':['C','F'],'F':['D','E']}
    seen={'A'}; q=deque(['A']); o=[]
    while q:
        x=q.popleft(); o.append(x)
        for m in sorted(g[x]):
            if m not in seen: seen.add(m); q.append(m)
    assert ''.join(o) == 'ABCDEF'
    vis=[]; st=set()
    def dfs(x):
        if x in st: return
        st.add(x); vis.append(x)
        for m in sorted(g[x]): dfs(m)
    dfs('A'); assert ''.join(vis)=='ABDCEF', ''.join(vis)
    W={'A':{'B':2,'C':5},'B':{'A':2,'C':1,'D':7},'C':{'A':5,'B':1,'D':3,'E':6},'D':{'B':7,'C':3,'E':1},'E':{'C':6,'D':1}}
    dist={k: float('inf') for k in W}; dist['A']=0; pq=[(0,'A')]
    while pq:
        d,x=heapq.heappop(pq)
        if d>dist[x]: continue
        for m,w in W[x].items():
            if d+w<dist[m]: dist[m]=d+w; heapq.heappush(pq,(dist[m],m))
    assert dist['E']==7, dist['E']
    print('all programming and graph answers verified')

verify()
print('bank2 questions:', len(Q))
import json
json.dump(Q, open('bank_part2.json', 'w'))
