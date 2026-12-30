// Everything the site draws: shared pieces first, then one function per page, then the dialogs.
const ICON = {
  search: 'M228.24,219.76l-51.38-51.38a86.15,86.15,0,1,0-8.48,8.48l51.38,51.38a6,6,0,0,0,8.48-8.48ZM38,112a74,74,0,1,1,74,74A74.09,74.09,0,0,1,38,112Z',
  caret: 'M212.24,100.24l-80,80a6,6,0,0,1-8.48,0l-80-80a6,6,0,0,1,8.48-8.48L128,167.51l75.76-75.75a6,6,0,0,1,8.48,8.48Z'
};
const icon = n => `<svg class="icon" viewBox="0 0 256 256" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const ORNAMENT = '<svg class="ornament" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 1L29 15L15 29L1 15zM15 4.5L25.5 15L15 25.5L4.5 15zM15 15a3.6 3.6 0 1 1 0-7.2a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0 7.2a3.6 3.6 0 1 1 0-7.2a3.6 3.6 0 1 1 7.2 0a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1-7.2 0a3.6 3.6 0 1 1 7.2 0"/></svg>';
const LINES = '<hr class="lines">';
const face = (p, size) => Arcade.face(esc(initials(p)), size, p.photo ? esc(p.photo) : '');
const linkedIn = p => `<button class="li" type="button" data-a="li" aria-label="${esc(p.name || 'You')} on LinkedIn"><img src="linkedin.png" alt=""></button>`;
const tagRows = g => {
  const rows = [['Industry', g.ind], ['Role', g.role], ['USC path', g.path]].filter(r => r[1].length);
  return rows.length ? `<dl class="rows">${rows.map(([k, t]) => `<div><dt class="label">${k}</dt><dd>${t.map(Tags.tag).join('')}</dd></div>`).join('')}</dl>` : '';
};
const suggestion = t => `<span class="suggestion">${t}</span>`;
const who = (p, name, above = '') => `<div class="who">${face(p)}<div>${above ? `<p class="note">${above}</p>` : ''}${name}<p class="note">${classLine(p) || suggestion('Your year')}</p></div>${linkedIn(p)}</div>`;
const card = (p, o = {}) => `<article class="card person">${who(p, `<h3 class="name">${o.still ? esc(p.name) || suggestion('Your name') : `<button class="open" data-a="open" data-id="${p.id}">${esc(p.name)}</button>`}</h3>`)}${tagRows(cardTags(p))}${o.note ? `<p class="note why">${esc(o.note)}</p>` : ''}${!o.still && full(p) ? '<p class="full">Fully booked this month</p>' : ''}</article>`;
const matchCard = (little, big) => {
  const both = flat(cardTags(little)).filter(t => flat(cardTags(big)).includes(t)), one = (p, r) => `<div><p class="note">${r}</p><h3 class="name">${esc(p.name)}</h3></div>`;
  return `<article class="card match"><div class="faces">${face(little, 'mid')}<span class="join"><i></i>${ORNAMENT}<i></i></span>${face(big, 'mid')}</div><div class="people">${one(little, 'Little')}${one(big, 'Big')}</div><p class="note shared">Both chose ${list(both)}</p></article>`;
};
const head = (title, note = '', side = '') => `<div class="head"><div><h1>${title}</h1>${note ? `<p class="note sub" aria-live="polite">${note}</p>` : ''}</div>${side}</div>${LINES}`;
const undoBtn = () => `<button class="btn plain" data-a="undo" ${S.undo.length ? '' : 'disabled'}>Undo</button>`;
const nameField = (k, label, auto, bad = '') => `<div id="g-${k}"><label class="f" for="${k}">${label}</label><input id="${k}" data-who type="text" maxlength="40" autocomplete="${auto}" spellcheck="false" ${bad ? 'aria-required="true"' : 'aria-describedby="preferred-note"'} ${err === k ? `aria-invalid="true" aria-describedby="${k}-err"` : ''} value="${esc(S.form[k])}">${bad ? '' : '<p class="hint" id="preferred-note">Leave this blank if it’s the same as your first name.</p>'}${err === k ? `<p class="err" id="${k}-err" role="alert">${bad}</p>` : ''}</div>`;
const nameFields = () => `<div class="names">${nameField('firstName', 'First name', 'given-name', 'Enter your first name.')}${nameField('lastName', 'Last name', 'family-name', 'Enter your last name.')}${nameField('preferredName', 'Preferred name', 'nickname')}</div>`;
const yearField = () => `<fieldset id="g-year"><legend>Year</legend>${err === 'year' ? '<p class="err" role="alert">Choose your year.</p>' : ''}<div class="set">${YEAR.map((y, i) => `<button type="button" class="choice" data-a="myYear" data-y="${i}" aria-pressed="${S.form.year === i}">${y}</button>`).join('')}</div></fieldset>`;
const preview = () => { const me = self(S.form); return `<h2>What others see</h2>${card(me, { still: true })}${flat(allTags(me)).length ? '' : '<p class="note">Your tags will show up here.</p>'}`; };
const emailField = () => `<div class="email" id="g-email"><label class="f" for="email">USC email</label><div class="beside"><input id="email" type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" aria-required="true" aria-describedby="email-note${err === 'email' ? ' email-err' : ''}" ${err === 'email' ? 'aria-invalid="true"' : ''} value="${esc(emailDraft ?? S.me.email)}">${err === 'email' ? '<p class="err" id="email-err" role="alert">Enter your USC email, like tommy@usc.edu.</p>' : ''}</div><p class="hint" id="email-note">We’ll use this to tell you when your match is ready.</p></div>`;
// Only the director's pages use this.
const emailLine = p => `<p class="mailto">${esc(emailOf(p) || 'No email yet')}</p>`;
const locked = (k, t) => S.me[k].length >= PICKS && !S.me[k].includes(t) ? 'disabled' : '';
const choices = k => SET[k] === WANTS
  ? WANTS.map(t => `<button type="button" class="choice" data-a="tag" data-k="${k}" data-t="${t}" aria-pressed="${S.me[k].includes(t)}" ${locked(k, t)}>${t}</button>`).join('')
  : SET[k].map(t => Tags.choice(t, S.me[k].includes(t), `data-a="tag" data-k="${k}" data-t="${t}" ${locked(k, t)}`)).join('');

