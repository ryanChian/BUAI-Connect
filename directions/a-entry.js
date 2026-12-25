// One directory card for direction A.
const entry = p => {
  const t = UI.tags(p), line = (k, v) => v.length ? `<div><dt>${k}</dt><dd>${v.join(', ')}</dd></div>` : '';
  return `<article class="entry"><div class="id">${Arcade.niche(UI.initials(p))}<div><h3>${p.name}</h3><small>${UI.YEAR[p.year]}</small></div><button class="in" type="button" aria-label="${p.name} on LinkedIn">${UI.icon('linkedin')}</button></div><dl>${line('Industry', t.ind)}${line('Role', t.role)}${line('USC path', t.path)}</dl>${UI.full(p) ? '<p class="full">Fully booked this month</p>' : ''}</article>`;
};
