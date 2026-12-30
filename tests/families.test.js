// Checks for the family map's data and positions. Run with: node tests/families.test.js
const assert = require('node:assert/strict');
const Match = require('../site/match.js'), Families = require('../site/families.js');
const { list } = require('../site/students.js'), { list: big, withSecondBigs } = require('./students-160.js');

let done = 0;
const test = (name, run) => { run(); done++; console.log('ok  ', name); };
const person = (id, year, name = id) => ({ id, name, year, ind: [], role: [], path: [], want: [], help: [], chats: 0 });
const pair = (l, b) => ({ l, b });
const user = { ...list[0], id: 'me', name: 'Test User', called: 'Test' };

const everyoneOnce = (people, pairs) => {
  const m = Families.build(people, pairs), seen = m.families.flatMap(f => f.members);
  assert.equal(seen.length, people.length);
  assert.equal(new Set(seen).size, people.length);
  for (const f of m.families) for (const id of f.members) assert.equal(m.familyOf[id], f.id);
  return m;
};

// Points along a path made of M, L and C commands.
const points = d => {
  const out = []; let at = null;
  for (const [, c, n] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const v = n.trim().split(/[\s,]+/).map(Number);
    if (c === 'M') at = v;
    const p = c === 'L' ? [at, at, v, v] : c === 'C' ? [at, v.slice(0, 2), v.slice(2, 4), v.slice(4)] : [at, at, at, at];
    for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; out.push([0, 1].map(k => u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k])); }
    at = p[3];
  }
  return out;
};
const { CIRCLE, NAME_W, NAME_BOTTOM } = Families.SIZE;
const boxes = n => [[n.x - CIRCLE, n.y - CIRCLE, n.x + CIRCLE, n.y + CIRCLE], [n.x - NAME_W / 2, n.y + CIRCLE, n.x + NAME_W / 2, n.y + NAME_BOTTOM], ...(n.stubs || []).map(s => [s.x, s.y - 11, s.x + s.w, s.y + 11])];
const apart = (a, b) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];

const cleanLayout = m => {
  for (const f of m.families) {
    const t = Families.layout(f, m), B = t.nodes.flatMap(n => boxes(n).map(b => ({ id: n.id, b })));
    B.forEach((a, i) => B.slice(i + 1).forEach(b => assert.ok(a.id === b.id || apart(a.b, b.b), `${f.name}: ${a.id} and ${b.id} overlap`)));
    for (const line of [...t.lines, ...t.dashed]) for (const [x, y] of points(line.d)) for (const { id, b } of B)
      assert.ok(!(x > b[0] && x < b[2] && y > b[1] && y < b[3]), `${f.name}: the line ${line.b} to ${line.l} runs through ${id}`);
    for (const { b } of B) assert.ok(b[0] >= 0 && b[1] >= 0 && b[2] <= t.width && b[3] <= t.height, `${f.name}: something sits outside the family`);
    assert.equal(t.lines.length, f.links.length);
  }
};
const cleanOverview = (m, cols) => {
  const o = Families.overview(m, cols);
  assert.equal(o.tiles.length, m.families.length);
  o.tiles.forEach((a, i) => o.tiles.slice(i + 1).forEach(b => assert.ok(apart([a.x, a.y, a.x + a.w, a.y + a.h], [b.x, b.y, b.x + b.w, b.y + b.h]))));
  for (const t of o.tiles) assert.ok(t.treeX >= t.x && t.treeX + t.tree.width <= t.x + t.w && t.treeY >= t.y && t.treeY + t.tree.height <= t.y + t.h);
};

