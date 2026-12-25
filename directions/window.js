// Line drawings for direction B: the four cohorts and their matches drawn as a fan window.
const FanWindow = (() => {
  const C = { x: 550, y: 540 }, R = [448, 338, 228, 118], r1 = n => Math.round(n * 10) / 10;
  const at = (r, t) => [r1(C.x - Math.cos(t) * r), r1(C.y - Math.sin(t) * r)];
  const semi = r => `M${C.x - r} ${C.y}A${r} ${r} 0 0 1 ${C.x + r} ${C.y}`;
  const ticks = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => `M${at(a, Math.PI * i / n)}L${at(b, Math.PI * i / n)}`).join('');
  const p = (cls, d) => `<path class="${cls}" d="${d}"/>`;
  function layout(roster, pairs) {
    const angle = {}, rows = [3, 2, 1, 0].map(y => roster.filter(s => s.year === y));
    const place = row => row.forEach((s, i) => { angle[s.id] = Math.PI * (i + .5) / row.length; });
    rows.forEach(place);
    for (let k = 0; k < 14; k++) (k % 2 ? [...rows].reverse() : rows).forEach(row => {
      const mean = Object.fromEntries(row.map(s => { const near = pairs.flatMap(x => x.l === s.id ? [angle[x.b]] : x.b === s.id ? [angle[x.l]] : []); return [s.id, near.length ? near.reduce((a, b) => a + b) / near.length : angle[s.id]]; }));
      row.sort((a, b) => mean[a.id] - mean[b.id]); place(row);
    });
    return angle;
  }
  function family(id, pairs) {
    const on = new Set([id]), up = i => pairs.filter(x => x.l === i).forEach(x => { on.add(x.b); up(x.b); }), down = i => pairs.filter(x => x.b === i).forEach(x => { on.add(x.l); down(x.l); });
    up(id); down(id); return on;
  }
  function draw(roster, trace) {
    const pairs = Match.cover(roster, Match.match(roster)), angle = layout(roster, pairs), on = family(trace, pairs), year = Object.fromEntries(roster.map(s => [s.id, s.year]));
    const wires = pairs.map(x => {
      const a = R[year[x.b]], b = R[year[x.l]], m = (a + b) / 2, lit = on.has(x.b) && on.has(x.l);
      return { lit, d: `M${at(a, angle[x.b])}C${at(m, angle[x.b])} ${at(m, angle[x.l])} ${at(b, angle[x.l])}` };
    }).sort((a, b) => a.lit - b.lit);
    const nodes = roster.map(s => { const [x, y] = at(R[s.year], angle[s.id]), lit = on.has(s.id) ? ' lit' : ''; return `<g class="node${lit}"><circle class="r0" cx="${x}" cy="${y}" r="27"/><circle class="r1" cx="${x}" cy="${y}" r="24"/><circle class="r2" cx="${x}" cy="${y}" r="20.5"/><text x="${x}" y="${y + 6}">${UI.initials(s)}</text></g>`; }).join('');
    const rings = R.map(r => semi(r - 1.5) + semi(r + 1.5)).join(''), rays = ticks(62, 482, 132);
    const outer = semi(490) + semi(494) + semi(522) + semi(526) + semi(530), stones = ticks(494, 522, 56), dentil = ticks(482, 490, 224), scallop = Array.from({ length: 33 }, (_, i) => { const a = Math.PI * i / 33, b = Math.PI * (i + 1) / 33; return `M${at(482, a)}A23 23 0 0 0 ${at(482, b)}`; }).join('');
    let base = ''; for (let i = 0; i < 3; i++) { const y = C.y + 6 + i * 9; base += `M${10 - i * 4} ${y}H${1090 + i * 4}`; for (let x = 10 + (i % 2 ? 14 : 28); x < 1090 && i < 2; x += 28) base += `M${x} ${y}v9`; }
    const names = R.map((r, y) => `<text class="cohort" x="${C.x - r}" y="${C.y + 50}">${UI.YEARS[y]}</text>`).join('');
    const hub = semi(58) + semi(54) + semi(30) + semi(26) + ticks(30, 54, 18), key = `M${at(490, Math.PI / 2 - .021)}L${at(534, Math.PI / 2 - .028)}L${at(534, Math.PI / 2 + .028)}L${at(490, Math.PI / 2 + .021)}z`;
    return `<svg class="fan" viewBox="0 0 1100 600" role="img" aria-label="Family tree of the four BUAI cohorts, with seniors at the center and freshmen on the outer ring. Lines join each big to their little. One family is shown in cardinal.">` +
      p('hair', rays) + p('fine', rings + dentil + scallop) + p('mid', outer + stones + hub) + wires.map(w => p('lead' + (w.lit ? ' lit' : ''), w.d) + p('core', w.d)).join('') + nodes + p('main', `M0 ${C.y}H1100`) + p('mid', base) + p('gold', key) + names + '</svg>';
  }
  // A graduated scale: one tick per student, with the mark where matching opens.
  const scale = (n, total, goal) => {
    const x = i => 6 + i * 11;
    return `<svg class="scale" viewBox="0 0 376 50" role="img" aria-label="${n} of ${total} students have signed up. Matching opens at ${goal}.">${Array.from({ length: total }, (_, i) => `<path class="${i < n ? 'in' : 'out'}" d="M${x(i) + 3} 14V34"/>`).join('')}<path class="fine" d="M2 38H372M2 41H372"/><path class="mark" d="M${x(goal) - 2.5} 4V46"/></svg>`;
  };
  const band = () => { let d = 'M0 1H2400M0 4H2400M0 34H2400M0 37H2400'; for (let x = 0; x < 2400; x += 60) d += `M${x} 34A30 30 0 0 1 ${x + 60} 34M${x + 6} 34A24 24 0 0 1 ${x + 54} 34M${x + 18} 34A12 12 0 0 1 ${x + 42} 34` + Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (i + 1) / 10; return `M${r1(x + 30 - Math.cos(t) * 12)} ${r1(34 - Math.sin(t) * 12)}L${r1(x + 30 - Math.cos(t) * 24)} ${r1(34 - Math.sin(t) * 24)}`; }).join(''); return `<svg class="band" width="2400" height="38" viewBox="0 0 2400 38" aria-hidden="true"><path class="fine" d="${d}"/></svg>`; };
  const roundel = (text, big) => `<span class="roundel${big ? ' big' : ''}" aria-hidden="true"><b>${text}</b></span>`;
  return { draw, scale, band, roundel };
})();
