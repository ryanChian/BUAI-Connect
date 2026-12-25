// Line drawings for direction A: a brick arcade with a bell tower, and an arch whose stones count sign-ups.
const Arcade = (() => {
  const r1 = n => Math.round(n * 10) / 10;
  const line = (a, b, c, d) => `M${r1(a)} ${r1(b)}L${r1(c)} ${r1(d)}`;
  const box = (x, y, w, h) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
  const arch = (cx, s, r, base) => `M${r1(cx - r)} ${base}V${s}A${r} ${r} 0 0 1 ${r1(cx + r)} ${s}V${base}`;
  const semi = (cx, s, r) => `M${r1(cx - r)} ${s}A${r} ${r} 0 0 1 ${r1(cx + r)} ${s}`;
  const radials = (cx, s, a, b, n) => Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * i / n; return line(cx - Math.cos(t) * a, s - Math.sin(t) * a, cx - Math.cos(t) * b, s - Math.sin(t) * b);
  }).join('');
  const bricks = (x0, y0, x1, y1, h = 7, len = 21) => {
    let d = '', row = 0;
    for (let y = y0; y < y1 - .1; y += h, row++) {
      d += line(x0, y, x1, y);
      for (let x = x0 + (row % 2 ? len / 2 : len); x < x1; x += len) d += line(x, y, x, Math.min(y + h, y1));
    }
    return d;
  };
  const p = (cls, d, extra = '') => `<path class="${cls}" d="${d}" ${extra}/>`;
  const column = (x, top, base, w) => p('solid', box(x - w / 2, top, w, base - top)) +
    p('mid', box(x - w / 2, top + 16, w, base - top - 34) + box(x - w / 2 - 4, top, w + 8, 4) + box(x - w / 2 - 2, top + 4, w + 4, 2.5) + line(x - w / 2 - 1, top + 16, x + w / 2 + 1, top + 16) +
      `M${x - w / 2 - 3} ${top + 6.5}Q${x - w / 2 + 1} ${top + 14} ${x - w / 2 + 1} ${top + 16}M${x + w / 2 + 3} ${top + 6.5}Q${x + w / 2 - 1} ${top + 14} ${x + w / 2 - 1} ${top + 16}M${x} ${top + 7}V${top + 16}` +
      `M${x} ${top + 15}Q${x - 5} ${top + 12} ${x - 5} ${top + 8}M${x} ${top + 15}Q${x + 5} ${top + 12} ${x + 5} ${top + 8}` +
      box(x - w / 2 - 2, base - 18, w + 4, 4) + box(x - w / 2 - 4, base - 14, w + 8, 5) + box(x - w / 2 - 6, base - 9, w + 12, 9)) +
    p('fine', [.16, .3, .62, .74, .85, .93].map(f => line(x - w / 2 + w * f, top + 17, x - w / 2 + w * f, base - 19)).join(''));
  const corbels = (x0, x1, y, w = 18) => { let d = line(x0, y, x1, y) + line(x0, y - 3, x1, y - 3); for (let x = x0; x < x1 - 1; x += w) d += `M${r1(x + 2)} ${y + 13}v-4A${w / 2 - 2} ${w / 2 - 2} 0 0 1 ${r1(x + w - 2)} ${y + 9}v4${x + w < x1 - 1 ? 'h4' : ''}`; return d; };
  function bay(cx, s, g) {
    let hatch = ''; for (let y = s - 68; y < g; y += 3) hatch += line(cx - 70, y, cx + 70, y);
    const id = 'h' + Math.round(cx), inner = 51;
    let glass = ''; for (let k = -30; k < 30; k++) glass += line(cx + k * 9 - 90, g - 62, cx + k * 9 + 90, s - 90) + line(cx + k * 9 + 90, g - 62, cx + k * 9 - 90, s - 90);
    const light = sx => arch(sx, s + 14, 20, g - 66);
    return `<clipPath id="${id}"><path clip-rule="evenodd" d="${arch(cx, s, 70, g)}z${arch(cx, s, inner, g)}z"/></clipPath><clipPath id="${id}g"><path d="${light(cx - 24)}z${light(cx + 24)}zM${cx - 13} ${s - 24}a13 13 0 1 0 26 0a13 13 0 1 0-26 0"/></clipPath>` +
      `<g clip-path="url(#${id})">${p('hatch', hatch)}</g><g clip-path="url(#${id}g)">${p('fine', glass)}</g>` +
      p('mid', arch(cx, s, inner, g) + arch(cx, s, inner - 4, g) + light(cx - 24) + light(cx + 24) + arch(cx - 24, s + 14, 23, g - 66) + arch(cx + 24, s + 14, 23, g - 66) +
        `M${cx - 13} ${s - 24}a13 13 0 1 0 26 0a13 13 0 1 0-26 0M${cx - 16} ${s - 24}a16 16 0 1 0 32 0a16 16 0 1 0-32 0` + line(cx - 47, g - 66, cx + 47, g - 66) + line(cx - 47, g - 62, cx + 47, g - 62) + line(cx, g - 62, cx, g) +
        [-41, 6].map(o => box(cx + o, g - 55, 35, 20) + box(cx + o + 3, g - 52, 29, 14) + box(cx + o, g - 30, 35, 24) + box(cx + o + 3, g - 27, 29, 18)).join('')) +
      p('main', arch(cx, s, 70, g) + semi(cx, s, 88) + semi(cx, s, 104)) + p('mid', semi(cx, s, 73) + semi(cx, s, 91) + semi(cx, s, 107) + radials(cx, s, 73, 88, 19)) + p('fine', radials(cx, s, 91, 104, 47)) +
      p('gold', `M${cx - 6} ${s - 73}L${cx - 8} ${s - 108}h16L${cx + 6} ${s - 73}z`) +
      column(cx - 82, s, g, 13) + column(cx + 82, s, g, 13);
  }
  function wing(x0, n, B, s, g) {
    const x1 = x0 + n * B, top = s - 128, eave = top - 22, ridge = eave - 44, id = 'w' + x0;
    const cs = Array.from({ length: n }, (_, i) => x0 + B * (i + .5));
    let tiles = ''; for (let x = x0; x <= x1; x += 9) tiles += line(x, ridge + 5, x, eave - 6) + `M${x} ${eave - 6}a4.5 4.5 0 0 0 9 0`;
    let laps = ''; for (let y = ridge + 12; y < eave - 8; y += 7) laps += line(x0, y, x1, y);
    return `<clipPath id="${id}"><path clip-rule="evenodd" d="${box(x0, top, x1 - x0, g - top)}${cs.map(c => `M${c - 97} ${g}V${s}H${c - 107}A107 107 0 0 1 ${c + 107} ${s}H${c + 97}V${g}z`).join('')}"/></clipPath>` +
      p('fine', tiles) + p('hatch', laps) + p('main', line(x0, ridge, x1, ridge) + line(x0, eave, x1, eave)) + p('mid', line(x0, ridge + 4, x1, ridge + 4) + line(x0, eave + 3, x1, eave + 3) + corbels(x0, x1, eave + 7)) +
      `<g clip-path="url(#${id})">${p('fine', bricks(x0, top + 5, x1, g))}</g>` + p('mid', line(x0, top, x1, top) + line(x0, top + 4, x1, top + 4)) + cs.map(c => bay(c, s, g)).join('');
  }
  function tower(x, w, g) {
    const c = x + w / 2, y0 = 196; let tiles = '', lap = '';
    for (let i = -10; i <= 10; i++) tiles += line(c + i * .7, 82, c + i * (w / 2 + 8) * .0964, y0 - 14);
    for (let i = 1; i < 14; i++) { const y = 82 + i * 7.5, h = (w / 2 + 8) * (y - 74) / (y0 - 88); lap += line(c - h, y, c + h, y); }
    const belfry = [-46, 0, 46].map(o => { const a = c + o; let l = ''; for (let y = 262; y < 350; y += 5) l += line(a - 13, y, a + 13, y); return p('hatch', l) + p('mid', arch(a, 262, 13, 350) + arch(a, 262, 17, 350) + semi(a, 262, 23) + radials(a, 262, 17, 23, 9) + line(a - 20, 350, a + 20, 350)); }).join('');
    const cut = [-46, 0, 46].map(o => arch(c + o, 262, 23, 354) + 'z').join('') + `M${c - 38} 424a38 38 0 1 0 76 0a38 38 0 1 0-76 0` + arch(c, 556, 21, 646) + 'z';
    const dial = (a, b, n) => Array.from({ length: n }, (_, i) => { const t = 2 * Math.PI * i / n; return line(c + Math.cos(t) * a, 424 + Math.sin(t) * a, c + Math.cos(t) * b, 424 + Math.sin(t) * b); }).join('');
    const ring = r => `M${c - r} 424a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0`;
    const voussoirs = Array.from({ length: 28 }, (_, i) => { const t = Math.PI * i / 14; return line(c + Math.cos(t) * 30, 424 + Math.sin(t) * 30, c + Math.cos(t) * 38, 424 + Math.sin(t) * 38); }).join('');
    let slit = ''; for (let y = 558; y < 644; y += 4) slit += line(c - 11, y, c + 11, y);
    return p('solid', box(x, y0, w, g - y0) + `M${c} 74L${x - 8} ${y0 - 10}h${w + 16}z`) +
      `<clipPath id="tw"><path clip-rule="evenodd" d="${box(x + 14, y0 + 24, w - 28, g - y0 - 24)}${cut}"/></clipPath>` +
      p('fine', tiles) + p('hatch', lap) + p('main', `M${c} 74L${x - 8} ${y0 - 10}h${w + 16}z` + box(x, y0, w, g - y0)) + p('gold', line(c, 30, c, 74) + `M${c - 4} 58a4 4 0 1 0 8 0a4 4 0 1 0-8 0` + `M${c - 2} 50a2 2 0 1 0 4 0a2 2 0 1 0-4 0`) +
      p('mid', box(x - 8, y0 - 10, w + 16, 5) + box(x - 4, y0 - 5, w + 8, 5) + corbels(x, x + w, y0 + 8, w / 10) + line(x + 14, y0 + 24, x + 14, g) + line(x + w - 14, y0 + 24, x + w - 14, g)) +
      p('fine', bricks(x, y0 + 24, x + 14, g, 14, 14) + bricks(x + w - 14, y0 + 24, x + w, g, 14, 14)) + `<g clip-path="url(#tw)">${p('fine', bricks(x + 14, y0 + 24, x + w - 14, g))}</g>` +
      [364, 372, 484, 492, 676, 684].map(y => p('solid', box(x - 3, y, w + 6, 4)) + p('mid', box(x - 3, y, w + 6, 4))).join('') +
      belfry + p('main', ring(38) + ring(30)) + p('fine', dial(25, 28, 60)) + p('mid', ring(28) + ring(2) + dial(21, 28, 12) + voussoirs) + p('main', line(c, 424, c - 11, 414) + line(c, 424, c + 12, 408)) + p('hatch', slit) + p('mid', arch(c, 556, 11, 646) + arch(c, 556, 14, 646) + semi(c, 556, 21) + radials(c, 556, 14, 21, 9) + line(c - 20, 646, c + 20, 646) + line(c - 20, 650, c + 20, 650));
  }
  const elevation = () => {
    const G = 745, s = 595, B = 230, tx = 1730, tw = 180;
    return `<svg class="arcade" width="2640" height="760" viewBox="0 0 2640 760" role="img" aria-label="Line drawing of a brick arcade with round arches and a bell tower">${wing(tx - 8 * B, 7 + 1, B, s, G)}${wing(tx + tw, 4, B, s, G)}${tower(tx, tw, G)}${p('main', line(0, G, 2640, G) + line(0, G + 14.5, 2640, G + 14.5))}${p('mid', line(0, G + 5, 2640, G + 5) + line(0, G + 10, 2640, G + 10))}</svg>`;
  };
  // One stone per student. Gold stones have signed up; the marked stone is where matching opens.
  const meter = (n, total, goal) => {
    const gap = Math.min(.009, Math.PI / total / 5);
    const pt = (r, t) => `${r1(130 - Math.cos(t) * r)} ${r1(130 - Math.sin(t) * r)}`, stones = Array.from({ length: total }, (_, i) => {
      const a = Math.PI * i / total + gap, b = Math.PI * (i + 1) / total - gap;
      return `<path class="${i < n ? 'in' : 'out'}" d="M${pt(92, a)}L${pt(116, a)}A116 116 0 0 1 ${pt(116, b)}L${pt(92, b)}A92 92 0 0 0 ${pt(92, a)}z"/>`;
    }).join(''), g = Math.PI * goal / total;
    return `<svg class="stones" viewBox="0 0 260 136" role="img" aria-label="${n} of ${total} students have signed up. Matching opens at ${goal}.">${stones}<path class="mid" d="${semi(130, 130, 88)}${semi(130, 130, 121)}M2 130H42M218 130H258M2 134H42M218 134H258"/><path class="mark" d="M${pt(88, g)}L${pt(128, g)}"/><text x="130" y="112">${n}</text></svg>`;
  };
  const frieze = () => { let d = line(0, 1, 2400, 1) + line(0, 4, 2400, 4); for (let x = 0; x < 2400; x += 24) d += `M${x + 2} 26v-6a10 10 0 0 1 20 0v6h4M${x + 5} 26v-6a7 7 0 0 1 14 0v6`; return `<svg class="frieze" width="2400" height="44" viewBox="0 0 2400 44" aria-hidden="true"><path class="mid" d="${d}${line(0, 29, 2400, 29)}"/><path class="fine" d="${bricks(0, 29, 2400, 43)}"/></svg>`; };
  // Initials, or the student's own photo, sit in a small doorframe with the same round arch.
  const niche = (text, size = '', photo = '') => `<span class="niche ${size}" aria-hidden="true"><svg viewBox="0 0 48 58"><path class="n1" d="M1 57V24a23 23 0 0 1 46 0V57z"/><path class="n2" d="M4.5 53.5V24a19.5 19.5 0 0 1 39 0V53.5z"/></svg>${photo ? `<img src="${photo}" alt="">` : `<b>${text}</b>`}</span>`;
  // The front of a reveal invitation: a closed door inside a double gold border.
  const cover = () => {
    const c = 120, s = 128, g = 262; let glass = '';
    for (let k = -14; k < 14; k++) glass += line(c + k * 9 - 60, g - 78, c + k * 9 + 60, s - 42) + line(c + k * 9 + 60, g - 78, c + k * 9 - 60, s - 42);
    const light = sx => arch(sx, s + 6, 19, g - 82), panel = (x, y, h) => box(x, y, 34, h) + box(x + 3, y + 3, 28, h - 6);
    return `<svg class="cover" viewBox="0 0 240 320" aria-hidden="true"><path class="solid" d="M0 0h240v320h-240z"/>${p('gold', box(10, 10, 220, 300) + box(14, 14, 212, 292))}<clipPath id="cg"><path d="${light(c - 24)}z${light(c + 24)}z"/></clipPath><g clip-path="url(#cg)">${p('fine', glass)}</g>${p('mid', arch(c, s, 49, g) + arch(c, s, 45, g) + light(c - 24) + light(c + 24) + line(c, s + 6, c, g) + line(c - 45, g - 82, c + 45, g - 82) + [-40, 6].map(o => panel(c + o, g - 74, 28) + panel(c + o, g - 38, 32)).join('') + semi(c, s, 63) + semi(c, s, 78) + radials(c, s, 63, 74, 17))}${p('main', arch(c, s, 60, g) + semi(c, s, 75))}${column(c - 68, s, g, 11)}${column(c + 68, s, g, 11)}${p('gold', `M${c - 5} ${s - 62}L${c - 7} ${s - 79}h14L${c + 5} ${s - 62}z`)}${p('main', line(28, g, 212, g))}${p('mid', line(28, g + 5, 212, g + 5) + line(28, g + 10, 212, g + 10))}</svg>`;
  };
  return { elevation, meter, frieze, niche, cover };
})();