for (const [name, people] of [['32 sample students', list], ['33 students', [user, ...list]], ['160 students', big]]) {
  test(`${name}: everyone is in exactly one family, with a clean layout`, () => {
    const m = everyoneOnce(people, Match.match(people));
    cleanLayout(m);
    for (const cols of [1, 2, 5, 8]) cleanOverview(m, cols);
  });
}
test('160 students make 40 families', () => assert.equal(Families.build(big, Match.match(big)).families.length, 40));
test('160 students with second bigs still get one family each and a clean layout', () => {
  const pairs = withSecondBigs(Match.match(big)), m = everyoneOnce(big, pairs);
  assert.equal(m.families.flatMap(f => f.seconds).length, 7);
  cleanLayout(m);
});
test('a student with two bigs stays with the first big’s family', () => {
  const P = [person('s1', 3), person('s2', 3), person('f', 0)], m = everyoneOnce(P, [pair('f', 's1'), pair('f', 's2')]);
  assert.equal(m.familyOf.f, 's1');
  assert.deepEqual(m.families.find(f => f.id === 's1').links, [pair('f', 's1')]);
  assert.deepEqual(m.families.flatMap(f => f.seconds), [pair('f', 's2')]);
  // Both families show a label that leads to the other one.
  const stubs = m.families.flatMap(f => Families.layout(f, m).nodes.flatMap(n => n.stubs.map(s => [n.id, s.to, s.role])));
  assert.deepEqual(stubs.sort(), [['f', 's2', 'big'], ['s2', 'f', 'little']]);
  cleanLayout(m);
});
test('two bigs in the same family get a dashed line inside it', () => {
  const P = [person('s', 3), person('j', 2), person('j2', 2), person('o', 1), person('f', 0)];
  const m = everyoneOnce(P, [pair('j', 's'), pair('j2', 's'), pair('o', 'j'), pair('f', 'o'), pair('f', 's'), pair('f', 'j2')]);
  assert.equal(m.families.length, 1);
  assert.deepEqual(Families.layout(m.families[0], m).dashed.map(d => d.b).sort(), ['j2', 's']);
  cleanLayout(m);
});
test('a student with no little ends the line', () => {
  const m = everyoneOnce([person('s', 3), person('j', 2)], [pair('j', 's')]);
  assert.deepEqual(m.kin('j'), { bigs: ['s'], littles: [] });
  cleanLayout(m);
});
test('a student with no big and no little is a family of one', () => {
  const m = everyoneOnce([person('s', 3), person('j', 2), person('x', 0)], [pair('j', 's')]);
  assert.deepEqual(m.families.map(f => f.members.length), [2, 1]);
});
test('a family without a senior is named after whoever is at the top', () => {
  const m = Families.build([person('a', 2, 'Arjun Mehta'), person('b', 0, 'Bo Li')], [pair('b', 'a')]);
  assert.equal(m.families[0].name, 'Arjun’s family');
  assert.equal(m.families[0].slug, 'arjun');
});
test('a line that skips classes keeps its own empty column', () => {
  const P = [person('s', 3), person('j', 2), person('o', 1), person('f', 0), person('f2', 0)];
  cleanLayout(everyoneOnce(P, [pair('j', 's'), pair('o', 'j'), pair('f', 'o'), pair('f2', 's')]));
});
test('repeated first names get different links and labels', () => {
  const m = Families.build([person('1', 3, 'Mei Zhang'), person('2', 3, 'Mei Xu'), person('3', 3, 'Mei Xiao'), person('4', 3, 'Zoë Ruiz'), person('5', 3, '李 明')], []);
  assert.equal(new Set(Object.values(m.slugs)).size, 5);
  assert.equal(m.slugs['1'], 'mei-z');
  assert.equal(m.labels['1'], 'Mei Z.');
  assert.equal(m.slugs['4'], 'zoe');
  for (const id of '12345') assert.equal(m.find(m.slugs[id]), id);
  assert.equal(m.find('nobody'), null);
  assert.equal(m.find('constructor'), null);
});
test('pairs that name someone who isn’t there are left out', () => assert.equal(everyoneOnce([person('s', 3)], [pair('gone', 's'), pair('s', 'gone')]).families.length, 1));
test('random matches always give each student one family and a clean layout', () => {
  let n = 7; const rnd = k => (n = (n * 48271) % 2147483647) % k;
  for (let q = 0; q < 300; q++) {
    const P = Array.from({ length: 2 + rnd(24) }, (_, i) => person('p' + i, rnd(4))), pairs = [];
    for (const p of P) for (let k = rnd(3); k > 0; k--) { const older = P.filter(b => b.year > p.year && !pairs.some(x => x.l === p.id && x.b === b.id)); if (older.length) pairs.push(pair(p.id, older[rnd(older.length)].id)); }
    const m = everyoneOnce(P, pairs); cleanLayout(m); cleanOverview(m, 1 + rnd(6));
    assert.equal(m.families.flatMap(f => [...f.links, ...f.seconds]).length, pairs.length);
  }
});
test('columns keep every family wide enough to read', () => {
  for (const [w, h] of [[340, 520], [760, 600], [1150, 650], [1900, 1000]]) for (const n of [1, 5, 40]) {
    const c = Families.columns(n, w, h, { w: 700, h: 900 });
    assert.ok(c >= 1 && c <= n && (c === 1 || w / c >= Families.SIZE.MIN_TILE - 1), `${n} families at ${w} by ${h} gave ${c}`);
  }
});
console.log(`${done} family checks passed`);
