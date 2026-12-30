// The family map page: its controls, links, side card, search and list. Positions come from families.js, drawing from
// mapscene.js and movement from mapcamera.js.
const FamilyMap = (() => {
  const PHONE = 760, CARD_W = 356, FAMILY_ZOOM = 1.25, STUDENT_ZOOM = [.85, 1.15], MOST_RESULTS = 8, STEP = 90;
  const shell = `<div class="map" id="map">
<div class="map-bar"><a class="btn plain map-back" href="#families" hidden>Back</a><p class="map-where" aria-live="polite"></p>
<div class="map-find"><label class="f" for="mapFind">Find a student or family</label>${icon('search')}<input id="mapFind" type="text" role="combobox" aria-expanded="false" aria-controls="mapFound" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Find a student or family"><ul id="mapFound" role="listbox" aria-label="Students and families" hidden></ul></div>
<label class="map-check"><input type="checkbox" id="mapShared"> Shared interests</label>
<div class="years map-views" role="group" aria-label="View"><button type="button" data-view="map" aria-pressed="true">Map</button><button type="button" data-view="list" aria-pressed="false">List</button></div></div>
<div class="map-stage"><svg class="map-svg" role="group" aria-label="Map of families. Drag to move, scroll to zoom, or use the arrow, plus and minus keys." tabindex="0"><defs><clipPath id="mapFace"><circle r="${Families.SIZE.CIRCLE}"/></clipPath></defs><g class="world"></g></svg>
<div class="map-list" hidden></div><p class="map-hint" role="status" hidden></p>
<div class="map-mini" hidden></div>
<div class="map-tools"><button type="button" data-tool="in" aria-label="Zoom in">+</button><button type="button" data-tool="out" aria-label="Zoom out">−</button><button type="button" data-tool="fit">Fit<span class="wide"> to screen</span></button><button type="button" data-tool="full" aria-pressed="false">Full screen</button></div>
<aside class="map-card" aria-label="Student" hidden></aside></div></div>`;

  let ui = null; // everything about the open map, or null
  const on = s => ui.host.querySelector(s);
  const isOpen = () => !!ui?.host.isConnected;
  const hashOf = r => r.student ? `#student-${ui.model.slugs[r.student]}` : r.family ? `#family-${ui.model.slugs[r.family]}` : '#families';
  const isWide = () => on('.map-stage').clientWidth > PHONE;

  /* Where a link points. #map opens a student on their own family. The director,
     and a student who has no match yet, start on every family. */
  function routeOf(hash) {
    const { model, me } = ui, [, kind, raw] = hash.match(/^#(family|student)-(.+)$/) || [];
    if (!kind) { const own = model.families.find(f => f.id === model.familyOf[me]); return hash === '#map' && own?.members.length > 1 ? { family: own.id } : {}; }
    let id = null; try { id = model.find(decodeURIComponent(raw)); } catch {}
    if (!id) { toast(`We couldn’t find that ${kind} on the map`); return {}; }
    return kind === 'student' ? { family: model.familyOf[id], student: id } : { family: model.familyOf[id] };
  }

  /* Camera positions */
  const stageSize = () => { const s = on('.map-stage'); return { w: s.clientWidth, h: s.clientHeight }; };
  // The part of the stage that the card and buttons don't cover.
  function clear() {
    const { w, h } = stageSize(), card = on('.map-card'), open = !card.hidden, wide = isWide();
    return { x0: 16, y0: 16, x1: w - (open && wide ? CARD_W + 16 : 16), y1: h - (open && !wide ? card.offsetHeight + 12 : wide ? 68 : 82) };
  }
  function frameBox(b, most) {
    const c = clear(), k = Math.min((c.x1 - c.x0) / (b.x1 - b.x0), (c.y1 - c.y0) / (b.y1 - b.y0), most);
    return { k, x: (c.x0 + c.x1) / 2 - k * (b.x0 + b.x1) / 2, y: (c.y0 + c.y1) / 2 - k * (b.y0 + b.y1) / 2 };
  }
  function wholeMap() {
    const c = clear(), { view } = ui, k = Math.min((c.x1 - c.x0) / view.width, Math.max((c.y1 - c.y0) / view.height, Families.SIZE.MIN_TILE / view.cell.w));
    // When every family doesn't fit at a readable size, start at the top and let people scroll the map.
    return { k, x: (c.x0 + c.x1) / 2 - k * view.width / 2, y: k * view.height > c.y1 - c.y0 ? c.y0 : (c.y0 + c.y1) / 2 - k * view.height / 2 };
  }
  const tileOf = id => ui.view.tiles.find(t => t.family.id === id);
  function wholeFamily(id) {
    const t = tileOf(id), title = 64;
    const box = { x0: t.treeX, y0: t.treeY - title, x1: t.treeX + t.tree.width, y1: t.treeY + t.tree.height }, f = frameBox(box, FAMILY_ZOOM);
    return f.k >= ui.near ? f : { ...frameBox(box, Infinity), ...around((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, ui.near) };
  }
  const around = (x, y, k) => { const c = clear(); return { k, x: (c.x0 + c.x1) / 2 - k * x, y: (c.y0 + c.y1) / 2 - k * y }; };
  function oneStudent(id) {
    const s = ui.scene.spots.get(id);
    return around(s.x, s.y, Math.max(ui.near, STUDENT_ZOOM[0], Math.min(STUDENT_ZOOM[1], wholeFamily(ui.model.familyOf[id]).k)));
  }
  const homeFor = r => r.student ? oneStudent(r.student) : r.family ? wholeFamily(r.family) : wholeMap();

  /* Building and laying out */
  function layOut() {
    const { w, h } = stageSize(), { model } = ui;
    const cols = Families.columns(model.families.length, w - 32, h - 84, Families.cellFor(model));
    if (ui.view?.cols !== cols || ui.view.model !== model) {
      ui.view = { ...Families.overview(model, cols), model };
      ui.scene = MapScene.create(on('.world'), model, ui.view, ui.me);
      on('.map-mini').innerHTML = MapScene.mini(ui.view);
      ui.scene.pick(ui.route.student);
    }
    const { view } = ui, all = wholeMap().k, c = clear();
    const family = Math.min(...view.tiles.map(t => Math.min((c.x1 - c.x0) / t.tree.width, (c.y1 - c.y0) / (t.tree.height + 64), FAMILY_ZOOM)));
    // Past this zoom, students' names and photos show instead of the outlines.
    ui.near = Math.max(all * 1.08, Math.min(Math.sqrt(all * family), family * .95));
    const edge = Math.max(w, h) / ui.near;
    ui.camera.limits([all * .75, Math.max(2.4, ui.near * 2)], { w, h }, [[-edge, -edge], [view.width + edge, view.height + edge]]);
  }
  const isNear = () => ui.camera.at().k >= ui.near * .999;

  function onMove(t) {
    const { w, h } = stageSize(), near = t.k >= ui.near * .999;
    on('.world').setAttribute('transform', `translate(${t.x} ${t.y}) scale(${t.k})`);
    const box = { x0: -t.x / t.k, y0: -t.y / t.k, x1: (w - t.x) / t.k, y1: (h - t.y) / t.k };
    ui.scene.frame(t.k, near, box);
    const here = on('.map-mini .here'), v = ui.view, x0 = Math.max(-20, box.x0), y0 = Math.max(-20, box.y0);
    for (const [k, n] of [['x', x0], ['y', y0], ['width', Math.max(0, Math.min(v.width + 20, box.x1) - x0)], ['height', Math.max(0, Math.min(v.height + 20, box.y1) - y0)]]) here.setAttribute(k, n);
    // The corner map shows whenever part of the map is out of view.
    on('.map-mini').hidden = ui.list || (!near && box.x0 <= 0 && box.y0 <= 0 && box.x1 >= v.width && box.y1 >= v.height);
  }

  // After someone moves the map by hand, the label and link follow what they're looking at.
  function onSettle() {
    if (!isOpen()) return;
    const t = ui.camera.at(), c = clear(), x = ((c.x0 + c.x1) / 2 - t.x) / t.k, y = ((c.y0 + c.y1) / 2 - t.y) / t.k;
    const away = b => Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y);
    const next = !isNear() ? {} : ui.route.student ? ui.route : { family: ui.view.tiles.reduce((a, b) => away(b) < away(a) ? b : a).family.id };
    if (next.family !== ui.route.family || next.student !== ui.route.student) { place(next); swapHash(next); }
    drawShared();
  }
  const swapHash = r => { ui.hash = hashOf(r); history.replaceState(null, '', ui.hash); };

  // Updates everything that names the current place. It doesn't move the map.
  function place(route) {
    ui.route = route;
    const card = on('.map-card'), hadFocus = card.contains(document.activeElement) || on('.map-back') === document.activeElement;
    const { model } = ui, family = route.family && model.families.find(f => f.id === route.family), n = model.families.length;
    const name = family ? family.name + (route.student ? `, ${model.labels[route.student]}` : '') : n === 1 ? '1 family' : `All ${n} families`;
    on('.map-where').textContent = name;
    document.title = `${name} | BUAI Connect`;
    const back = on('.map-back');
    back.hidden = !family;
    if (family) { back.href = route.student ? hashOf({ family: route.family }) : '#families'; back.setAttribute('aria-label', route.student ? `Back to ${family.name}` : 'Back to all families'); }
    ui.scene.pick(route.student);
    card.hidden = !route.student;
    if (route.student) { card.innerHTML = `<a class="map-close" href="${hashOf({ family: route.family })}" aria-label="Close this card">×</a>${mapCard(P(route.student), model)}`; card.scrollTop = 0; }
    on('.map').classList.toggle('has-card', !!route.student);
    ui.host.querySelectorAll('.map-list a').forEach(a => MapScene.current(a, a.dataset.id === route.student));
    // The card's links and Back can disappear as they're used, so keyboard focus moves to whatever replaced them.
    if (hadFocus && !(back === document.activeElement && !back.hidden)) {
      const next = route.student ? card.querySelector('h2') : ui.list ? on('[data-view=list]') : on('.map-svg');
      if (route.student) next.tabIndex = -1;
      next.focus({ preventScroll: true });
    }
  }

  function go(route, smooth) {
    place(route);
    if (ui.list) scrollList(route); else ui.camera.fly(homeFor(route), smooth);
    drawShared(homeFor(route));
  }
  function scrollList({ family, student }) {
    const box = on('.map-list'), e = student ? box.querySelector(`ul a[data-id="${CSS.escape(student)}"]`) : family && box.querySelector(`[data-family="${CSS.escape(family)}"]`);
    box.scrollTop = e ? e.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 24 : 0;
  }

  /* Shared interests: only for the chosen student, and only students on screen */
  function drawShared(t = ui.camera.at()) {
    const id = ui.route.student, wanted = on('#mapShared').checked, { model, scene } = ui, hint = on('.map-hint');
    const c = clear(), seen = s => { const x = s.x * t.k + t.x, y = s.y * t.k + t.y; return x > c.x0 && x < c.x1 && y > c.y0 && y < c.y1; };
    const me = id && model.person(id), alike = p => p.id !== id && (Match.both(me.ind, p.ind).length || Match.both(me.role, p.role).length);
    const found = wanted && id && !ui.list ? [...scene.spots].filter(([other, s]) => seen(s) && alike(model.person(other))).map(([other]) => other) : [];
    scene.share(id, found);
    hint.hidden = !wanted || ui.list;
    if (wanted) hint.textContent = !id ? 'Choose a student to see who shares an industry or role with them.' : `${found.length ? MapScene.people(found.length) : 'Nobody'} in view ${found.length > 1 ? 'share' : 'shares'} an industry or role with ${first(me)}.`;
  }

  /* Search */
  const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, "'");
  function results(q) {
    const { model } = ui, words = plain(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const fits = t => words.every(w => plain(t).split(' ').some(x => x.startsWith(w)));
    // People whose name starts with the search come before people who only have it as a last name.
    const early = p => plain(p.name).startsWith(plain(q).trim()) ? 0 : 1;
    const familyName = id => model.families.find(f => f.id === model.familyOf[id]).name;
    return [
      ...model.families.flatMap(f => f.members).map(model.person).filter(p => fits(`${p.name} ${p.called || ''}`)).sort((a, b) => early(a) - early(b)).map(p => ({ hash: hashOf({ student: p.id }), name: p.name, note: `${YEAR[p.year]}, ${familyName(p.id)}` })).slice(0, MOST_RESULTS - 2),
      ...model.families.filter(f => fits(`${f.name} family ${model.person(f.id).name}`)).map(f => ({ hash: hashOf({ family: f.id }), name: f.name, note: MapScene.people(f.members.length) }))
    ].slice(0, MOST_RESULTS);
  }
  function showResults(pick = 0) {
    const input = on('#mapFind'), box = on('#mapFound'), L = ui.found = results(input.value), open = !!input.value.trim();
    ui.pick = L.length ? (pick + L.length) % L.length : -1;
    box.innerHTML = L.length ? L.map((r, i) => `<li role="option" id="mapFound-${i}" data-n="${i}" aria-selected="${i === ui.pick}"><b>${esc(r.name)}</b><span class="note">${esc(r.note)}</span></li>`).join('') : '<li class="note">Nobody by that name</li>';
    box.hidden = !open;
    input.setAttribute('aria-expanded', open);
    if (open && ui.pick >= 0) input.setAttribute('aria-activedescendant', `mapFound-${ui.pick}`); else input.removeAttribute('aria-activedescendant');
  }
  function closeResults() { on('#mapFound').hidden = true; on('#mapFind').setAttribute('aria-expanded', false); on('#mapFind').removeAttribute('aria-activedescendant'); }
  function choose(n) {
    const r = ui.found?.[n]; if (!r) return;
    on('#mapFind').value = ''; closeResults(); visit(r.hash);
  }
  // Going somewhere always changes the link, so the browser's Back button works.
  function visit(hash) { if (location.hash === hash) go(routeOf(hash), true); else location.hash = hash; }

  /* Views, full screen and tools */
  function setView(list) {
    ui.list = list;
    on('.map-svg').toggleAttribute('hidden', list);
    for (const s of ['.map-tools [data-tool=in]', '.map-tools [data-tool=out]', '.map-tools [data-tool=fit]']) on(s).hidden = list;
    on('.map-list').hidden = !list;
    on('#mapShared').disabled = list;
    ui.host.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.view === 'list') === list));
    if (!list) layOut();
    go(ui.route, false);
    if (list) on('.map-mini').hidden = true;
  }
  const isFull = () => document.fullscreenElement === on('.map') || on('.map').classList.contains('full');
  const showFull = () => { const b = on('[data-tool=full]'), f = isFull(); b.setAttribute('aria-pressed', f); b.textContent = f ? 'Exit full screen' : 'Full screen'; };
  // iPhones can't put a page element in full screen, so there the map covers the page instead.
  function cover(yes) { on('.map').classList.toggle('full', yes); document.documentElement.classList.toggle('map-covers', yes); showFull(); }
  async function toggleFull() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (on('.map').classList.contains('full')) return cover(false);
    try { await on('.map').requestFullscreen(); } catch { cover(true); }
  }
  const TOOLS = { in: () => ui.camera.zoomBy(1.6, middle()), out: () => ui.camera.zoomBy(1 / 1.6, middle()), fit: () => ui.camera.fly(homeFor(ui.route.student ? { family: ui.route.family } : ui.route), true), full: toggleFull };
  const middle = () => { const c = clear(); return [(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2]; };

  /* Keyboard: arrows move between students, or move the map when no student has focus */
  function neighbor(id, key) {
    const { model } = ui, { bigs, littles } = model.kin(id), row = model.families.find(f => f.id === model.familyOf[id]).members.filter(m => model.person(m).year === model.person(id).year)
      .sort((a, b) => ui.scene.spots.get(a).x - ui.scene.spots.get(b).x);
    return { ArrowUp: bigs[0], ArrowDown: littles[0], ArrowLeft: row[row.indexOf(id) - 1], ArrowRight: row[row.indexOf(id) + 1] }[key];
  }
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.id === 'mapFind') {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); showResults(ui.pick + (e.key === 'ArrowDown' ? 1 : -1)); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(ui.pick); }
      else if (e.key === 'Escape' && e.target.value) { e.preventDefault(); e.target.value = ''; closeResults(); }
      return;
    }
    if (e.key === 'Escape') {
      if (on('.map').classList.contains('full')) return cover(false);
      if (ui.route.family) { visit(hashOf(ui.route.student ? { family: ui.route.family } : {})); on('.map-svg').focus({ preventScroll: true }); }
      return;
    }
    if (ui.list || !e.target.closest('.map-svg')) return;
    const move = { ArrowUp: [0, STEP], ArrowDown: [0, -STEP], ArrowLeft: [STEP, 0], ArrowRight: [-STEP, 0] }[e.key], node = e.target.closest('.node');
    const tool = { '+': 'in', '=': 'in', '-': 'out', 0: 'fit' }[e.key];
    if (!move && !tool) return;
    e.preventDefault();
    if (tool) return TOOLS[tool]();
    const next = node && neighbor(node.dataset.id, e.key);
    if (next) { bringIn(next); ui.scene.nodeFor(next)?.focus({ preventScroll: true }); }
    else if (!node) ui.camera.panBy(...move);
  }
  // Moves the map just enough to show a student who gets keyboard focus.
  function bringIn(id) {
    const s = ui.scene.spots.get(id), t = ui.camera.at(), c = clear(), m = 60, x = s.x * t.k + t.x, y = s.y * t.k + t.y;
    const dx = x < c.x0 + m ? c.x0 + m - x : x > c.x1 - m ? c.x1 - m - x : 0, dy = y < c.y0 + m ? c.y0 + m - y : y > c.y1 - m ? c.y1 - m - y : 0;
    if (dx || dy) ui.camera.fly({ k: t.k, x: t.x + dx, y: t.y + dy }, false);
  }

  function listen(root) {
    root.addEventListener('keydown', onKey);
    root.addEventListener('input', e => { if (e.target.id === 'mapFind') showResults(); });
    root.addEventListener('change', e => { if (e.target.id === 'mapShared') drawShared(); });
    root.addEventListener('focusout', e => { if (e.target.id === 'mapFind') closeResults(); });
    root.addEventListener('focusin', e => { const n = e.target.closest('.node'); if (n?.matches(':focus-visible')) bringIn(n.dataset.id); });
    root.addEventListener('pointerdown', e => { if (e.target.closest('#mapFound')) e.preventDefault(); });
    root.addEventListener('click', e => {
      const hit = s => e.target.closest(s), option = hit('[data-n]'), tool = hit('[data-tool]'), view = hit('[data-view]'), link = hit('a[href^="#"]');
      if (option) choose(+option.dataset.n);
      else if (tool) TOOLS[tool.dataset.tool]();
      else if (view) setView(view.dataset.view === 'list');
      else if (link?.getAttribute('href') === location.hash) go(routeOf(location.hash), true);
      else if (hit('.map-mini')) {
        const b = on('.map-mini svg').getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(b);
        ui.camera.fly(around(p.x, p.y, ui.camera.at().k), true);
        setTimeout(onSettle, 800);
      }
    });
    root.addEventListener('fullscreenchange', showFull);
    // Focusing something off screen can make the browser scroll the stage itself. The camera does that job here.
    on('.map-stage').addEventListener('scroll', e => e.target.scrollTo(0, 0));
  }

  // Stops the camera and lets the page scroll again when someone leaves the map.
  function close() {
    if (!ui) return;
    ui.camera.close(); ui.sizes.disconnect();
    document.documentElement.classList.remove('map-covers');
    ui = null;
  }
  function open(host) {
    close();
    host.innerHTML = shell;
    ui = { host, route: {}, list: false, view: null, near: 1, hash: null };
    ui.camera = MapCamera.create(on('.map-svg'), { onMove, onSettle });
    ui.sizes = new ResizeObserver(() => { if (!isOpen() || ui.list || !stageSize().w || !ui.scene) return; layOut(); ui.camera.fly(homeFor(ui.route), false); drawShared(); });
    listen(on('.map'));
  }

  // Opens the map, or updates it in place. The page calls this on every redraw.
  function show(host, { people, pairs, me }) {
    const isNew = ui?.host !== host, data = JSON.stringify([people, pairs, me]);
    if (isNew) open(host);
    const changed = ui.data !== data;
    if (changed) {
      ui.data = data; ui.me = me; ui.model = Families.build(people, pairs);
      on('.map-list').innerHTML = MapScene.text(ui.model, me);
      layOut();
    }
    if (isNew) ui.sizes.observe(on('.map-stage'));
    if (!changed && location.hash === ui.hash) return;
    const route = routeOf(location.hash);
    if (location.hash !== hashOf(route)) swapHash(route);
    ui.hash = location.hash;
    go(route, !isNew);
  }
  return { show, isOpen, close };
})();
