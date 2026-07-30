from fractions import Fraction as F

Q = []

def add(cat, q, type, a, w, tech, secs, tol=0, opts=None, disp=None, alts=None):
    Q.append(dict(cat=cat, q=q, type=type, a=a, tol=tol, opts=opts, alts=alts,
                  disp=disp if disp is not None else str(a), w=w, tech=tech, secs=secs))

# ============================ QUANTITATIVE ============================
C = 'quant'

add(C, 'A train covers 240 km at 80 km/h, then 160 km at 40 km/h. What is its average speed for the whole journey, in km/h to one decimal place?',
    'num', 57.1, 'Average speed = total distance / total time, never the mean of the speeds.\nTime = 240/80 + 160/40 = 3 + 4 = 7 h. Distance = 400 km.\n400/7 = 57.1 km/h.\nTrap: answering 60. More time is spent slow, so the average sits below the midpoint.',
    'Harmonic trap', 60, tol=0.3, disp='57.1 km/h')

add(C, 'A price rises 25%, then falls 20%. What is the overall percentage change?',
    'num', 0, 'Multiply factors: 1.25 x 0.80 = 1.00, so no change.\nPercentage changes compound, they never add.',
    'Compounding factors', 30, tol=0.01, disp='0% (unchanged)')

add(C, 'A price falls 30%, then rises 30%. What is the overall percentage change, to one decimal place?',
    'num', -9, '0.70 x 1.30 = 0.91, a 9% fall.\nEqual and opposite percentage moves always lose. The factor is 1 - p squared.',
    'Compounding factors', 40, tol=0.15, disp='9% decrease')

add(C, 'Worker A finishes a job in 6 hours, worker B in 12 hours. Together, how many hours?',
    'num', 4, 'Add rates, not times. 1/6 + 1/12 = 1/4 per hour, so 4 hours.',
    'Rates add', 45, tol=0.05, disp='4 hours')

add(C, 'Pipe A fills a tank in 4 hours. Pipe B drains it in 6 hours. Both open, how many hours to fill?',
    'num', 12, 'Net rate = 1/4 - 1/6 = 3/12 - 2/12 = 1/12 per hour. So 12 hours.\nDraining is a negative rate. Subtract, then invert.',
    'Rates add', 50, tol=0.05, disp='12 hours')

add(C, 'A bag holds 5 red and 3 blue balls. Two are drawn without replacement. Probability both are red? Decimal to three places.',
    'num', 0.357, 'First 5/8, then 4/7. Product = 20/56 = 5/14 = 0.357.\nTrap: using 5/8 twice, which is the with-replacement answer.',
    'Conditional probability', 60, tol=0.006, disp='5/14 = 0.357')

add(C, 'A server handles 1,200 requests per minute at 60% of capacity. What is maximum capacity in requests per minute?',
    'num', 2000, '1200 / 0.6 = 2000.\nTrap: adding 40% to 1200. That takes the percentage of the wrong base.',
    'Percentage base', 30, tol=1, disp='2,000 req/min')

add(C, 'Two fair dice are rolled. Probability the total is 10 or more? Decimal to three places.',
    'num', 0.167, 'Sum 10: 3 ways. Sum 11: 2. Sum 12: 1. Total 6 of 36 = 1/6 = 0.167.',
    'Counting outcomes', 50, tol=0.006, disp='1/6 = 0.167')

add(C, 'Revenue grew from 4m to 6.5m over two years. CAGR as a percentage to one decimal place?',
    'num', 27.5, 'CAGR = (6.5/4)^(1/2) - 1. 1.625 has square root about 1.275, so 27.5%.\nTrap: 62.5% total / 2 = 31.25%, which ignores compounding.',
    'Compound growth', 60, tol=0.5, disp='27.5% per year')

add(C, '20% of inbox messages are spam. A filter flags 90% of spam and 5% of legitimate mail. A message is flagged. Probability it is spam, as a percentage to one decimal place?',
    'num', 81.8, 'Work in counts per 100. Spam flagged 20 x 0.9 = 18. Legit flagged 80 x 0.05 = 4. Total 22.\n18/22 = 9/11 = 81.8%.\nTrap: 90%, which is sensitivity, not precision.',
    'Bayes by counts', 75, tol=0.6, disp='9/11 = 81.8%')