function meter() {
  const n = ready().length, g = goal(), left = g - n;
  if (S.phase === 'live' && !hasMatch()) return `<div class="meter live">${ORNAMENT}<div><h2>The director is finding your match</h2><p>We’ll email you when it’s ready.</p></div></div>`;
  if (S.phase === 'live') return `<div class="meter live">${ORNAMENT}<div><h2>${S.opened ? 'You have a BUAI family' : 'Your matches are in'}</h2><p>${S.opened ? 'Set up a first coffee chat with them.' : 'See who your big and your littles are.'}</p><button class="btn light" ${S.opened ? 'data-a="go" data-h="matches">See my matches' : 'data-a="reveal">Open my matches'}</button></div></div>`;
  return `<div class="meter">${Arcade.meter(n, roster().length, g)}<div><h2>${left <= 0 ? 'The director is checking the matches' : `${left} more ${left === 1 ? 'sign-up' : 'sign-ups'} until matching`}</h2><p>${n} of ${roster().length} students are in. We’ll email you when your match is ready.</p></div></div>`;
}

// How it works: pick a possible big and see where the points come from.
// These four are only examples, so they aren't in the sample roster.
const DEMO = {
  little: { name: 'Emily Carter', year: 0, ind: ['Consulting', 'Healthcare'], role: ['Data science'], path: ['Research'], want: ['Class advice', 'Regular check-ins'] },
  bigs: [
    { id: 'james', name: 'James Miller', year: 2, ind: ['Healthcare', 'Consulting'], role: ['Data science'], path: ['PDP', 'Research', 'Clubs'], help: ['Class advice', 'Regular check-ins'] },
    { id: 'william', name: 'William Davis', year: 3, ind: ['Finance', 'Consulting', 'Aerospace'], role: ['Data science', 'Strategy'], path: ['PDP', 'Case competitions'], help: ['Recruiting help', 'Class advice', 'Interview practice'] },
    { id: 'sarah', name: 'Sarah Thompson', year: 2, ind: ['Consulting', 'Healthcare'], role: ['Marketing', 'Strategy'], path: ['PDP', 'Internship'], help: ['Recruiting help', 'Class advice', 'Resume feedback'] }
  ]
};
const parts = (a, b) => {
  const i = Match.both(a.ind, b.ind), r = Match.both(a.role, b.role), w = Match.needs(a, b), p = Match.both(a.path, b.path);
  const jobs = [...i, ...r].map(low), needs = list(w.map(low)), none = 'They don’t have any of these in common.';
  return [
    ['Career interests', (i.length ? 25 : 0) + (r.length ? 20 : 0), 45, jobs.length ? `They’re both interested in ${list(jobs)}.` : none],
    [`What ${first(a)} needs help with`, w.length > 1 ? 35 : w.length ? 22 : 0, 35, w.length ? `${first(b)} can help with ${needs}.` : none],
    ['What they’re doing at USC', p.length ? 20 : 0, 20, p.length ? `They’re both doing ${list(p.map(low))}.` : none]
  ];
};
// Each pair is joined by one line for everything they share, so a closer pair has more lines.
const ROW = 104, SPREAD = 13;
const strands = (from, to, n) => Array.from({ length: n }, (_, i) => {
  const bend = (i - (n - 1) / 2) * SPREAD;
  return `M0 ${from}C55 ${from + bend} 65 ${to + bend} 120 ${to}`;
});
const relay = () => {
  const me = DEMO.little, O = DEMO.bigs, pick = O.find(o => o.id === demo), T = O.length * ROW;
  const best = O.reduce((x, o) => Match.score(me, o) > Match.score(me, x) ? o : x);
  const lines = o => strands(T / 2, (O.indexOf(o) + .5) * ROW, Object.values(share(me, o)).flat().length);
  const rest = O.filter(o => o !== pick).flatMap(lines).map(d => `<path d="${d}"/>`).join('');
  const lit = lines(pick).map(d => `<path class="lit" d="${d}"/>`).join('') + lines(pick).map((d, i) => `<path class="pulse" style="--i:${i}" pathLength="1" d="${d}"/>`).join('');
  const ends = O.map(o => `<button data-a="demo" data-id="${o.id}" aria-pressed="${o === pick}">${face(o)}<span><span class="name">${esc(first(o))}</span><span class="note">${YEAR[o.year]}</span></span><strong class="num">${Match.score(me, o)}</strong></button>`).join('');
  const rows = parts(me, pick).map(([n, v, m, t]) => `<div><p><b>${n}</b><span>${v} of ${m}</span></p><i style="--v:${v / m}"></i><p class="note">${esc(t)}</p></div>`).join('');
  return `<div class="relay" style="--row:${ROW}px"><div class="hub">${face(me)}<div><p class="name">${first(me)}</p><p class="note">${YEAR[me.year]}</p></div></div><svg class="wires" viewBox="0 0 120 ${T}" style="height:${T}px" preserveAspectRatio="none" aria-hidden="true">${rest}${lit}</svg><div class="ends" role="group" aria-label="Possible bigs">${ends}</div></div><div class="parts" aria-live="polite"><p class="sum"><b class="num">${Match.score(me, pick)}</b> out of 100</p><p>${esc(first(best))} is the best fit of the three.</p>${rows}</div>`;
};

