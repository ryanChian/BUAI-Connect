// Line drawings: an arch whose stones count sign-ups, the footer strip, doorframes and the reveal invitations.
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
  return { meter, frieze, niche, cover };
})();