add(C, 'A disease affects 1 in 1,000. A test is 99% sensitive and 95% specific. A random person tests positive. Probability they have it, as a percentage to one decimal place?',
    'num', 1.9, 'Per 100,000: 100 have it, 99 test positive. 99,900 do not, 5% = 4,995 false positives.\n99 / (99 + 4995) = 99/5094 = 1.9%.\nBase rates dominate. This is the single most tested idea in the family.',
    'Bayes by counts', 90, tol=0.25, disp='about 1.9%')

add(C, 'A colony of 500 bacteria doubles every 3 days. How many after 15 days?',
    'num', 16000, '15/3 = 5 doublings. 500 x 2^5 = 16,000.\nTrap: multiplying by 5 instead of raising to the 5th power.',
    'Compound growth', 40, tol=1, disp='16,000')

add(C, "A rectangle's length rises 20% while its width falls 20%. Percentage change in area?",
    'num', -4, '1.20 x 0.80 = 0.96, a 4% decrease. In general the factor is 1 - p squared.',
    'Compounding factors', 40, tol=0.2, disp='4% decrease')

add(C, 'A shop marks up cost by 40%, then discounts the marked price by 25%. Profit margin on cost, as a percentage?',
    'num', 5, '1.40 x 0.75 = 1.05, so 5% above cost.',
    'Compounding factors', 45, tol=0.15, disp='5%')

add(C, 'If 8 machines make 8 widgets in 8 minutes, how many minutes do 24 machines need to make 24 widgets?',
    'num', 8, 'Each machine makes one widget in 8 minutes. Scaling machines and widgets equally leaves the time unchanged.\nAnswer is 8, not 24.',
    'Rate invariance', 45, tol=0, disp='8 minutes')

add(C, 'A car travels the first half of a journey at 30 km/h and the second half at 60 km/h. Average speed in km/h?',
    'num', 40, 'Take distance 2d. Time = d/30 + d/60 = 3d/60 = d/20. Speed = 2d / (d/20) = 40.\nThis is the harmonic mean, always below the arithmetic mean of 45.',
    'Harmonic trap', 60, tol=0.2, disp='40 km/h')

add(C, 'A number is increased by 20% and the result is 96. What was the original?',
    'num', 80, '96 / 1.2 = 80.\nTrap: subtracting 20% of 96, giving 76.8.',
    'Percentage base', 30, tol=0.1, disp='80')

add(C, 'What is 37 x 43?',
    'num', 1591, 'Use the difference of squares: (40-3)(40+3) = 1600 - 9 = 1591.\nSpot symmetric pairs around a round number.',
    'Mental arithmetic', 25, tol=0, disp='1,591')

add(C, 'What is 998 squared?',
    'num', 996004, '(1000-2)^2 = 1,000,000 - 4,000 + 4 = 996,004.',
    'Mental arithmetic', 30, tol=0, disp='996,004')

add(C, 'A 15% tip on a 68 bill, to the nearest 0.1?',
    'num', 10.2, '10% is 6.8, half of that is 3.4, total 10.2.\nDecompose percentages into 10% and 5% chunks.',
    'Mental arithmetic', 25, tol=0.05, disp='10.20')

add(C, 'Three people can paint 3 walls in 3 hours. How many hours for 9 people to paint 9 walls?',
    'num', 3, 'One person paints one wall in 3 hours. Scaling both sides equally leaves time unchanged. 3 hours.',
    'Rate invariance', 40, tol=0, disp='3 hours')

add(C, 'A lake is covered by lily pads that double in area daily. The lake is fully covered on day 30. On which day was it half covered?',
    'num', 29, 'Working backwards, halving once takes you to day 29.\nExponential intuition: almost all the growth happens at the end.',
    'Compound growth', 30, tol=0, disp='Day 29')

add(C, 'You have a 60% chance of passing each of two independent tests. Probability of passing at least one, as a percentage?',
    'num', 84, 'P(fail both) = 0.4 x 0.4 = 0.16. So at least one = 84%.\nFor "at least one", always compute the complement.',
    'Complement rule', 45, tol=0.2, disp='84%')

