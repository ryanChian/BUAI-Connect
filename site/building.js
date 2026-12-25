// The home page building: a hand-colored elevation of a brick arcade with a clock tower.
// Colors come from photos of Doheny Library, made slightly cleaner. Light comes from the upper left.
const Building = (() => {
  const INK = { brick: '#5e2a1f', stone: '#9c8a69', roof: '#6b2015', glass: '#0d262c', slate: '#3f5257', bronze: '#0c0907' };
  const BRICK = ['#925441', '#9b5e4b', '#884c3b', '#a56a56', '#7e4536', '#af7b67', '#713e32', '#975543'], MORTAR = '#b3917d';
  const STONE = ['#eee6d4', '#e9dfca', '#f2ebdc', '#e3d8c1', '#ebe2d0'], ROOF = ['#b24a36', '#a83e2d', '#bb5540', '#9e3526', '#c2624a', '#a5432f'];
  const SLATE = ['#657e77', '#8495a0', '#728a84', '#7a8b99'], GOLD = '#dbab2c';
  const G = 745, SPRING = 595, BAY = 230, TX = 1730, TW = 180, W = 2640, H = 760;
  const CLOCK = { x: TX + TW / 2, y: 424, r: 28 };

  // Seeded, so the drawing is the same on every visit.
  const random = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const n = v => Math.round(v * 10) / 10;
  const box = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
  const line = (a, b, c, d) => `M${n(a)} ${n(b)}L${n(c)} ${n(d)}`;
  const arch = (cx, s, r, base) => `M${n(cx - r)} ${base}V${s}A${r} ${r} 0 0 1 ${n(cx + r)} ${s}V${base}z`;
  const semi = (cx, s, r) => `M${n(cx - r)} ${s}A${r} ${r} 0 0 1 ${n(cx + r)} ${s}`;
  const ring = (cx, cy, r) => `M${n(cx - r)} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
  const diamond = (cx, cy, r) => `M${n(cx)} ${n(cy - r)}L${n(cx + r)} ${n(cy)}L${n(cx)} ${n(cy + r)}L${n(cx - r)} ${n(cy)}z`;
  const fill = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
  const ink = (d, color, w = .6, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
  const drawn = (d, color, edge, w = .7) => `<path d="${d}" fill="${color}" stroke="${edge}" stroke-width="${w}"/>`;
  const clip = (id, d) => `<clipPath id="${id}"><path clip-rule="evenodd" d="${d}"/></clipPath>`;
  const clipped = (id, inner) => `<g clip-path="url(#${id})">${inner}</g>`;
  // Collects many small shapes by color, so thousands of bricks become a few paths.
  const paint = colors => { const d = colors.map(() => ''); return { add: (i, s) => { d[i] += s; }, out: (extra = '') => d.map((s, i) => s && fill(s, colors[i], extra)).join('') }; };
  const pick = (r, weights) => { let v = r() * weights.reduce((a, b) => a + b); return weights.findIndex(w => (v -= w) < 0); };

  function bricks(x0, y0, x1, y1, seed, skip = () => false, h = 5.6, len = 19) {
    const r = random(seed), p = paint(BRICK); let row = 0;
    for (let y = y0; y < y1 - .5; y += h, row++) for (let x = x0 - (row % 2 ? len / 2 : 0); x < x1; x += len) {
      const a = Math.max(x, x0), b = Math.min(x + len, x1), tone = pick(r, [30, 20, 18, 12, 9, 5, 4, 10]);
      if (b - a > 1.5 && !skip(a, y, b, y + h)) p.add(tone, box(a + .3, y + .35, b - a - .6, Math.min(h, y1 - y) - .7));
    }
    return fill(box(x0, y0, x1 - x0, y1 - y0), MORTAR) + p.out();
  }
  // Limestone laid in separate blocks, each a slightly different cream.
  function stones(x, y, w, h, block, seed, edge = .55) {
    const r = random(seed), p = paint(STONE), count = Math.max(1, Math.round(w / block)), step = w / count; let joints = '';
    for (let i = 0; i < count; i++) { p.add(pick(r, [4, 3, 3, 2, 3]), box(x + i * step, y, step, h)); if (i) joints += line(x + i * step, y, x + i * step, y + h); }
    return p.out() + ink(box(x, y, w, h) + joints, INK.stone, edge);
  }
  // A ledge that sticks out: lit on top, shaded underneath, with a soft shadow on the wall below.
  const ledge = (x, y, w, h, seed, drop = 11) => fill(box(x + 3, y + h, w - 6, drop), 'url(#drop)') + stones(x, y, w, h, 34, seed) + fill(box(x, y, w, h * .28), '#fffaf0', 'opacity=".75"') + fill(box(x, y + h * .72, w, h * .28), '#8f7b5b', 'opacity=".38"');
  // The ring of wedge-shaped stones around an arch.
  function voussoirs(cx, s, a, b, count, seed, colors = STONE, accent = 0) {
    const r = random(seed), p = paint(colors), at = (rad, t) => `${n(cx - Math.cos(t) * rad)} ${n(s - Math.sin(t) * rad)}`; let joints = '';
    for (let i = 0; i < count; i++) {
      const t0 = Math.PI * i / count, t1 = Math.PI * (i + 1) / count;
      p.add(accent && i % accent === (accent >> 1) ? colors.length - 1 : Math.floor(r() * (accent ? colors.length - 1 : colors.length)), `M${at(a, t0)}L${at(b, t0)}A${b} ${b} 0 0 1 ${at(b, t1)}L${at(a, t1)}A${a} ${a} 0 0 0 ${at(a, t0)}z`);
      joints += `M${at(a, t0)}L${at(b, t0)}`;
    }
    return p.out() + ink(joints + semi(cx, s, a) + semi(cx, s, b), INK.stone, .55);
  }
  // Patterned brick, like the panels between Doheny's windows.
  function panel(x, y, w, h, kind, seed) {
    const r = random(seed), p = paint(BRICK), tone = () => pick(r, [20, 22, 10, 22, 6, 14, 3, 12]); let inner;
    if (kind === 'basket') {
      const c = w / Math.max(2, Math.round(w / 10)), rows = Math.round(h / c), ch = h / rows;
      for (let j = 0; j < rows; j++) for (let i = 0; i < Math.round(w / c); i++) for (let k = 0; k < 3; k++)
        p.add((i + j) % 2 ? [3, 1, 5][Math.floor(r() * 3)] : [2, 4, 0, 7][Math.floor(r() * 4)], (i + j) % 2 ? box(i * c + .3, j * ch + k * ch / 3 + .3, c - .6, ch / 3 - .6) : box(i * c + k * c / 3 + .3, j * ch + .3, c / 3 - .6, ch - .6));
      inner = p.out();
    } else {
      const lean = kind === 'left' ? -1 : 1, t = 4.4;
      for (let i = -Math.ceil(h / t); i < (w + h) / t; i++) for (let k = 0; k < Math.ceil(h / 9); k++) {
        const y0 = k * 9 + (i % 2 ? 4 : 0) - 4, x0 = i * t + (lean > 0 ? -y0 : y0 - h), dx = 8.4 * -lean;
        p.add(tone(), `M${n(x0)} ${n(y0)}h${t - .8}l${dx} 8.4h${-(t - .8)}z`);
      }
      inner = p.out();
    }
    return `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}">${fill(box(0, 0, w, h), MORTAR) + inner}</svg>` + fill(box(x, y, w, 2.4) + box(x, y, 2, h), '#2b1a10', 'opacity=".38"') + ink(box(x, y, w, h), INK.brick, .6);
  }
  const framed = (x, y, w, h, kind, seed, m = 3.5) => drawn(box(x - m, y - m, w + 2 * m, h + 2 * m), STONE[0], INK.stone, .6) + ink(line(x - m, y - m, x, y) + line(x + w + m, y - m, x + w, y) + line(x - m, y + h + m, x, y + h) + line(x + w + m, y + h + m, x + w, y + h), INK.stone, .4) + panel(x, y, w, h, kind, seed);
  // Slate tiles have a pale stone edge and a faint vein.
  const tile = (cx, cy, r, tone) => drawn(diamond(cx, cy, r + 4), STONE[2], INK.stone, .6) + drawn(diamond(cx, cy, r), SLATE[tone], INK.slate, .6) + fill(`M${n(cx)} ${n(cy - r)}L${n(cx - r)} ${n(cy)}L${n(cx)} ${n(cy)}z`, '#fff', 'opacity=".16"') + ink(`M${n(cx - r * .5)} ${n(cy + r * .2)}Q${n(cx)} ${n(cy - r * .3)} ${n(cx + r * .55)} ${n(cy - r * .1)}`, '#fff', .5, 'opacity=".4"');
  const square = (x, y, w, h, tone) => drawn(box(x, y, w, h), SLATE[tone], INK.slate, .6) + ink(`M${x + 1} ${n(y + h * .7)}Q${n(x + w * .4)} ${n(y + h * .2)} ${n(x + w - 1)} ${n(y + h * .45)}M${n(x + w * .3)} ${y + h - 1}L${n(x + w * .7)} ${y + 1}`, '#fff', .5, 'opacity=".32"') + fill(box(x, y, w, 1.8), '#1f2f33', 'opacity=".35"');

  // Light hits a column on its left side; the shadow falls to its right.
  function column(x, top, base, w) {
    const shaft = box(x - w / 2, top + 16, w, base - top - 34), cap = `M${n(x - w / 2 - 3)} ${top + 6.5}Q${n(x - w / 2 + .5)} ${top + 13} ${n(x - w / 2 - .5)} ${top + 16}H${n(x + w / 2 + .5)}Q${n(x + w / 2 - .5)} ${top + 13} ${n(x + w / 2 + 3)} ${top + 6.5}z`;
    return fill(box(x + w / 2 - 1, top + 6, 11, base - top - 7), 'url(#side)') +
      drawn(shaft, 'url(#shaft)', INK.stone, .6) + ink([.2, .36, .52, .68, .84].map(f => line(x - w / 2 + w * f, top + 17, x - w / 2 + w * f, base - 19)).join(''), INK.stone, .4, 'opacity=".75"') +
      drawn(cap, 'url(#shaft)', INK.stone, .6) + ink(`M${n(x)} ${top + 7}V${top + 16}M${n(x)} ${top + 15}Q${n(x - 5)} ${top + 12} ${n(x - 5)} ${top + 8}M${n(x)} ${top + 15}Q${n(x + 5)} ${top + 12} ${n(x + 5)} ${top + 8}M${n(x - 3)} ${top + 15}Q${n(x - 6)} ${top + 12} ${n(x - 7)} ${top + 9}M${n(x + 3)} ${top + 15}Q${n(x + 6)} ${top + 12} ${n(x + 7)} ${top + 9}`, INK.stone, .55) +
      drawn(box(x - w / 2 - 4, top, w + 8, 4) + box(x - w / 2 - 2, top + 4, w + 4, 2.5) + box(x - w / 2 - 1, top + 15, w + 2, 1.8), 'url(#shaft)', INK.stone, .55) +
      drawn(box(x - w / 2 - 2, base - 18, w + 4, 4) + box(x - w / 2 - 4, base - 14, w + 8, 5) + box(x - w / 2 - 6, base - 9, w + 12, 9), 'url(#shaft)', INK.stone, .6);
  }
  const keystone = (cx, s) => fill(`M${cx + 6} ${s - 73}l2 -36l7 3l-4 33z`, '#2b1a10', 'opacity=".3"') + drawn(`M${cx - 6} ${s - 73}L${cx - 8} ${s - 110}h16L${cx + 6} ${s - 73}z`, 'url(#shaft)', INK.stone, .8) + drawn(`M${cx - 3.6} ${s - 77}L${cx - 4.8} ${s - 106}h9.6L${cx + 3.6} ${s - 77}z`.replace(/M.*/, `M${cx - 2.6} ${s - 81}L${cx - 3.7} ${s - 101}h7.4L${cx + 2.6} ${s - 81}z`), 'url(#gold)', '#8f6a12', .6);

  // One arched doorway, drawn around x = 0 and reused for every bay.
  function bay(id, seed) {
    const s = SPRING, g = G, light = x => arch(x, s + 14, 20, g - 66), eye = ring(0, s - 24, 13), panes = light(-24) + light(24) + eye;
    let lead = ''; for (let k = -30; k < 30; k++) lead += line(k * 9 - 90, g - 62, k * 9 + 90, s - 90) + line(k * 9 + 90, g - 62, k * 9 - 90, s - 90);
    let courses = ''; for (let y = s; y < g; y += 19) courses += line(-70, y, -51, y) + line(51, y, 70, y);
    const frame = arch(0, s, 51, g), hole = arch(0, s, 70, g), glassArea = panes;
    const leaf = x => drawn(box(x, g - 62, 47, 62), 'url(#bronze)', INK.bronze, .8) + [[g - 55, 20], [g - 30, 24]].map(([y, h]) => drawn(box(x + 6, y, 35, h), '#17120e', INK.bronze, .7) + ink(`M${x + 6} ${y + h}V${y}h35`, '#6d5946', .7) + drawn(box(x + 9.5, y + 3.5, 28, h - 7), 'url(#bronze)', INK.bronze, .5) + ink(`M${x + 9.5} ${y + h - 3.5}v${7 - h}h28`, '#7a6550', .5)).join('');
    return `<g id="${id}">` + clip(id + 'h', hole) + clip(id + 'f', frame) + clip(id + 'g', glassArea) +
      // stone lining of the opening: dark on the left, lit on the right
      fill(hole, 'url(#reveal)') + clipped(id + 'h', ink(courses + [54, 58, 62, 66].map(r => semi(0, s, r) + line(-r, s, -r, g) + line(r, s, r, g)).join(''), '#7d6c4e', .45, 'opacity=".7"') + ink(Array.from({ length: 16 }, (_, i) => { const t = Math.PI * (i + .5) / 16; return line(-Math.cos(t) * 51, s - Math.sin(t) * 51, -Math.cos(t) * 70, s - Math.sin(t) * 70); }).join(''), '#7d6c4e', .45, 'opacity=".7"')) +
      drawn(frame, STONE[1], INK.stone, .8) + ink(arch(0, s, 47, g), INK.stone, .5) + ink(arch(-24, s + 14, 23, g - 66) + arch(24, s + 14, 23, g - 66) + ring(0, s - 24, 16), INK.stone, .7) +
      tile(-33, s - 17, 3.2, 0) + tile(33, s - 17, 3.2, 1) +
      fill(panes, 'url(#glass)') + clipped(id + 'g', fill(`M-52 ${g - 62}L6 ${s - 50}h15L-30 ${g - 62}zM8 ${g - 62}L52 ${s - 14}v24L24 ${g - 62}z`, '#cfe6e6', 'opacity=".17"') + ink(lead, '#a9b8ab', .45, 'opacity=".55"') + `<g filter="url(#soft)">${ink(panes, '#02090b', 7, 'opacity=".6" transform="translate(1.5 2)"')}</g>`) +
      ink(panes, '#4b3b2b', 1.3) + ink(line(-24, s - 6, -24, g - 66) + line(24, s - 6, 24, g - 66), '#4b3b2b', .9) + drawn(ring(0, s - 24, 3), SLATE[1], INK.slate, .5) +
      drawn(box(-47, g - 66, 94, 4), STONE[0], INK.stone, .6) + leaf(-47) + leaf(0) + ink(line(0, g - 62, 0, g), '#000', 1) + fill(ring(-3.4, g - 31, 1.2) + ring(3.4, g - 31, 1.2), '#a98a4a') +
      fill(box(-47, g - 62, 94, 6), '#000', 'opacity=".4"') +
      // soft shadow cast into the opening from the upper left
      clipped(id + 'h', `<g filter="url(#deep)">${fill(`M-160 ${s - 170}H160V${g + 30}H-160z${arch(17, s + 17, 70, g + 60)}`, '#2b1a10', 'fill-rule="evenodd" opacity=".62"')}</g>`) +
      // the two rings of arch stones
      fill(`${arch(0, s, 107, s)}${arch(0, s, 70, s)}`, STONE[3], 'fill-rule="evenodd"') + voussoirs(0, s, 73, 88, 19, seed) + ink(semi(0, s, 89.5), '#8d7a59', 3) + voussoirs(0, s, 91, 104, 45, seed + 5, [...STONE, '#a3aea6'], 5) + ink(semi(0, s, 89.5), '#fbf5e6', 1.7, 'stroke-dasharray="0 3.1" stroke-linecap="round" transform="translate(0 .1)"') + ink(semi(0, s, 70) + semi(0, s, 107), INK.stone, .9) + ink(semi(0, s, 72), '#8d7a59', 2, 'opacity=".4"') +
      `<path d="${semi(0, s, 105.5)}" fill="none" stroke="url(#archlight)" stroke-width="3"/>` + keystone(0, s) + column(-82, s, g, 13) + column(82, s, g, 13) + `</g>`;
  }
  function lamp(x, y) {
    return fill(box(x + 4, y + 2, 9, 30), 'url(#side)') + drawn(`M${x - 1.4} ${y - 9}h2.8v8h-2.8zM${x - 6} ${y}L${x} ${y - 6}L${x + 6} ${y}zM${x - 5.5} ${y}h11l-1.6 17h-7.8zM${x - 3} ${y + 17}h6l-3 7z`, '#1b1612', INK.bronze, .7) +
      fill(`M${x - 3.9} ${y + 2}h3.3v13h-2.2zM${x + .6} ${y + 2}h3.3l-1.1 13h-2.2z`, '#e9c778') + fill(`M${x - 3.9} ${y + 2}h1.2l.8 13h-1z`, '#fff4cf') + ink(line(x - 6, y, x, y - 6), '#7d6a55', .7);
  }
  // A band of small round arches under the roof, in stone with brick showing through.
  function corbels(x0, x1, y, w = 18) {
    let hole = ''; for (let x = x0; x < x1 - 1; x += w) hole += `M${n(x + 3)} ${y + 13}v-4a${w / 2 - 3} ${w / 2 - 3} 0 0 1 ${n(w - 6)} 0v4z`;
    return stones(x0, y, x1 - x0, 13, w, 71) + drawn(hole, '#7a3a2c', INK.stone, .6) + `<g transform="translate(0 0)">${fill(hole, 'url(#hollow)')}</g>`;
  }
  function roofTiles(x0, x1, ridge, eave, seed) {
    const r = random(seed), p = paint(ROOF); let laps = '', ribs = '', shine = '', edge = '';
    for (let y = ridge; y < eave; y += 7) for (let x = x0; x < x1; x += 9) { p.add(pick(r, [20, 20, 12, 10, 5, 14]), box(x, y, 9.2, Math.min(7, eave - y))); laps += `M${n(x)} ${n(y)}a4.5 3 0 0 0 9 0`; }
    for (let x = x0; x < x1; x += 9) { ribs += box(x + 6.2, ridge, 2.8, eave - ridge); shine += box(x + 1.6, ridge, 1.6, eave - ridge); edge += `M${n(x)} ${eave}a4.5 4.5 0 0 0 9 0z`; }
    return p.out() + fill(ribs, '#4e140c', 'opacity=".34"') + fill(shine, '#ffd9c2', 'opacity=".22"') + ink(laps, INK.roof, .6, 'opacity=".7"') + drawn(edge, '#a03c2a', INK.roof, .6) + fill(box(x0, ridge, x1 - x0, eave - ridge), 'url(#roofwash)');
  }

  function wing(x0, count, side) {
    const x1 = x0 + count * BAY, top = SPRING - 128, eave = top - 22, ridge = eave - 44, id = 'wall' + side, w = x1 - x0;
    const centers = Array.from({ length: count }, (_, i) => x0 + BAY * (i + .5)), piers = Array.from({ length: count + 1 }, (_, i) => x0 + BAY * i).filter(x => x > x0 && x < x1);
    const inside = (a, y0, b, y1) => centers.some(c => (y0 > SPRING ? a > c - 68 && b < c + 68 : Math.max(Math.abs(a - c), Math.abs(b - c)) ** 2 + (SPRING - y0) ** 2 < 104 ** 2));
    return bricks(x0, top, x1, G, side === 'L' ? 11 : 23, inside) + fill(box(x0, top, w, G - top), 'url(#wallwash)') +
      stones(x0, SPRING - 4, w, 7, 46, 31) + fill(box(x0, SPRING + 3, w, 7), 'url(#drop)') + stones(x0, G - 18, w, 18, 46, 37) + fill(box(x0, G - 18, w, 2.4), '#fffaf0', 'opacity=".7"') +
      piers.map((x, i) => fill(diamond(x + 2, SPRING - 72, 19), '#2b1a10', 'opacity=".25"') + tile(x, SPRING - 74, 14, i % 2) + tile(x, SPRING - 74, 4, 1 - i % 2 + 2) + drawn(box(x - 7.5, SPRING - 120, 15, 15), STONE[2], INK.stone, .6) + square(x - 5, SPRING - 117.5, 10, 10, 2 + i % 2) + lamp(x, SPRING + 23) + framed(x - 12, SPRING + 64, 24, 54, 'basket', 50 + i)).join('') +
      centers.map((c, i) => `<use href="#bay${i % 3}" x="${c}"/>`).join('') +
      fill(box(x0, top - 2, w, 44), 'url(#eave)') + corbels(x0, x1, eave + 7) + stones(x0, top - 2, w, 5, 46, 41) + fill(box(x0, eave + 7, w, 9), 'url(#drop)') + stones(x0, eave + 1, w, 6, 60, 43) +
      roofTiles(x0, x1, ridge + 4, eave - 3, side === 'L' ? 3 : 5) + drawn(box(x0, ridge, w, 5), '#b44d38', INK.roof, .7) + fill(box(x0, ridge + .4, w, 1.4), '#ffd9c2', 'opacity=".5"') + ink(Array.from({ length: Math.floor(w / 18) }, (_, i) => line(x0 + i * 18, ridge, x0 + i * 18, ridge + 5)).join(''), INK.roof, .5);
  }

  function tower() {
    const x = TX, w = TW, g = G, c = x + w / 2, y0 = 196, roof = `M${c} 74L${x - 8} ${y0 - 10}h${w + 16}z`, half = y => (w / 2 + 8) * (y - 74) / (y0 - 84);
    const r = random(9), tiles = paint(ROOF); let laps = '', ribs = '';
    for (let i = 0; i < 16; i++) { const a = 74 + i * 7, b = a + 7.2, k = 20; for (let j = 0; j < k; j++) { const f = (j / k - .5) * 2, f2 = ((j + 1) / k - .5) * 2; tiles.add(pick(r, [20, 20, 12, 10, 5, 14]), `M${n(c + half(a) * f)} ${a}L${n(c + half(a) * f2)} ${a}L${n(c + half(b) * f2)} ${b}L${n(c + half(b) * f)} ${b}z`); const q = half(b) / k; if (q > 1) laps += `M${n(c + half(b) * f)} ${b}a${n(q)} 2.4 0 0 0 ${n(2 * q)} 0`; } }
    for (let j = 1; j < 20; j++) ribs += line(c, 74, c + (w / 2 + 8) * (j / 10 - 1), y0 - 10);
    const wall = bricks(x + 14, y0 + 24, x + w - 14, g, 77) + Array.from({ length: Math.ceil((g - y0 - 24) / 14) }, (_, i) => { const y = y0 + 24 + i * 14, long = i % 2 ? 20 : 14, h = Math.min(14, g - y); return stones(x, y, long, h, 40, 100 + i) + stones(x + w - long, y, long, h, 40, 200 + i); }).join('');
    const window = o => {
      const a = c + o, open = arch(a, 262, 13, 350), id = 'b' + (o + 50); let slats = ''; for (let y = 256; y < 350; y += 6) slats += box(a - 13, y, 26, 3.4);
      return clip(id, open) + drawn(arch(a, 262, 17, 350), STONE[1], INK.stone, .7) + fill(open, '#10292e') + clipped(id, fill(slats, '#3f6468') + fill(box(a - 13, 246, 26, 106), 'url(#sheen)') + `<g filter="url(#soft)">${fill(`${box(a - 40, 230, 80, 140)}${arch(a + 5, 268, 13, 380)}`, '#020a0c', 'fill-rule="evenodd" opacity=".75"')}</g>`) + ink(open, INK.glass, .9) + voussoirs(a, 262, 17, 23, 9, 60 + o) + stones(a - 20, 349, 40, 5, 20, 90 + o) + fill(box(a - 19, 354, 40, 7), 'url(#drop)');
    };
    const slim = arch(c, 556, 11, 646);
    return fill(box(x + w, SPRING - 194, 74, g - SPRING + 194), 'url(#cast)') + wall +
      // belfry, frieze, clock and lower shaft
      [-23, 23].map(o => drawn(box(c + o - 3.6, 272, 7.2, 71), 'url(#shaft)', INK.stone, .6) + drawn(`M${c + o - 5.5} 265h11l-1.6 7h-7.8z` + box(c + o - 5.5, 343, 11, 6), 'url(#shaft)', INK.stone, .6)).join('') + [-46, 0, 46].map(window).join('') + [-69, 69].map((o, i) => tile(c + o * .0 + (i ? 23 : -23), 243, 5, i)).join('') +
      [-58, 58].map((o, i) => tile(c + o, 393, 7, i) + tile(c + o, 455, 7, 1 - i)).join('') +
      Array.from({ length: 5 }, (_, i) => { const px = x + 20 + i * 28.6; return i % 2 ? drawn(box(px - 2, 498, 29, 24), STONE[2], INK.stone, .5) + square(px + 3, 502, 19, 16, i === 1 ? 1 : 0) : drawn(box(px - 2, 498, 29, 24), STONE[0], INK.stone, .5) + panel(px + 1, 501, 23, 18, i % 4 ? 'right' : 'left', 300 + i); }).join('') +
      framed(x + 24, 562, 32, 78, 'basket', 310) + framed(x + w - 56, 562, 32, 78, 'basket', 311) +
      clip('slim', slim) + drawn(arch(c, 556, 14, 646), STONE[1], INK.stone, .7) + fill(slim, 'url(#glass)') + clipped('slim', fill(`M${c - 14} 646L${c + 10} 540h7L${c - 3} 646z`, '#cfe6e6', 'opacity=".2"') + ink(Array.from({ length: 22 }, (_, i) => line(c - 11, 556 + i * 9, c + 11, 545 + i * 9) + line(c + 11, 556 + i * 9, c - 11, 545 + i * 9)).join(''), '#a9b8ab', .45, 'opacity=".55"') + `<g filter="url(#soft)">${fill(`${box(c - 40, 520, 80, 160)}${arch(c + 4, 561, 11, 690)}`, '#020a0c', 'fill-rule="evenodd" opacity=".7"')}</g>`) + ink(slim, '#4b3b2b', 1) + voussoirs(c, 556, 14, 21, 9, 320) + stones(c - 20, 646, 40, 5, 20, 321) + fill(box(c - 19, 651, 40, 8), 'url(#drop)') +
      framed(x + 24, 700, w - 48, 22, 'right', 312) + stones(x - 4, g - 14, w + 8, 14, 38, 330) +
      [[364, 1], [484, 2], [676, 3]].map(([y, k]) => ledge(x - 3, y, w + 6, 12, 340 + k)).join('') +
      // clock surround and face; the hands are drawn separately so they can move
      fill(ring(c + 3, 428, 39), '#2b1a10', 'opacity=".32" filter="url(#soft)"') + drawn(ring(c, 424, 38), STONE[0], INK.stone, .8) + ink(Array.from({ length: 28 }, (_, i) => { const t = Math.PI * i / 14; return line(c + Math.cos(t) * 30, 424 + Math.sin(t) * 30, c + Math.cos(t) * 38, 424 + Math.sin(t) * 38); }).join(''), INK.stone, .55) + drawn(ring(c, 424, 30), '#2b211a', INK.bronze, .7) + drawn(ring(c, 424, 28), '#faf5e8', '#6b5a3e', .5) + `<path d="${ring(c, 424, 27)}" fill="none" stroke="url(#inset)" stroke-width="2.4"/>` +
      ink(Array.from({ length: 60 }, (_, i) => { const t = Math.PI * i / 30; return line(c + Math.cos(t) * 25, 424 + Math.sin(t) * 25, c + Math.cos(t) * 27, 424 + Math.sin(t) * 27); }).join(''), '#3a2d20', .4) + ink(Array.from({ length: 12 }, (_, i) => { const t = Math.PI * i / 6; return line(c + Math.cos(t) * 21, 424 + Math.sin(t) * 21, c + Math.cos(t) * 27, 424 + Math.sin(t) * 27); }).join(''), '#241a12', 1.3) +
      // cornice, roof and finial
      fill(box(x, y0 + 21, w, 32), 'url(#eave)') + stones(x, y0 + 3, w, 6, 40, 350) + corbels(x, x + w, y0 + 8, w / 10) + stones(x - 1, y0 + 20, w + 2, 4, 36, 351) + fill(box(x, y0 + 5, w, 9), 'url(#drop)') + stones(x - 4, y0 - 4, w + 8, 9, 40, 352) + stones(x - 8, y0 - 10, w + 16, 6, 40, 353) +
      fill([[364], [484], [676]].reduce((d, [y]) => d + box(x - 3, y, 3, 12) + box(x + w, y, 3, 12), box(x, y0 - 10, w, g - y0 + 10) + box(x - 8, y0 - 10, 8, 6) + box(x + w, y0 - 10, 8, 6) + box(x + w, y0 - 4, 4, 9)), 'url(#round)') +
      clip('cap', roof) + clipped('cap', tiles.out() + ink(ribs, INK.roof, .7, 'opacity=".6"') + ink(laps, INK.roof, .5, 'opacity=".6"') + fill(roof, 'url(#caplight)')) + ink(roof, INK.roof, .9) + drawn(box(x - 10, y0 - 12, w + 20, 4), '#a03c2a', INK.roof, .6) +
      ink(line(c, 30, c, 76), '#a77e17', 2) + ink(line(c - .5, 30, c - .5, 76), '#f7d970', .8) + drawn(ring(c, 58, 4) + ring(c, 50, 2) + box(c - 3, 72, 6, 4), 'url(#gold)', '#8f6a12', .6);
  }

  const grad = (id, dir, stops) => `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const DOWN = 'x2="0" y2="1"', ACROSS = 'x2="1" y2="0"';
  const defs = () => `<defs>` + grad('shaft', ACROSS, [[0, '#d9cdb4'], [.22, '#fbf6ea'], [.5, '#ece2cd'], [.8, '#bfae8e'], [1, '#a08d6b']]) + grad('gold', ACROSS, [[0, '#ffdf6b'], [.5, GOLD], [1, '#b98a16']]) +
    grad('reveal', ACROSS, [[0, '#b5a084'], [.14, '#c4b195'], [.5, '#bba88b'], [.86, '#e2d6be'], [1, '#f0e7d3']]) + grad('glass', 'x2=".6" y2="1"', [[0, '#5d868b'], [.4, '#2c5359'], [1, '#143038']]) + grad('sheen', ACROSS, [[0, '#0a2024', .1], [.55, '#8fb3b3', .22], [1, '#061417', .4]]) +
    grad('bronze', 'x2=".7" y2="1"', [[0, '#43372c'], [.4, '#2a221b'], [1, '#17120e']]) + grad('drop', DOWN, [[0, '#2b1a10', .42], [1, '#2b1a10', 0]]) + grad('eave', DOWN, [[0, '#2b1a10', .74], [.4, '#2b1a10', .34], [1, '#2b1a10', 0]]) + grad('hollow', DOWN, [[0, '#2b1a10', .75], [1, '#2b1a10', .2]]) +
    grad('side', ACROSS, [[0, '#2b1a10', .42], [1, '#2b1a10', 0]]) + grad('cast', ACROSS, [[0, '#2b1a10', .5], [.5, '#2b1a10', .24], [1, '#2b1a10', 0]]) + grad('round', ACROSS, [[0, '#fff1d8', .16], [.3, '#fff1d8', 0], [.58, '#2b1a10', 0], [.85, '#2b1a10', .24], [1, '#2b1a10', .46]]) +
    grad('caplight', ACROSS, [[0, '#ffd9b8', .32], [.42, '#ffd9b8', .04], [.55, '#2b1a10', .08], [1, '#2b1a10', .5]]) + grad('roofwash', DOWN, [[0, '#ffd9b8', .16], [.5, '#ffd9b8', 0], [1, '#2b1a10', .3]]) + grad('wallwash', DOWN, [[0, '#2b1a10', .1], [.4, '#2b1a10', 0], [1, '#2b1a10', .14]]) +
    grad('archlight', 'x2="1" y2=".4"', [[0, '#fffaf0', .9], [.5, '#fffaf0', .3], [1, '#6b5a3e', .5]]) + grad('inset', 'x2="1" y2="1"', [[0, '#5a4a33', .6], [.6, '#5a4a33', .08], [1, '#fff', .5]]) +
    `<filter id="soft" color-interpolation-filters="sRGB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter><filter id="deep" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>` +
    // Watercolor paper: a fine grain, and color that settles slightly unevenly, like a wash.
    `<filter id="wash" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".014 .02" numOctaves="3" seed="8"/><feColorMatrix values=".34 0 0 0 .79  .34 0 0 0 .78  .34 0 0 0 .77  0 0 0 0 1" result="t"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="3"/><feColorMatrix values=".26 0 0 0 .86  .26 0 0 0 .86  .26 0 0 0 .86  0 0 0 0 1" result="p"/><feBlend in="SourceGraphic" in2="t" mode="multiply" result="a"/><feBlend in="a" in2="p" mode="multiply"/><feComposite in2="SourceAlpha" operator="in"/></filter>` +
    bay('bay0', 401) + bay('bay1', 431) + bay('bay2', 467) + `</defs>`;

  const svg = () => {
    const ground = stones(0, G, W, 5, 90, 61) + stones(0, G + 5, W, 5, 110, 62) + stones(0, G + 10, W, 5, 90, 63) + fill(box(0, G, W, 5), '#5b2a1c', 'opacity=".22"') + fill(box(0, G + 9, W, 1.4) + box(0, G + 14, W, 1.4), '#6b5a3e', 'opacity=".5"');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs()}<g filter="url(#wash)">${wing(TX - 8 * BAY, 8, 'L')}${wing(TX + TW, 4, 'R')}${fill(box(TX + TW, SPRING - 194, 74, G - SPRING + 194), 'url(#cast)')}${tower()}${ground}</g></svg>`;
  };
  return { svg, CLOCK, W, H, TOWER: TX + TW / 2 };
})();
