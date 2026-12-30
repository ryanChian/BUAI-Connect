// Draws the family map as SVG from the positions in families.js. It knows nothing about zooming, links or buttons.
const MapScene = (() => {
  const { CIRCLE, NAME_W, NAME_BOTTOM } = Families.SIZE;
  const people = n => `${n} ${n === 1 ? 'student' : 'students'}`;
  const current = (e, yes) => yes ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current');
  const dot = n => `M${n.x} ${n.y}h.01`;

  // Text on a family's section stays the same size on screen at any zoom, so it hangs from one point: the top of the tree.
  const tile = t => `<a class="tile" href="#family-${t.family.slug}" data-family="${t.family.id}" aria-label="${esc(t.family.name)}, ${people(t.family.members.length)}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}"/><g class="outline" transform="translate(${t.treeX} ${t.treeY})"><path d="${t.tree.outline}"/><path class="dots" d="${t.tree.nodes.map(dot).join('')}"/></g><g class="title" data-x="${t.midX}" data-y="${t.treeY}"><text class="tn" y="-24">${esc(t.family.name)}</text><text class="tc" y="-4">${people(t.family.members.length)}</text></g></a>`;

  const portrait = p => p.photo
    ? `<image href="${esc(p.photo)}" x="${-CIRCLE}" y="${-CIRCLE}" width="${2 * CIRCLE}" height="${2 * CIRCLE}" preserveAspectRatio="xMidYMid slice" clip-path="url(#mapFace)"/><circle class="ring" r="${CIRCLE}"/>`
    : `<circle class="disc" r="${CIRCLE}"/><circle class="inner" r="${CIRCLE - 4}"/><text class="i" y="7">${esc(initials(p))}</text>`;

  function node(n, model, me) {
    const p = model.person(n.id), kin = model.kin(n.id), names = ids => list(ids.map(id => model.person(id).name));
    const label = [`${n.id === me ? 'You, ' : ''}${p.name}, ${YEAR[p.year].toLowerCase()}`, kin.bigs.length ? `Big: ${names(kin.bigs)}` : '', kin.littles.length ? `Little: ${names(kin.littles)}` : ''].filter(Boolean).join('. ');
    const stubs = n.stubs.map(s => `<path class="second" data-l="${s.role === 'big' ? n.id : s.to}" data-b="${s.role === 'big' ? s.to : n.id}" d="M${n.x + CIRCLE} ${n.y}L${s.x - 5} ${s.y}"/><a class="stub" href="#student-${model.slugs[s.to]}" data-id="${s.to}"><rect x="${s.x - 4}" y="${s.y - 12}" width="${s.w}" height="24"/><text x="${s.x}" y="${s.y + 5}">${esc(s.text)}</text></a>`).join('');
    return `${stubs}<a class="node" href="#student-${model.slugs[n.id]}" data-id="${n.id}" aria-label="${esc(label)}" transform="translate(${n.x} ${n.y})"><rect class="hit" x="${-NAME_W / 2}" y="${-CIRCLE - 3}" width="${NAME_W}" height="${NAME_BOTTOM + CIRCLE + 6}"/>${portrait(p)}<text class="n" y="${NAME_BOTTOM - 7}">${esc(n.id === me ? 'You' : Families.tag(model.labels[n.id]))}</text></a>`;
  }
  const line = (x, kind) => `<path class="${kind}" data-l="${x.l}" data-b="${x.b}" d="${x.d}"/>`;
  const tree = (t, model, me) => `<g class="tree" data-family="${t.family.id}" transform="translate(${t.treeX} ${t.treeY})">${t.tree.classes.map(c => `<text class="class" x="${c.x}" y="${c.y + 2}">${YEARS[c.year]}</text><text class="of" x="${c.x}" y="${c.y + 23}">class of ${CLASS_OF[c.year]}</text>`).join('')}${t.tree.lines.map(x => line(x, 'link')).join('')}${t.tree.dashed.map(x => line(x, 'second')).join('')}${t.tree.nodes.map(n => node(n, model, me)).join('')}</g>`;

  // Fills the map's layers. Family trees are only drawn the first time they come into view.
  function create(world, model, view, me) {
    world.innerHTML = `<g class="tiles">${view.tiles.map(tile).join('')}</g><g class="shared"></g><g class="trees"></g>`;
    const trees = world.querySelector('.trees'), shared = world.querySelector('.shared'), drawn = new Map(), spots = new Map();
    const titles = [...world.querySelectorAll('.title')], links = [...world.querySelectorAll('.tile')];
    for (const t of view.tiles) for (const n of t.tree.nodes) spots.set(n.id, { x: t.treeX + n.x, y: t.treeY + n.y, tile: t });
    let picked = null;

    const treeFor = t => {
      if (!drawn.has(t.family.id)) { trees.insertAdjacentHTML('beforeend', tree(t, model, me)); drawn.set(t.family.id, trees.lastElementChild); mark(trees.lastElementChild); }
      return drawn.get(t.family.id);
    };
    // The chosen student, their bigs and littles, and the lines between them stand out. Everyone else fades.
    function mark(root = trees) {
      const kin = picked ? model.kin(picked) : { bigs: [], littles: [] }, close = new Set([...kin.bigs, ...kin.littles]);
      root.querySelectorAll('.node').forEach(e => { e.classList.toggle('picked', e.dataset.id === picked); e.classList.toggle('kin', close.has(e.dataset.id)); current(e, e.dataset.id === picked); });
      root.querySelectorAll('.stub').forEach(e => e.classList.toggle('kin', close.has(e.dataset.id) && !!e.previousElementSibling.matches(`[data-l="${CSS.escape(picked)}"],[data-b="${CSS.escape(picked)}"]`)));
      root.querySelectorAll('.link,.second').forEach(e => e.classList.toggle('lit', !!picked && (e.dataset.l === picked || e.dataset.b === picked)));
    }
    return {
      spots,
      pick(id) { picked = id; mark(); world.classList.toggle('has-pick', !!id); },
      // Called on every frame: keep titles one size, and hide trees that are off screen.
      frame(k, detail, box) {
        const size = Math.max(16, Math.min(26, view.cell.w * k / 9.5));
        for (const g of titles) g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${size / 20 / k})`);
        world.classList.toggle('detail', detail);
        for (const e of links) e.tabIndex = detail ? -1 : 0;
        for (const t of view.tiles) {
          const seen = detail && t.x < box.x1 && t.x + t.w > box.x0 && t.y < box.y1 && t.y + t.h > box.y0;
          if (seen || drawn.has(t.family.id)) treeFor(t).classList.toggle('away', !seen);
        }
      },
      nodeFor: id => trees.querySelector(`.node[data-id="${CSS.escape(id)}"]`),
      // Thin dashed lines from one student to others who share an industry or a role.
      share(from, to) {
        const a = spots.get(from), ids = new Set(to);
        shared.innerHTML = a ? to.map(id => { const b = spots.get(id), bow = .26; return `<path d="M${a.x} ${a.y}Q${(a.x + b.x) / 2 + (b.y - a.y) * bow} ${(a.y + b.y) / 2 - (b.x - a.x) * bow} ${b.x} ${b.y}"/>`; }).join('') : '';
        trees.querySelectorAll('.node').forEach(e => e.classList.toggle('alike', ids.has(e.dataset.id)));
      }
    };
  }

  const mini = view => `<svg viewBox="-20 -20 ${view.width + 40} ${view.height + 40}" aria-hidden="true">${view.tiles.map(t => `<rect data-family="${t.family.id}" x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}"/>`).join('')}<rect class="here"/></svg>`;

  // The same families as plain text.
  function text(model, me) {
    const link = id => `<a href="#student-${model.slugs[id]}" data-id="${id}">${esc(model.person(id).name)}</a>${id === me ? ' (you)' : ''}`;
    const branch = (f, id) => {
      const littles = f.links.filter(x => x.b === id).map(x => x.l), more = f.seconds.filter(x => x.l === id).map(x => x.b);
      return `<li>${link(id)}<span class="note">, ${YEAR[model.person(id).year].toLowerCase()}${more.length ? `. Also has ${list(more.map(link))} as a big` : ''}</span>${littles.length ? `<ul>${littles.map(l => branch(f, l)).join('')}</ul>` : ''}</li>`;
    };
    return model.families.map(f => `<section data-family="${f.id}"><h2 tabindex="-1">${esc(f.name)}</h2><p class="note">${people(f.members.length)}</p><ul>${branch(f, f.id)}</ul></section>`).join('');
  }
  return { create, mini, text, people, current };
})();