add(C, 'A team wins 60% of matches. Over 3 independent matches, probability of exactly 2 wins, to three decimals?',
    'num', 0.432, 'C(3,2) x 0.6^2 x 0.4 = 3 x 0.36 x 0.4 = 0.432.',
    'Binomial', 60, tol=0.006, disp='0.432')

add(C, 'A queue grows by 40 people per hour and is served at 55 per hour. Starting at 90 people, how many minutes until it clears?',
    'num', 360, 'Net drain = 15 per hour. 90/15 = 6 hours = 360 minutes.',
    'Rates add', 50, tol=1, disp='360 minutes')

add(C, 'What is 1/8 as a percentage?',
    'num', 12.5, '1/8 = 0.125 = 12.5%. Memorise the eighths: 12.5, 25, 37.5, 50, 62.5, 75, 87.5.',
    'Mental arithmetic', 15, tol=0.05, disp='12.5%')

add(C, 'A dataset of 200 rows is split 70/15/15 into train, validation and test. How many rows in the test set?',
    'num', 30, '15% of 200 = 30.',
    'Percentage base', 20, tol=0, disp='30 rows')

add(C, 'A model runs in 40 ms. You must serve 1,000 requests per second. What is the minimum number of parallel workers, assuming perfect parallelism?',
    'num', 40, 'One worker does 1/0.04 = 25 requests per second. 1000/25 = 40 workers.',
    'Throughput', 60, tol=0, disp='40 workers')

add(C, 'Storage costs 0.02 per GB per month. You store 500 TB. Annual cost?',
    'num', 120000, '500 TB = 500,000 GB. 500,000 x 0.02 = 10,000 per month. x 12 = 120,000 per year.\nWatch the unit conversion. That is where the error usually is.',
    'Unit conversion', 60, tol=1, disp='120,000 per year')

add(C, 'An experiment shows a conversion lift from 2.0% to 2.4%. What is the relative increase, as a percentage?',
    'num', 20, 'Absolute lift is 0.4 percentage points. Relative = 0.4/2.0 = 20%.\nKnow which one is being asked. Percentage points and percentages are different quantities.',
    'Percentage points', 45, tol=0.2, disp='20% relative (0.4 points absolute)')

# ============================ DEDUCTIVE LOGIC ============================
C = 'logic'

add(C, 'Four cards show: 7, K, 4, A. Each has a letter on one face and a number on the other.\nRule: "If a card has a vowel on one face, it has an even number on the other."\nWhich must you turn over?',
    'mc', 1, 'Turn only cards that could falsify the rule.\nA is a vowel, so its reverse must be even. Turn it.\n7 is odd, so a vowel behind it breaks the rule. Turn it.\n4 being even proves nothing either way. K is a consonant and unconstrained.\nThe Wason selection task. People wrongly pick 4 because they seek confirmation instead of falsification.',
    'Falsify, do not confirm', 90, opts=['A and 4', 'A and 7', 'A, 4 and 7', 'A only'], disp='A and 7')

add(C, 'Rule: "If a customer is premium, they get free delivery."\nWhich single case disproves it?',
    'mc', 2, 'A conditional P implies Q is broken only by P true and Q false: a premium customer without free delivery.\nA non-premium customer with free delivery is irrelevant, since the rule never said only premium customers get it.',
    'Falsify, do not confirm', 60,
    opts=['A non-premium customer with free delivery', 'A premium customer with free delivery', 'A premium customer without free delivery', 'A non-premium customer without free delivery'],
    disp='A premium customer without free delivery')

add(C, 'Knights always tell the truth, knaves always lie. A says: "We are both knaves."\nWhat are A and B?',
    'mc', 2, 'If A were a knight the statement would be true, making A a knave. Contradiction, so A is a knave.\nThen the statement is false, so they are not both knaves, meaning B is a knight.',
    'Assume and contradict', 75, opts=['Both knaves', 'A knight, B knave', 'A knave, B knight', 'Cannot be determined'],
    disp='A is a knave, B is a knight')

