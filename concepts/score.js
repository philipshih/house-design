/* Scorecard. Five goals are computed from the model, four are the architect's judgement; every score runs 0 to 10. */
(function (root) {
'use strict';
const n = (v, a, b) => Math.max(0, Math.min(10, (v - a) / (b - a) * 10));
/* judged: architecture, daily function, privacy, long-term value; flags: walk-in pantry, mudroom storage */
const J = { existing: [4, 4, 6, 4, 0, 0], A: [5, 6, 6, 5.5, 0, 1], B: [6.5, 7, 6, 7, 1, 1], C: [8, 8, 5.5, 7.5, 1, 1], D: [8.5, 9.5, 7.5, 9, 1, 1], E: [9.5, 9, 9, 8.5, 1, 1] };
const GOALS = [['arch', 'Architectural quality', 15, 0], ['func', 'Everyday function', 15, 0], ['light', 'Natural light', 10, 1], ['space', 'Sense of space', 10, 1], ['priv', 'Privacy', 10, 0], ['store', 'Storage', 7, 1], ['circ', 'Circulation', 10, 1], ['value', 'Long-term value', 13, 0], ['ease', 'Ease of building', 15, 1]];
function complexity(s) { /* wall work, structure touched, outside openings, plumbing moved, new roof shape, added floor */
  const p = { walls: (s.demoFt + s.addFt) / 18, structure: s.flag.length * .8, outside: s.ext * .7, plumbing: s.wet * .45, roof: { C: 2.5, D: 2.5, E: 9 }[s.k] || 0, added: Math.max(0, s.gross - 2811) / 50 }; return { p, t: Object.values(p).reduce((a, b) => a + b, 0) }; }
function scores(s) { const j = J[s.k], r = s.routes; return { arch: j[0], func: j[1], light: n(s.light.shared, 40, 95), space: (n(s.open.area, 200, 1200) + n(s.cook.area, 400, 1100) + n(s.arrive.area, 300, 900)) / 3, priv: j[2], store: n(s.storage, 80, 140) * .7 + j[4] * 1.5 + j[5] * 1.5, circ: n(r.grocery.len, 70, 30) * .5 + n(s.hall, 210, 110) * .3 + n(r.arrive.len, 46, 26) * .2, value: j[3], ease: n(complexity(s).t, 46, 0) }; }
const total = (q, w) => { let a = 0, b = 0; GOALS.forEach(([k]) => { a += q[k] * w[k]; b += w[k]; }); return b ? a / b : 0; };
const API = { GOALS, scores, total, complexity, weights: () => Object.fromEntries(GOALS.map(g => [g[0], g[2]])) }; root.SCORE = API; if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
