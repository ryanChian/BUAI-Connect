// Matching engine for BUAI Connect. Runs in the browser and in Node.
//
// Method: maximum weight bipartite matching, solved with the Hungarian algorithm.
// Every allowed little-big pair gets a score from 0 to 100, and the solver finds the
// set of pairs with the best overall result.
// Added rules:
//  1. A big is always in an older cohort than the little.
//  2. Coverage beats fit: every big gets a first little before anyone gets a second.
//  3. Poor pairs cost disproportionately more (squared shortfall), so one student
//     isn't given a bad match to raise everyone else's total.
(function (root) {
  const both = (a, b) => (a || []).filter(x => (b || []).includes(x));
  const WEIGHTS = { career: 45, want: 35, path: 20 };

  // What the younger student wants from a big and the older one can help with. Freshmen and sophomores say
  // what they want. Sophomores, juniors and seniors say what they can help with. When nobody has said what
  // they want, or both are in the same class, the pair is compared on the answer they both gave.
  function needs(a, b) {
    const [little, big] = a.year <= b.year ? [a, b] : [b, a];
    if (little.year >= 2) return both(little.help, big.help);
    return both(little.want, little.year === big.year ? big.want : big.help);
  }

  function score(a, b) {
    const i = both(a.ind, b.ind).length, r = both(a.role, b.role).length;
    const w = needs(a, b).length, p = both(a.path, b.path).length;
    return (i ? 25 : 0) + (r ? 20 : 0) + (w > 1 ? 35 : w ? 22 : 0) + (p ? 20 : 0);
  }

  // Hungarian algorithm: cheapest one-to-one assignment, rows <= columns.
  function assign(cost) {
    const n = cost.length, m = cost[0].length;
    const u = Array(n + 1).fill(0), v = Array(m + 1).fill(0), p = Array(m + 1).fill(0), way = Array(m + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0;
      const min = Array(m + 1).fill(Infinity), used = Array(m + 1).fill(false);
      do {
        used[j0] = true; const i0 = p[j0]; let d = Infinity, j1 = 0;
        for (let j = 1; j <= m; j++) if (!used[j]) {
          const c = cost[i0 - 1][j - 1] - u[i0] - v[j];
          if (c < min[j]) { min[j] = c; way[j] = j0; }
          if (min[j] < d) { d = min[j]; j1 = j; }
        }
        for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else min[j] -= d;
        j0 = j1;
      } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const out = []; for (let j = 1; j <= m; j++) if (p[j]) out[p[j] - 1] = j - 1;
    return out;
  }

  const load = (pairs, k, id) => pairs.filter(p => p[k] === id).length;

  // Who still needs a big or a little.
  function gaps(people, pairs) {
    const g = [];
    for (const p of people) {
      if (p.year < 3 && !load(pairs, 'l', p.id) && people.some(q => q.year > p.year)) g.push({ id: p.id, need: 'big' });
      if (p.year > 0 && !load(pairs, 'b', p.id) && people.some(q => q.year < p.year)) g.push({ id: p.id, need: 'little' });
    }
    return g;
  }

  // Best people for one gap: spare capacity first, then fit, closest cohort and fewest matches so far.
  function suggest(people, pairs, id, need, n = 3) {
    const me = people.find(p => p.id === id), k = need === 'big' ? 'b' : 'l';
    return people.filter(p => need === 'big' ? p.year > me.year : p.year < me.year)
      .filter(p => !pairs.some(x => need === 'big' ? x.l === id && x.b === p.id : x.b === id && x.l === p.id))
      .map(p => ({ p, v: score(me, p) - 30 * load(pairs, k, p.id) - 4 * Math.abs(p.year - me.year) - 8 * (load(pairs, 'l', p.id) + load(pairs, 'b', p.id)) }))
      .sort((a, b) => b.v - a.v).slice(0, n).map(x => x.p);
  }

  // Fill every remaining gap without touching existing pairs.
  function cover(people, pairs) {
    pairs = pairs.slice();
    for (let g; (g = gaps(people, pairs)[0]);) {
      const p = suggest(people, pairs, g.id, g.need, 1)[0];
      pairs.push(g.need === 'big' ? { l: g.id, b: p.id } : { l: p.id, b: g.id });
    }
    return pairs;
  }

  function match(people) {
    const L = people.filter(p => p.year < 3 && people.some(q => q.year > p.year));
    const B = people.filter(p => p.year > 0 && people.some(q => q.year < p.year));
    if (!L.length || !B.length) return [];
    let k = 3; // little slots per big, raised if a cohort would not fit
    for (let y = 0; y < 3; y++) {
      const older = B.filter(b => b.year > y).length;
      if (older) k = Math.max(k, Math.ceil(L.filter(l => l.year >= y).length / older));
    }
    const slots = []; for (let s = 0; s < k; s++) for (const b of B) slots.push([b, s]);
    const extra = s => s === 0 ? -5000 : s === 1 ? 0 : 5000 * s;
    const cost = L.map(l => slots.map(([b, s]) => b.year > l.year ? (100 - score(l, b)) ** 2 / 100 + extra(s) : 1e7));
    const pairs = [];
    assign(cost).forEach((j, i) => { if (cost[i][j] < 1e6) pairs.push({ l: L[i].id, b: slots[j][0].id }); });
    return cover(people, pairs);
  }

  const api = { WEIGHTS, score, both, needs, assign, gaps, suggest, cover, match, load };
  if (typeof module !== 'undefined') module.exports = api; else root.Match = api;
})(this);