add(C, 'A says: "B is a knight." B says: "We are of opposite types."\nWhat are A and B?',
    'mc', 3, 'Suppose A is a knight. Then B is a knight, so B tells the truth, so they are opposite types. But both are knights. Contradiction.\nSo A is a knave, and B is not a knight, so B is a knave. Check B: as a knave, B lies, so they are not opposite. Both knaves is consistent.',
    'Assume and contradict', 90, opts=['Both knights', 'A knight, B knave', 'A knave, B knight', 'Both knaves'],
    disp='Both are knaves')

add(C, 'You have 8 identical balls, one heavier. Minimum weighings on a balance that guarantees finding it?',
    'num', 2, 'Split 3, 3, 2. Weigh the threes.\nIf one sinks, weigh 1 v 1 from it; either one sinks or it is the third.\nIf they balance, weigh the remaining two.\nEach weighing has three outcomes, so split into thirds, not halves.',
    'Three-way splitting', 75, tol=0, disp='2 weighings')

add(C, 'You have 9 identical balls, one heavier. Minimum weighings that guarantees finding it?',
    'num', 2, 'Split 3, 3, 3. Weigh two groups. Either one sinks or the untouched group holds it.\nThen weigh 1 v 1 from the identified group. 2 weighings.\nThree outcomes per weighing means k weighings distinguish 3^k cases, and 9 = 3 squared.',
    'Three-way splitting', 60, tol=0, disp='2 weighings')

add(C, 'You have 27 identical balls, one heavier. Minimum weighings that guarantees finding it?',
    'num', 3, '3^3 = 27, so 3 weighings. Split into three groups of nine each time.',
    'Three-way splitting', 45, tol=0, disp='3 weighings')

add(C, 'A drawer holds 10 red, 10 blue and 10 green socks in the dark. How many draws guarantee three of one colour?',
    'num', 7, 'Worst case: 2 of each colour is 6 socks with no triple. The 7th must complete one.\nPigeonhole: k(n-1) + 1 = 3 x 2 + 1 = 7.',
    'Worst case first', 60, tol=0, disp='7 socks')

add(C, 'A drawer holds socks in 4 colours. How many draws guarantee a matching pair?',
    'num', 5, 'Worst case is 4 socks, all different. The 5th must match.\nPigeonhole with n+1 items into n categories.',
    'Worst case first', 40, tol=0, disp='5 socks')

add(C, 'All engineers are analytical. Some analytical people are impatient.\nDoes it follow that some engineers are impatient?',
    'mc', 1, 'Engineers sit inside the analytical set, but the impatient overlap could avoid them entirely.\nPossible is not the same as entailed.',
    'Draw the Venn', 60, opts=['Yes, it follows', 'No, it does not follow', 'Only if all analytical people are engineers'],
    disp='No, it does not follow')

add(C, 'No mammals are cold-blooded. All whales are mammals.\nDoes it follow that no whales are cold-blooded?',
    'mc', 0, 'Whales are inside mammals, and mammals are entirely outside the cold-blooded set. So whales are too. Valid.',
    'Draw the Venn', 45, opts=['Yes, it follows', 'No, it does not follow', 'Cannot be determined'],
    disp='Yes, it follows')

add(C, 'Some managers are engineers. All engineers are graduates.\nDoes it follow that some managers are graduates?',
    'mc', 0, 'The managers who are engineers must be graduates, since every engineer is. So at least one manager is a graduate. Valid.',
    'Draw the Venn', 60, opts=['Yes, it follows', 'No, it does not follow', 'Cannot be determined'],
    disp='Yes, it follows')

add(C, 'Four people cross a bridge at night with one torch. At most two cross at a time, the torch must travel with them, and a pair moves at the slower speed.\nTimes are 1, 2, 5 and 10 minutes. Minimum total time?',
    'num', 17, 'Send the two slowest together so the 10 hides inside the 5.\n1+2 across (2), 1 back (1), 5+10 across (10), 2 back (2), 1+2 across (2) = 17.\nShuttling the fastest every time gives 19, which feels efficient but pays 10 and 5 separately.',
    'Pair the costly items', 120, tol=0, disp='17 minutes')

