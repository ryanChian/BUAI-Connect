// The student card, the match card and the gold ornament. Every page uses these.
const Card = (() => {
  const CLASS_OF = [2030, 2029, 2028, 2027];
  const classLine = p => `${UI.YEAR[p.year]}, class of ${CLASS_OF[p.year]}`;
  const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`;
  const shown = p => { const t = UI.tags(p); return [...t.ind, ...t.role, ...t.path]; };
  // Four arches turned to face each other, drawn with the same lines as the building.
  const ornament = () => '<svg class="ornament" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 1L29 15L15 29L1 15zM15 4.5L25.5 15L15 25.5L4.5 15zM15 15a3.6 3.6 0 1 1 0-7.2a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0-7.2a3.6 3.6 0 1 1 7.2 0a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0"/></svg>';
  const row = (label, tags) => tags.length ? `<div><dt class="label">${label}</dt><dd>${tags.map(Tags.tag).join('')}</dd></div>` : '';
  const student = p => {
    const t = UI.tags(p);
    return `<article class="card"><div class="who">${Arcade.niche(UI.initials(p))}<div><h3 class="name">${p.name}</h3><p class="note">${classLine(p)}</p></div><button class="li" type="button" aria-label="${p.name} on LinkedIn"><img src="../site/linkedin.png" alt=""></button></div><dl>${row('Industry', t.ind)}${row('Role', t.role)}${row('USC path', t.path)}</dl></article>`;
  };
  const match = (little, big) => {
    const both = shown(little).filter(t => shown(big).includes(t));
    const person = (p, role) => `<div><p class="note">${role}</p><h3 class="name">${p.name}</h3></div>`;
    return `<article class="card match"><div class="doors">${Arcade.niche(UI.initials(little))}<span class="join"><i></i>${ornament()}<i></i></span>${Arcade.niche(UI.initials(big))}</div><div class="people">${person(little, 'little')}${person(big, 'big')}</div><p class="note shared">Both chose ${list(both)}</p></article>`;
  };
  return { student, match, ornament };
})();
