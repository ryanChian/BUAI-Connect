// Sample data and page logic used by both directions. Drawing code is in arcade.js and window.js.
const UI = (() => {
  const YEAR = ['Freshman', 'Sophomore', 'Junior', 'Senior'], YEARS = ['Freshmen', 'Sophomores', 'Juniors', 'Seniors'];
  const CAP = 4, GOAL = 28;
  const ICON = {
    search: 'M228.24,219.76l-51.38-51.38a86.15,86.15,0,1,0-8.48,8.48l51.38,51.38a6,6,0,0,0,8.48-8.48ZM38,112a74,74,0,1,1,74,74A74.09,74.09,0,0,1,38,112Z',
    linkedin: 'M216,26H40A14,14,0,0,0,26,40V216a14,14,0,0,0,14,14H216a14,14,0,0,0,14-14V40A14,14,0,0,0,216,26Zm2,190a2,2,0,0,1-2,2H40a2,2,0,0,1-2-2V40a2,2,0,0,1,2-2H216a2,2,0,0,1,2,2ZM94,112v64a6,6,0,0,1-12,0V112a6,6,0,0,1,12,0Zm88,28v36a6,6,0,0,1-12,0V140a22,22,0,0,0-44,0v36a6,6,0,0,1-12,0V112a6,6,0,0,1,12,0v2.11A34,34,0,0,1,182,140ZM98,84A10,10,0,1,1,88,74,10,10,0,0,1,98,84Z'
  };
  const icon = n => `<svg class="icon" viewBox="0 0 256 256" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  const initials = p => p.name.split(' ').map(w => w[0]).slice(0, 2).join('');
  const me = STUDENTS.find(p => p.id === 'maya'), roster = [...STUDENTS, ...MISSING];
  const signedUp = STUDENTS.filter(p => p.early || p.id === me.id);
  const full = p => p.chats >= CAP;
  const others = signedUp.filter(p => p.id !== me.id)
    .sort((a, b) => full(a) - full(b) || (Match.score(me, b) - 8 * b.chats) - (Match.score(me, a) - 8 * a.chats));
  // At most four tags, the same ones the current site shows, sorted into their groups.
  const tags = p => {
    const second = p.ind[1] ? 'ind' : 'role';
    return { ind: p.ind.slice(0, second === 'ind' ? 2 : 1), role: p.role.slice(0, second === 'role' ? 2 : 1), path: p.path.slice(0, 1) };
  };
  const all = p => [...p.ind, ...p.role, ...p.path];
  const STOP = ['someone', 'people', 'person', 'with', 'into', 'that', 'have', 'been', 'want', 'meet', 'find', 'about', 'anyone', 'like', 'likes', 'doing', 'studied', 'help'];
  const search = q => {
    const t = q.toLowerCase(), words = (t.match(/[a-z]{3,}/g) || []).filter(w => !STOP.includes(w));
    const year = YEARS.findIndex((y, i) => t.includes(YEAR[i].toLowerCase()) || t.includes(y.toLowerCase()));
    const hits = p => all(p).filter(x => words.some(w => x.toLowerCase().split(' ').some(z => z.startsWith(w.slice(0, 6))))).length;
    const found = others.filter(p => !full(p) && (year < 0 || p.year === year)).map(p => ({ p, n: hits(p) }));
    const best = found.some(x => x.n) ? found.filter(x => x.n) : year >= 0 ? found : [];
    return best.sort((a, b) => b.n - a.n).slice(0, 4).map(x => x.p);
  };
  function meetPage(render) {
    const $ = s => document.querySelector(s), state = { year: -1, tag: '', found: null };
    const draw = () => {
      const list = state.found || others.filter(p => (state.year < 0 || p.year === state.year) && (!state.tag || all(p).includes(state.tag)));
      $('#people').innerHTML = list.length ? render(list, state) : '<p class="empty">Nobody fits that yet. Try another year or interest.</p>';
      $('#filters').hidden = !!state.found; $('#results').hidden = !state.found;
      document.querySelectorAll('[data-year]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.year === state.year));
    };
    const ask = q => { if (!q.trim()) return; $('#q').value = q; state.found = search(q); draw(); };
    $('#ask').addEventListener('submit', e => { e.preventDefault(); ask($('#q').value); });
    document.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.year !== undefined) { state.year = +b.dataset.year; draw(); }
      if (b.dataset.try) ask(b.dataset.try);
      if (b.id === 'everyone') { Object.assign(state, { year: -1, tag: '', found: null }); $('#tag').value = ''; $('#q').value = ''; draw(); $('#q').focus(); }
    });
    $('#tag').addEventListener('change', e => { state.tag = e.target.value; draw(); });
    draw();
  }
  return { YEAR, YEARS, GOAL, icon, initials, roster, signedUp, others, full, tags, meetPage, byId: id => roster.find(p => p.id === id) };
})();