add(C, 'You have a 3-litre jug and a 5-litre jug, and unlimited water. What is the minimum number of pour operations to measure exactly 4 litres?',
    'num', 6, 'Fill 5. Pour into 3, leaving 2 in the 5. Empty the 3. Pour the 2 across. Fill 5. Top up the 3 (needs 1), leaving exactly 4 in the 5.\nThat is 6 operations. Track the state as a pair and search.',
    'State-space search', 120, tol=0, disp='6 operations')

add(C, 'A rope burns unevenly and takes exactly 60 minutes end to end. With two such ropes and a lighter, how many minutes is the shortest interval you can measure beyond 60 and 30?',
    'num', 45, 'Light rope A at both ends and rope B at one end. A is gone at 30 minutes, at which point B has 30 minutes left.\nNow light B at its other end: it burns out in 15 more. 30 + 15 = 45.\nBurning both ends halves the remaining time regardless of unevenness.',
    'Symmetry trick', 120, tol=0, disp='45 minutes')

add(C, 'Twelve coins, one counterfeit of unknown weight, heavier or lighter. Minimum weighings to identify it and whether it is heavy or light?',
    'num', 3, 'There are 24 possible outcomes (12 coins x 2 directions). Three weighings give 3^3 = 27 distinguishable results, which is just enough.\nTwo weighings give only 9, so it cannot be done in two.\nCount the information before searching for the procedure.',
    'Information bound', 120, tol=0, disp='3 weighings')

add(C, 'In a room of 23 people, is the probability that two share a birthday closer to 10%, 50% or 90%?',
    'mc', 1, 'About 50%. There are C(23,2) = 253 pairs, and each has roughly a 1/365 chance of matching.\nCount pairs, not people. The counterintuitive result comes from pair growth being quadratic.',
    'Count the pairs', 45, opts=['About 10%', 'About 50%', 'About 90%'], disp='About 50%')

add(C, 'Three switches downstairs control one bulb upstairs. You may go upstairs only once. What is the minimum number of switches you must physically touch to identify the right one?',
    'num', 2, 'Turn switch 1 on for a few minutes, then off. Turn switch 2 on. Go up.\nLit means 2. Off but warm means 1. Off and cold means 3.\nYou touched two switches. The trick is using heat as a second channel of information.',
    'Find another channel', 120, tol=0, disp='2 switches')

add(C, 'Statement: "Only members may enter."\nWhich follows logically?',
    'mc', 1, '"Only P may Q" means Q implies P: anyone entering is a member.\nIt does not promise that every member enters.',
    'Translate the conditional', 60,
    opts=['All members enter', 'Anyone who enters is a member', 'Some members do not enter', 'Non-members sometimes enter'],
    disp='Anyone who enters is a member')

add(C, 'If it rains, the match is cancelled. The match was cancelled.\nWhat follows?',
    'mc', 2, 'Affirming the consequent is invalid. The match could be cancelled for other reasons.\nOnly "not cancelled implies no rain" follows, the contrapositive.',
    'Contrapositive only', 60,
    opts=['It rained', 'It did not rain', 'Nothing about the weather follows', 'It probably rained'],
    disp='Nothing about the weather follows')

add(C, 'If a build passes, it is deployed. A build was not deployed.\nWhat follows?',
    'mc', 1, 'This is the contrapositive of P implies Q, which is valid: not Q implies not P.\nSo the build did not pass.',
    'Contrapositive only', 50,
    opts=['The build passed', 'The build did not pass', 'Nothing follows', 'The build may have passed'],
    disp='The build did not pass')

add(C, 'You face two doors, one safe and one fatal, with one guard each. One guard always lies, the other always tells the truth, and you do not know which is which. You may ask one guard one yes/no question. What question guarantees the safe door?',
    'mc', 0, 'Ask either guard: "If I asked the other guard whether this door is safe, would they say yes?"\nThe double reference passes through exactly one lie either way, so the answer is always inverted. Take the opposite.\nGeneral technique: nest the question so both paths carry the same parity of lies.',
    'Parity of lies', 120,
    opts=['"Would the other guard say this door is safe?" then take the opposite',
          '"Is this door safe?" then take the answer at face value',
          '"Are you the truthful guard?" then infer',
          'No single question can work'],
    disp='Ask what the other guard would say, then invert it')

print('bank1 questions:', len(Q))
import json
json.dump(Q, open('bank_part1.json', 'w'))