// The two students on the home page. They are only examples, so they aren't in the sample roster.
const EXAMPLE = {
  little: { name: 'Brandon Lee', year: 0, ind: ['Consulting', 'Healthcare'], role: ['Data science'], path: ['Research'] },
  big: { name: 'Kyle Williams', year: 2, ind: ['Healthcare', 'Consulting'], role: ['Data science'], path: ['PDP', 'Research'] }
};

// What a pair shares from the big and little question, worded for the year of each person.
const wantLine = (me, p, want) => {
  const t = list(want.map(low));
  if (!asksForHelp(me) && !asksForHelp(p)) return `You can both help a little with ${t}.`;
  if (me.year === p.year) return `You both want ${t}.`;
  return me.year > p.year ? `They want ${t}, and you can help.` : `You want ${t}, and they can help.`;
};

const V = {
  home: () => `<section class="hero"><img src="hero.webp" width="2048" height="768" alt="Brick campus buildings and a clock tower under an orange sunset sky" fetchpriority="high"><div class="say${firstLook ? ' flip-in' : ''}"><h1><span>Connect and find</span> <span>your BUAI family</span></h1><p>Tell us about yourself and we’ll match you with a big or little.</p><button class="btn" data-a="go" data-h="profile">Set up my profile</button></div></section>
<section class="wrap how">${LINES}<div class="cols"><div><h2>How it works</h2><a class="more" href="#how">See how matching works</a></div>
<article><h3 class="step">Fill out your profile</h3><p class="body">Choose your career interests and what you want to explore at USC. You can change your profile anytime. Then you can message other BUAI students and set up coffee chats right away.</p><div class="slot">${card(EXAMPLE.little, { still: true })}</div></article>
<article><h3 class="step">Get your match</h3><p class="body">When enough students have signed up, we match you with a big, a little or both, based on what you have in common. We’ll email you when we have your match.</p><div class="slot">${matchCard(EXAMPLE.little, EXAMPLE.big)}</div></article></div></section>`,

  how: () => `<div class="wrap page">${head('How matching works', 'We use maximum weight bipartite matching, solved with the Hungarian algorithm.')}
<section class="part lead"><h2>First, we see who fits together</h2><p>Your profile says what you’re interested in, what you’re doing at USC, and what you’re looking for or can help with. We compare it with everyone you could be matched with and give each pair a score out of 100.</p><p>Career interests count the most, at 45 points. What the little needs and the big can help with is worth 35. What you’re both doing at USC, like a PDP or research, is worth 20.</p><p>Try it: Emily is a freshman. Pick a big to see how well they fit.</p><div class="card demo" id="demo">${relay()}</div></section>
<section class="part split">${LINES}<div><h2>Then, we match everyone at once</h2><p>We can’t just give everyone their top score, because two people might fit best with the same big.</p><p>Say Ana and Eli both fit best with Chloe. If Ana gets Chloe, Eli ends up with Sam, and they only score 10. But Ana and Sam score 80. So we match Ana with Sam and Eli with Chloe. Ana still gets a great match, and Eli gets a much better one.</p></div><table class="card scores"><caption class="note">These are example scores. The outlined ones are the matches we’d choose.</caption><thead><tr><td></td><th scope="col">Chloe</th><th scope="col">Sam</th></tr></thead><tbody><tr><th scope="row">Ana</th><td class="num">90</td><td class="num on">80</td></tr><tr><th scope="row">Eli</th><td class="num on">70</td><td class="num">10</td></tr></tbody></table><p class="last-word">We do this for all of BUAI at the same time.</p></section>
<section class="part">${LINES}<h2>Questions you might have</h2><dl class="rules">${[['Can I choose my big or little?', 'No. We match you based on what you both put in your profiles, so you don’t pick a person. If there’s someone you’d like to meet, you can still set up a coffee chat with them.'], ['Could I end up without a match?', 'Not if you fill out your profile. If there aren’t enough bigs or littles to go around, some people will have two.'], ['What if I don’t fill out my profile?', 'You’ll need one to get matched. We’ll remind you before matching starts.'], ['Do my photo and LinkedIn matter?', 'Not for matching. They just help people get to know you.']].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></section></div>`,

  meet() {
    const me = P(ME), skip = S.opened || S.phase !== 'live' ? [] : [...mine().bigs, ...mine().littles].map(p => p.id);
    const L = ready().filter(p => p.id !== ME && !skip.includes(p.id) && (year < 0 || p.year === year) && (!tag || flat(allTags(p)).includes(tag))).sort((a, b) => full(a) - full(b) || (Match.score(me, b) - 8 * load(b)) - (Match.score(me, a) - 8 * load(a)));
    const filters = `<div class="filters"><div class="years" role="group" aria-label="Year">${['Everyone', ...YEARS].map((y, i) => `<button data-a="year" data-y="${i - 1}" aria-pressed="${year === i - 1}">${y}</button>`).join('')}</div><div class="pickone">${tag ? Tags.choice(tag, true, `data-a="filter" data-t="${tag}" aria-label="Remove the ${tag} filter"`) : ''}<button class="btn plain" id="filterBtn" data-a="filters" aria-expanded="${filterOpen}" aria-controls="interests">${tag ? 'Change filter' : 'Filter'}${icon('caret')}</button></div></div><div class="card interests" id="interests" ${filterOpen ? '' : 'hidden'}><dl class="rows">${[['Industry', 'ind'], ['Role', 'role'], ['USC path', 'path']].map(([t, k]) => `<div><dt class="label">${t}</dt><dd>${SET[k].map(t => Tags.choice(t, t === tag, `data-a="filter" data-t="${t}"`)).join('')}</dd></div>`).join('')}</dl></div>`;
    return `<section class="band"><div class="wrap two"><div><h1>Who do you want to meet?</h1><form class="find" id="ask">${icon('search')}<input id="q" aria-label="Describe who you want to meet" placeholder="Someone who’s interested in startups" value="${esc(draft)}" autocomplete="off"><button class="btn" ${busy ? 'disabled' : ''}>${busy ? 'Searching' : 'Search'}</button></form><div class="tries">${['Someone who studied abroad', 'Someone who interned in tech', 'Someone who’s in a consulting club'].map(t => `<button data-a="try" data-q="${t}">${t}</button>`).join('')}</div></div>${meter()}</div></section><div class="wrap results">${found
      ? `<div class="filters"><div><h2>${found.r.length ? 'Search results' : 'Nobody fits that yet'}</h2>${found.note ? `<p class="note">${esc(found.note)}</p>` : ''}</div><button class="btn plain" data-a="clear">Back to everyone</button></div><div class="grid">${found.r.map(r => card(P(r.id), { note: r.why })).join('')}</div>`
      : filters + (L.length ? `<div class="grid">${L.map(p => card(p)).join('')}</div>` : '<p class="empty">Nobody fits that yet. Try another year or interest.</p>')}</div>`;
  },

  matches() {
    if (S.phase !== 'live' || !hasMatch()) return `<section class="band tall"><div class="wrap two"><div><h1>We don’t have your match yet</h1><p class="note sub">You can meet people and set up coffee chats while you wait.</p><button class="btn light" data-a="go" data-h="meet">Meet people</button></div>${meter()}</div></section>`;
    if (!S.opened) return `<section class="band tall"><div class="wrap two"><div><h1>Ready to meet your match?</h1><p class="note sub">Open your invitations to find out who it is.</p></div>${meter()}</div></section>`;
    const m = mine(), me = P(ME);
    return `<div class="wrap page">${head('Your BUAI family', 'Say hello and set up a first coffee chat.', '<div class="acts"><a class="btn plain" href="#map">See the family map</a><button class="btn plain" data-a="reveal">Open the invitations again</button></div>')}<div class="grid kin">${[...m.bigs.map(p => [p, 'Your Big']), ...m.littles.map(p => [p, 'Your Little'])].map(([p, r]) => {
      const s = share(me, p), both = [...s.job, ...s.path];
      return `<article class="card">${who(p, `<h2 class="name">${esc(p.name)}</h2>`, r)}${tagRows(allTags(p))}<div class="about">${both.length ? `<p class="note">You both chose ${list(both)}</p>` : ''}<p id="why-${p.id}">${s.want.length ? wantLine(me, p, s.want) : both.length ? '' : 'You chose different things, so ask what they like about theirs.'}</p></div><div class="acts"><button class="btn" data-a="chat" data-id="${p.id}">Set up a coffee chat</button><button class="btn plain" data-a="msg" data-id="${p.id}">Message</button>${ai ? `<button class="btn text" data-a="more" data-id="${p.id}">What should we talk about?</button>` : ''}</div></article>`;
    }).join('')}</div></div>`;
  },

  chats() {
    const T = Object.keys(S.msgs), ST = { waiting: p => `Waiting for ${esc(first(p))} to answer`, booked: () => 'You both said yes', met: () => 'You met' };
    return `<div class="wrap page">${head('Coffee chats', S.chats.length ? '' : 'You don’t have any chats yet. Choose someone on the Meet page and we’ll suggest a time.', S.chats.length ? '' : '<button class="btn" data-a="go" data-h="meet">Meet people</button>')}
${S.chats.length ? `<ul class="card lines-list">${S.chats.map(c => { const p = P(c.id); return `<li>${face(p)}<div><h2 class="name">${esc(p.name)}</h2><p>${when(c.slot)}, ${c.zoom ? 'on Zoom' : esc(c.place)}</p><p class="note">${ST[c.st](p)}</p></div><div class="acts">${c.st === 'booked' ? `<button class="btn plain" data-a="met" data-id="${c.id}">We met</button>` : ''}${c.st !== 'met' ? `<button class="btn plain" data-a="cancel" data-id="${c.id}">Cancel</button>` : ''}</div></li>`; }).join('')}</ul>` : ''}
${T.length ? `<section class="part"><h2>Messages</h2><ul class="card lines-list">${T.map(id => { const p = P(id); return `<li>${face(p)}<div><h3 class="name">${esc(p.name)}</h3><p class="last">${esc(S.msgs[id].at(-1))}</p></div><div class="acts"><button class="btn plain" data-a="msg" data-id="${id}" aria-label="Open messages with ${esc(p.name)}">Open</button></div></li>`; }).join('')}</ul></section>` : ''}
<section class="part"><h2>When you’re free</h2><p class="note">Choose every time that works for you. We’ll suggest times you and the other person are both free.</p><table class="card free"><thead><tr><td></td>${DAYS.map(d => `<th scope="col">${d.slice(0, 3)}<span>${d.slice(5)}</span></th>`).join('')}</tr></thead><tbody>${TIMES.map((t, j) => `<tr><th scope="row">${t}</th>${DAYS.map((d, i) => { const on = S.free.includes(i + '-' + j); return `<td><button data-a="free" data-s="${i}-${j}" aria-pressed="${on}" aria-label="${d} at ${t}">${on ? 'Free' : ''}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></section></div>`;
  },

  profile() {
    const me = self(S.form);
    const field = (k, title, extra = '', bad = '') => `<fieldset id="g-${k}"><legend>${title}</legend>${extra}${err === k ? `<p class="err" role="alert">${bad}</p>` : ''}<div class="set">${choices(k)}</div></fieldset>`;
    return `<div class="wrap page">${head('Your profile', 'Change anything you like. Your matches are based on these tags.')}<div class="sides"><form class="card sheet" id="prof">${nameFields()}${emailField()}${yearField()}<div class="photo">${face(me, 'big')}<div><label for="photo">Add a photo of yourself</label><input type="file" id="photo" accept="image/*"></div></div>${field('ind', 'Industries', '<p class="note">Choose up to 3.</p>', 'Choose at least one industry or role.')}${field('role', 'Roles', '<p class="note">Choose up to 3.</p>')}${field('path', 'Your path at USC', '<p class="note">Choose up to 3. PDP is the Progressive Degree Program.</p>')}${asksForHelp(me) ? field('want', 'What do you want from a Big?', '<p class="note">Required. Choose up to 3. Only your matches and the director can see this.</p>', 'Choose at least one so we know who to look for.') : ''}${canHelp(me) ? field('help', 'What can you help a Little with?', '<p class="note">Optional. Choose up to 3. Only your matches and the director can see this.</p>') : ''}<label class="f" for="link">LinkedIn link</label><input id="link" type="url" placeholder="https://www.linkedin.com/in/" value="${esc(me.link)}"><p class="after"><button class="btn">${S.done ? 'Save profile' : 'Save and meet people'}</button></p></form><aside id="preview">${preview()}</aside></div></div>`;
  },

  // The family map draws itself. See map.js.
  map: () => `<div class="wrap page mappage">${canSeeMap() ? '<h1>Family map</h1><div id="mapHost"></div>' : head('Family map', 'You’ll see the families here after you run matching.')}</div>`,

  // Director page
  all() {
    const top = signupBar();
    if (S.phase === 'collect') return `${top}<div class="wrap page">${head('All matches', 'You’ll see every match here after you run matching.')}</div>`;
    const R = ready(), G = gaps(), needs = (id, need) => G.some(g => g.id === id && g.need === need), title = p => `${esc(p.name)}, ${YEAR[p.year].toLowerCase()}`;
    const student = p => `<th scope="row"><span class="name">${esc(p.name)}</span>${emailLine(p)}${flag(needs(p.id, 'little') && 'Needs a little')}</th>`;
    const matched = ({ x, i }) => { const l = P(x.l), b = P(x.b); return { name: l.name, row: `<tr>${student(l)}<td><select id="big-${i}" data-i="${i}" aria-label="Big for ${esc(l.name)}">${R.filter(q => q.year > l.year).map(q => `<option value="${q.id}" ${q.id === x.b ? 'selected' : ''}>${title(q)}</option>`).join('')}</select>${emailLine(b)}</td><td><b class="num">${Match.score(l, b)}</b></td></tr>` }; };
    // The best fits come first in this list.
    const unmatched = l => ({ name: l.name, row: `<tr>${student(l)}<td><select id="add-${l.id}" data-add="${l.id}" aria-label="Big for ${esc(l.name)}"><option value="">Choose a big</option>${Match.suggest(R, S.pairs, l.id, 'big', R.length).map(q => `<option value="${q.id}">${title(q)}</option>`).join('')}</select>${flag('Needs a big')}</td><td></td></tr>` });
    const table = y => [...S.pairs.map((x, i) => ({ x, i })).filter(o => P(o.x.l).year === y).map(matched), ...R.filter(p => p.year === y && needs(p.id, 'big')).map(unmatched)].sort((a, b) => a.name.localeCompare(b.name)).map(r => r.row).join('');
    const seniors = R.filter(p => p.year === 3 && needs(p.id, 'little'));
    return `${top}<div class="wrap page">${head('All matches', 'To move someone, choose a different big.', undoBtn())}${[0, 1, 2].map(y => `<section class="part"><h2>${YEARS[y]} and their bigs</h2><table class="card table all"><thead><tr><th scope="col">Little</th><th scope="col">Big</th><th scope="col">Score</th></tr></thead><tbody>${table(y)}</tbody></table></section>`).join('')}${seniors.length ? `<section class="part"><h2>Seniors</h2><p class="note">To give a senior a little, choose them as someone’s big.</p><table class="card table all"><tbody>${seniors.map(p => `<tr>${student(p)}</tr>`).join('')}</tbody></table></section>` : ''}</div>`;
  }
};
const flag = t => t ? `<p class="flag">${t}</p>` : '';

// The bar at the top of the director's main page: who has signed up, a reminder for the rest, and the next step.
function signupBar() {
  const n = ready().length, all = roster().length, left = waiting().length, g = goal(), early = S.phase === 'collect' && n < g;
  const next = { collect: `<button class="btn light" data-a="run" ${early ? 'disabled aria-describedby="barNote"' : ''}>Run matching</button>`, review: '<button class="btn light" data-a="release">Send match reveal</button>', live: '' }[S.phase];
  const note = early ? `You can run matching once ${g} have signed up.` : S.phase === 'live' ? 'The match reveal has been sent.' : '';
  return `<section class="band bar" aria-label="Sign-ups and matching"><div class="wrap"><div><p class="count"><b class="num">${n} of ${all}</b> students have signed up</p>${note ? `<p class="note" id="barNote">${note}</p>` : ''}</div><div class="acts">${next}${left ? `<button class="btn clear" data-a="remind">${S.reminded ? 'Send another reminder' : `Email a reminder to ${left}`}</button>` : ''}<button class="btn clear" data-a="roster">Upload roster</button></div></div></section>`;
}

// Dialogs
const modal = html => { $('#dlgIn').innerHTML = html; if (!$('#dlg').open) $('#dlg').showModal(); $('#dlg').scrollTop = 0; };
const CLOSE = t => `<button class="btn text" data-a="close">${t}</button>`;
const inCommon = (a, b) => { const s = share(a, b); return [...s.job, ...s.path]; };
const reachOut = p => `<button class="btn" data-a="chat" data-id="${p.id}" ${full(p) ? 'disabled' : ''}>${full(p) ? 'Fully booked this month' : 'Set up a coffee chat'}</button><button class="btn plain" data-a="msg" data-id="${p.id}">Message</button>`;
// The card beside the family map. Only the director sees an email address there.
function mapCard(p, model) {
  const { bigs, littles } = model.kin(p.id), dir = S.role === 'director', self = !dir && p.id === ME;
  const kin = (title, ids) => ids.length ? `<div><dt class="label">${title}</dt><dd>${ids.map(id => `<a href="#student-${model.slugs[id]}">${esc(P(id).name)}</a>`).join('')}</dd></div>` : '';
  const c = dir || self ? [] : inCommon(P(ME), p);
  return `${who(p, `<h2 class="name">${esc(p.name)}</h2>`, self ? 'You' : '')}${dir ? emailLine(p) : ''}<dl class="kinfolk">${kin(bigs.length > 1 ? 'Bigs' : 'Big', bigs)}${kin(littles.length > 1 ? 'Littles' : 'Little', littles)}</dl>${tagRows(allTags(p))}${c.length ? `<p class="note both">You both chose ${esc(list(c))}</p>` : ''}${self ? '' : `<div class="acts">${dir ? `<button class="btn" data-a="email" data-id="${p.id}">Email ${esc(first(p))}</button>` : reachOut(p)}</div>`}`;
}
function show(p) {
  const c = inCommon(P(ME), p);
  modal(`${who(p, `<h2 class="name" id="dlgT">${esc(p.name)}</h2>`)}${tagRows(allTags(p))}${c.length ? `<p class="note">You both chose ${esc(list(c))}</p>` : ''}<div class="acts">${reachOut(p)}${CLOSE('Close')}</div>`);
}
function sched() {
  const p = P(plan.id), o = options(plan.id), s = o[plan.n % Math.max(1, o.length)]; plan.slot = s; plan.place = PLACES[(seed(plan.id) + plan.n) % 3];
  modal(`<h2 id="dlgT">Coffee with ${esc(first(p))}</h2>${s ? `<div class="set mode"><button class="choice" data-a="mode" data-z="" aria-pressed="${!plan.zoom}">In person</button><button class="choice" data-a="mode" data-z="1" aria-pressed="${plan.zoom}">Zoom</button></div><div class="slottime">${LINES}<strong>${when(s)}</strong><p class="note">${plan.zoom ? 'We’ll send a link when you’ve both said yes' : plan.place}</p>${LINES}</div><label class="f" for="note">Add a note</label><input id="note" maxlength="200" value="${esc(plan.note)}" placeholder="Hi ${esc(first(p))}, want to get coffee?"><div class="acts"><button class="btn" data-a="confirm">Send invite</button>${o.length > 1 ? '<button class="btn plain" data-a="next">Suggest another time</button>' : ''}${CLOSE('Cancel')}</div>` : `<p>You two aren’t free at the same time that week. Add more times and we’ll check again.</p><div class="acts"><button class="btn" data-a="times">Add free times</button>${CLOSE('Cancel')}</div>`}`);
}
function thread(id) {
  const p = P(id), L = S.msgs[id] || [];
  modal(`<h2 id="dlgT">Message ${esc(first(p))}</h2>${L.length ? `<div class="talk">${L.map(m => `<p class="me">${esc(m)}</p>`).join('')}</div>` : ''}<form class="send" id="msgForm" data-id="${id}"><input id="m" aria-label="Your message" maxlength="600" autocomplete="off" placeholder="Hi ${esc(first(p))}, I’m ${esc(first(P(ME)))}"><button class="btn">Send</button></form>${CLOSE('Close')}`);
  $('#m').focus();
}
const releaseBox = () => modal(`<h2 id="dlgT">Send the match reveal to ${new Set(S.pairs.flatMap(x => [x.l, x.b])).size} students?</h2>${needNote()}<div class="mail"><dl><dt class="label">To</dt><dd>Everyone who has a match</dd><dt class="label">Subject</dt><dd>Your BUAI match is ready</dd></dl><div><p>Hi there,</p><p>We have your BUAI match. Open BUAI Connect to see who it is and what you have in common.</p><p>Then set up your first coffee chat. We’ll suggest a time that works for you both.</p><p><b>Open my matches</b></p></div></div><div class="acts"><button class="btn" data-a="sendReveal">Send match reveal</button>${CLOSE('Cancel')}</div>`);
const needNote = () => { const n = new Set(gaps().map(g => g.id)).size; return n ? `<p class="flag">${n} ${n === 1 ? 'student still needs' : 'students still need'} a big or a little.</p>` : ''; };
const rosterBox = () => modal(`<h2 id="dlgT">Upload the BUAI roster</h2><p>Use a CSV file with one student on each line: a name, a comma and a year. For example: Alex Kim, Freshman. We’ll add anyone new. They get matched once they finish a profile.</p><label class="f" for="csv">Roster file</label><input type="file" id="csv" accept=".csv,text/csv,text/plain">${CLOSE('Cancel')}`);
// The reveal: each match is a folded invitation that opens like a pair of doors.
function reveal() {
  const m = mine(), L = [...m.bigs.map(p => [p, 'Your Big']), ...m.littles.map(p => [p, 'Your Little'])];
  $('#revIn').innerHTML = `<h1 id="revT">Meet your BUAI family</h1><p class="note">Choose an invitation to open it.</p><div class="flips">${L.map(([p, r]) => `<button class="flip" data-a="flip" data-id="${p.id}"><span class="invite"><span class="inside who-in" aria-hidden="true">${ORNAMENT}<span class="note">${r}</span>${face(p, 'big')}<span class="name">${esc(p.name)}</span><span class="note">${classLine(p)}</span></span><i class="leaf a">${Arcade.cover()}</i><i class="leaf b">${Arcade.cover()}</i></span><span class="lab">Open ${low(r)}</span></button>`).join('')}</div><button class="btn" data-a="done" id="revDone" hidden>See what you have in common</button>`;
  $('#reveal').showModal();
}
