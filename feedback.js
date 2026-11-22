// Ergo reasoning feedback: rule-based checks on how an answer is structured (Frame → Method → Work → Commit → Check).
// shortcut: keyword heuristics, not understanding; upgrade to an LLM grader behind a server function if users want deeper feedback.
(function (root) {
  const has = (re, s) => re.test(s);
  const count = (re, s) => (s.match(re) || []).length;

  function feedback(text, ctx) {
    ctx = ctx || {};
    const t = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const words = t ? t.split(' ').length : 0;
    if (words < 5) return null; // nothing to grade

    const promptNums = new Set((String(ctx.prompt || '').match(/\d+(\.\d+)?/g) || []));
    const reusedNums = [...new Set(t.match(/\d+(\.\d+)?/g) || [])].filter(n => promptNums.has(n)).length;
    const techWords = String(ctx.technique || '').toLowerCase().match(/[a-z]{5,}/g) || [];
    const flips = count(/\b(actually|wait|scratch that|never ?mind|or maybe|no no|hang on|on second thought)\b/g, t);
    const fillers = count(/\b(um+|uh+|erm+|you know|kind of|sort of)\b/g, t);

    const checks = [
      { key: 'frame', label: 'Framed the problem',
        ok: has(/\b(given|we know|we have|we want|we need|asking|asked|the question|find|there are|there's|out of)\b/, t) || reusedNums >= 2,
        tip: 'Open by saying what you are given and what you are asked for, before any calculation.' },
      { key: 'method', label: 'Named a method',
        ok: has(/\b(1|one) minus\b/, t) || has(/\b(because|using|use|so i|approach|method|condition|conditional|bayes|count|complement|symmetry|expected|expectation|total|independent|ratio|restrict|prior|likelihood|case)\b/, t)
          || techWords.some(w => t.includes(w)),
        tip: 'Say which tool you are using and why ("this is conditional, so I restrict to…") before you compute.' },
      { key: 'work', label: 'Showed the working',
        ok: has(/\d\s*(\*|x|×|\/|\+|-|÷)\s*\d|\b(times|divided|over|plus|minus|multiply|add|subtract|out of)\b/, t),
        tip: 'Say the key calculation out loud, step by step, so a listener can follow and catch slips.' },
      { key: 'commit', label: 'Committed to an answer',
        ok: has(/\b(answer is|so it'?s|so it is|final answer|i'?ll go with|i'?m going with|that gives|which gives|so the probability is|equals|comes to)\b/, t),
        tip: 'End with one clear sentence: "So the answer is …". Commit before you second-guess.' },
      { key: 'check', label: 'Sense-checked it',
        ok: has(/\b(check|sanity|makes sense|sense check|plausible|roughly|ballpark|between 0 and 1|less than|more than|bigger than|smaller than|intuition|double.?check)\b/, t),
        tip: 'Add one line that tests the answer: is it between 0 and 1, bigger or smaller than you expected, and why?' },
      { key: 'steady', label: 'Stayed steady',
        ok: flips < 2,
        tip: `You changed direction ${flips} times. Pause, decide, then commit. Revise only when you can name the reason.` },
      { key: 'concise', label: 'Concise',
        ok: words <= 220 && fillers <= Math.max(1, words / 30),
        tip: words > 220 ? `That was ${words} words. Aim for under 150: frame, method, one line of working, answer, check.` : `Cut the fillers (${fillers}). A short pause sounds more confident than "um".` },
    ];
    const passed = checks.filter(c => c.ok).length;
    return { score: passed, total: checks.length, words, checks };
  }

  const api = { feedback };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ErgoFeedback = api;
})(this);
