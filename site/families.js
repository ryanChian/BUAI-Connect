// Works out the families and where everything sits on the family map. It draws nothing, so it runs in the browser and in Node.
//
// A family is one senior and everyone below them. Each student belongs to the family of their first big. Any other big
// is kept as a "second", drawn as a dashed line. All of it comes from the people and their pairs, so adding a student
// never means changing a position by hand.
(function (root) {
  const d3 = typeof module !== 'undefined' ? require('./d3.min.js') : root.d3;

  // Sizes on the map before zooming. MIN_TILE is the narrowest a family can be on screen in the overview.
  const SIZE = { CIRCLE: 27, NAME_W: 112, NAME_BOTTOM: 54, COLUMN: 122, ROW: 148, STUB: 150, STUB_ROW: 24, LABELS: 118, EDGE: 14, MIN_TILE: 150 };
  const LINE_TOP = SIZE.NAME_BOTTOM + 3, LINE_END = SIZE.CIRCLE + 1, STUBS_SHOWN = 3;

  const short = (t, n) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
  const firstName = p => p.called || p.name.split(' ')[0];
  const lastInitial = p => (p.called && p.name.startsWith(p.called) ? p.name.slice(p.called.length).trim() : p.name.split(' ').slice(1).join(' '))[0] || '';
  // The name under a photo. A long one is cut, but keeps the last initial that tells two students apart.
  const tag = label => { const [, name, end] = label.match(/^(.*?)( \S\.)?$/); return label.length <= 12 ? label : end ? short(name, 9) + end : short(name, 12); };
  const slugOf = t => t.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // First names, with a last initial when two students share one. Links use the same names and never repeat.
  function naming(people) {
    const count = people.reduce((m, p) => m.set(slugOf(firstName(p)), (m.get(slugOf(firstName(p))) || 0) + 1), new Map());
    const labels = {}, slugs = {}, used = new Set();
    for (const p of people) {
      const repeated = count.get(slugOf(firstName(p))) > 1 && lastInitial(p);
      labels[p.id] = repeated ? `${firstName(p)} ${lastInitial(p)}.` : firstName(p);
      const base = slugOf(labels[p.id]) || slugOf(p.id);
      let slug = base;
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
      used.add(slug);
      slugs[p.id] = slug;
    }
    return { labels, slugs };
  }

  function build(people, allPairs) {
    const byId = new Map(people.map(p => [p.id, p]));
    const pairs = allPairs.filter(x => byId.has(x.l) && byId.has(x.b) && byId.get(x.b).year > byId.get(x.l).year);
    const { labels, slugs } = naming(people);
    const firstBig = new Map();
    for (const x of pairs) if (!firstBig.has(x.l)) firstBig.set(x.l, x);
    // A big is always older, so going up always ends.
    const topOf = id => firstBig.has(id) ? topOf(firstBig.get(id).b) : id;
    const familyOf = Object.fromEntries(people.map(p => [p.id, topOf(p.id)]));
    const isFirst = x => firstBig.get(x.l) === x;
    const byName = (a, b) => byId.get(a).name.localeCompare(byId.get(b).name);
    const families = people.filter(p => familyOf[p.id] === p.id).map(top => ({
      id: top.id, slug: slugs[top.id], name: `${labels[top.id]}’s family`, year: top.year,
      members: people.filter(p => familyOf[p.id] === top.id).map(p => p.id).sort((a, b) => byId.get(b).year - byId.get(a).year || byName(a, b)),
      links: pairs.filter(x => isFirst(x) && familyOf[x.l] === top.id),
      // Listed with the little's family. The big can be in the same family or another one.
      seconds: pairs.filter(x => !isFirst(x) && familyOf[x.l] === top.id)
    })).sort((a, b) => (a.members.length === 1) - (b.members.length === 1) || b.year - a.year || byName(a.id, b.id));
    const kin = id => ({ bigs: pairs.filter(x => x.l === id).map(x => x.b), littles: pairs.filter(x => x.b === id).map(x => x.l) });
    // Finds a student from a link. Their id works too, in case a new student with the same name changed the link.
    const bySlug = new Map(Object.entries(slugs).map(([id, s]) => [s, id]));
    const find = slug => bySlug.get(slug) ?? (byId.has(slug) ? slug : null);
    return { families, familyOf, labels, slugs, pairs, kin, find, person: id => byId.get(id) };
  }

  const curve = (x0, y0, x1, y1) => { const m = (y0 + y1) / 2; return `M${x0} ${y0}C${x0} ${m} ${x1} ${m} ${x1} ${y1}`; };

  // Labels beside a student that lead to a second big or little in another family. The side card lists any that don't fit.
  function stubsFor(id, model) {
    const home = model.familyOf[id], other = model.families.flatMap(f => f.seconds).filter(x => model.familyOf[x.b] !== model.familyOf[x.l]);
    const all = [...other.filter(x => x.l === id).map(x => ({ to: x.b, role: 'big' })), ...other.filter(x => x.b === id).map(x => ({ to: x.l, role: 'little' }))].filter(s => model.familyOf[s.to] !== home);
    return all.slice(0, STUBS_SHOWN).map(s => ({ ...s, text: `${s.role === 'big' ? 'Big' : 'Little'}: ${tag(model.labels[s.to])}` }));
  }

  // One family as a top-down tree. Every class has its own row, so a line that skips a class passes through an empty column.
  function layout(family, model) {
    const { CIRCLE, NAME_W, NAME_BOTTOM, COLUMN, ROW, STUB, STUB_ROW, LABELS, EDGE } = SIZE;
    const year = id => model.person(id).year, littles = id => family.links.filter(x => x.b === id).map(x => x.l);
    const stubs = Object.fromEntries(family.members.map(id => [id, stubsFor(id, model)]));
    const down = (id, at, from) => at > year(id) ? { via: true, id, from, children: [down(id, at - 1, from)] }
      : { id, from, children: littles(id).sort((a, b) => family.members.indexOf(a) - family.members.indexOf(b)).map(l => down(l, at - 1, id)) };
    const space = n => n.data.via ? COLUMN / 2 : COLUMN + (stubs[n.data.id].length ? 2 * STUB : 0);
    const spots = d3.tree().nodeSize([1, ROW]).separation((a, b) => (space(a) + space(b)) / 2)(d3.hierarchy(down(family.id, family.year, null))).descendants();
    const rows = family.year - Math.min(...family.members.map(year)) + 1;

    // Dashed lines inside the family go around students, through the nearest open spot in each row.
    const taken = Array.from({ length: rows }, (_, r) => spots.filter(n => n.depth === r).map(n => n.data.via ? [n.x - 14, n.x + 14] : [n.x - COLUMN / 2, n.x + COLUMN / 2 + (stubs[n.data.id].length ? STUB : 0)]));
    const open = (r, want) => {
      const free = x => !taken[r].some(([a, b]) => x > a && x < b);
      const x = [want, ...taken[r].flatMap(([a, b]) => [a - 8, b + 8])].filter(free).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      taken[r].push([x - 12, x + 12]);
      return x;
    };
    const spot = new Map(spots.filter(n => !n.data.via).map(n => [n.data.id, n]));
    const routes = family.seconds.filter(x => spot.has(x.b)).map(x => {
      const b = spot.get(x.b), l = spot.get(x.l), stops = [];
      for (let r = b.depth + 1; r < l.depth; r++) stops.push({ r, x: open(r, b.x + (l.x - b.x) * (r - b.depth) / (l.depth - b.depth)) });
      return { ...x, from: b, to: l, stops };
    });

    const left = Math.min(...taken.flat().map(t => t[0])), right = Math.max(...taken.flat().map(t => t[1]));
    const X = x => x - left + LABELS + EDGE, Y = r => r * ROW + CIRCLE + EDGE;
    const lineTo = (x0, r0, x1, r1) => curve(X(x0), Y(r0) + LINE_TOP, X(x1), Y(r1) - LINE_END);
    const through = (x, r) => `L${X(x)} ${Y(r) + LINE_TOP}`;
    const lines = family.links.map(x => {
      const path = []; for (let n = spot.get(x.l); n; n = n.data.id === x.b ? null : n.parent) path.unshift(n);
      return { ...x, d: path.slice(1).map((n, i) => lineTo(path[i].x, path[i].depth, n.x, n.depth) + (n.data.via ? through(n.x, n.depth) : '')).join('') };
    });
    const dashed = routes.map(({ l, b, from, to, stops }) => {
      // Each end leans toward the side the line comes from, so it doesn't cross the solid line there.
      const side = (n, next) => n.x + (next.x < n.x ? -14 : 14);
      const S = [{ x: side(from, stops[0] || to), r: from.depth }, ...stops, { x: side(to, stops.at(-1) || from), r: to.depth }];
      return { l, b, d: S.slice(1).map((s, i) => lineTo(S[i].x, S[i].r, s.x, s.r) + (i < S.length - 2 ? through(s.x, s.r) : '')).join('') };
    });
    const nodes = family.members.map(id => {
      const x = X(spot.get(id).x), y = Y(spot.get(id).depth), n = stubs[id].length;
      return { id, x, y, stubs: stubs[id].map((s, i) => ({ ...s, x: x + CIRCLE + 28, y: y + (i - (n - 1) / 2) * STUB_ROW, w: Math.min(STUB + COLUMN / 2 - CIRCLE - 28, 16 + s.text.length * 7.4) })) };
    });
    // The same tree as simple lines from circle to circle, for the overview.
    const outline = spots.filter(n => n.parent).map(n => curve(X(n.parent.x), Y(n.parent.depth), X(n.x), Y(n.depth))).join('');
    const middle = (Math.min(...nodes.map(n => n.x)) + Math.max(...nodes.map(n => n.x))) / 2;
    return {
      nodes, middle, lines, dashed, outline,
      classes: Array.from({ length: rows }, (_, r) => ({ year: family.year - r, x: EDGE, y: Y(r) })),
      width: right - left + LABELS + 2 * EDGE, height: Y(rows - 1) + NAME_BOTTOM + EDGE
    };
  }

  // Every family gets the same size section in a grid, so sections can't overlap however many there are.
  // The students are centered in it. The class labels sit in the space on the left.
  function cellSize(trees) {
    const pad = 26, w = Math.max(...trees.map(t => 2 * Math.max(t.middle, t.width - t.middle)), 520) + 2 * pad, head = Math.round(w * .34);
    return { pad, head, w, h: head + Math.max(...trees.map(t => t.height)) + pad };
  }
  function overview(model, cols) {
    const trees = model.families.map(f => layout(f, model)), cell = cellSize(trees), gap = Math.round(cell.w * .06);
    const tiles = model.families.map((family, i) => {
      const x = (i % cols) * (cell.w + gap), y = Math.floor(i / cols) * (cell.h + gap), tree = trees[i];
      return { family, tree, x, y, w: cell.w, h: cell.h, midX: x + cell.w / 2, treeX: x + cell.w / 2 - tree.middle, treeY: y + cell.head };
    });
    const count = Math.min(cols, tiles.length), rows = Math.ceil(tiles.length / cols);
    return { tiles, cell, cols, width: count * (cell.w + gap) - gap, height: rows * (cell.h + gap) - gap };
  }
  // As many columns as fill the screen best. On a small screen families stay readable and the map scrolls instead.
  function columns(n, w, h, cell) {
    const most = Math.max(1, Math.min(n, Math.floor(w / SIZE.MIN_TILE)));
    const zoom = c => Math.min(w / (c * cell.w), h / (Math.ceil(n / c) * cell.h));
    return Array.from({ length: most }, (_, i) => i + 1).reduce((best, c) => zoom(c) > zoom(best) + 1e-9 ? c : best, 1);
  }
  const cellFor = model => cellSize(model.families.map(f => layout(f, model)));

  const api = { SIZE, build, layout, overview, columns, cellFor, tag };
  if (typeof module !== 'undefined') module.exports = api; else root.Families = api;
})(this);
