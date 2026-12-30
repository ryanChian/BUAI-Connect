// The app's data, saved state and small helpers. views.js draws pages from these; app.js handles actions.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const YEAR = ['Freshman', 'Sophomore', 'Junior', 'Senior'], YEARS = ['Freshmen', 'Sophomores', 'Juniors', 'Seniors'], CLASS_OF = [2030, 2029, 2028, 2027];
const WANTS = ['Recruiting help', 'Class advice', 'A friend in BUAI', 'Regular check-ins', 'Resume feedback', 'Interview practice', 'Club advice', 'A study partner', 'Help settling in at USC'];
const SET = {
  ind: Tags.inGroup('ind'), role: Tags.inGroup('role'), path: Tags.inGroup('path'),
  // The same choices answer two questions, saved apart: what you want from a big, and what you can help a little with.
  want: WANTS, help: WANTS
};
// A student can pick up to PICKS choices in each group of the profile form.
const PICKS = 3;
const CAP = 4, GOAL = 28, ME = 'me', KEY = 'buai-connect-4';
const DAYS = ['Mon, Feb 1', 'Tue, Feb 2', 'Wed, Feb 3', 'Thu, Feb 4', 'Fri, Feb 5'], TIMES = ['10 am', '12 pm', '2 pm', '4 pm', '6 pm'], PLACES = ['Tutor Campus Center', 'Leavey Library', 'Fertitta Hall'];
const WHO = { firstName: '', lastName: '', preferredName: '', year: null };
// S.form holds the name and year as they are typed. They move to S.me when the profile is saved.
const fresh = () => ({
  role: 'student', done: false, form: { ...WHO }, me: { ...WHO, ind: [], role: [], path: [], want: [], help: [], link: '', photo: '', email: '' },
  in: STUDENTS.filter(s => s.early).map(s => s.id), extra: [], phase: 'collect', pairs: [], undo: [], opened: false,
  free: ['0-2', '1-1', '1-3', '2-2', '3-3', '4-1'], chats: [], msgs: {}, reminded: false
});
let err = '', S = fresh(), year = -1, tag = '', filterOpen = false, found = null, busy = false, ai = null, draft = '', demo = 'james', plan = null, emailDraft = null, firstLook = true;

// Freshmen and sophomores are asked what they want from a big. Everyone but freshmen is asked what they can help a little with.
const asksForHelp = p => p.year !== null && p.year < 2, canHelp = p => p.year > 0;
// The person using the site. They join the roster once they save a profile.
const self = (who = S.me) => {
  const called = (who.preferredName || who.firstName).trim(), me = { ...S.me, ...who };
  return { ...me, id: ME, chats: 0, called, name: `${called} ${who.lastName.trim()}`.trim(), want: asksForHelp(me) ? me.want : [], help: canHelp(me) ? me.help : [] };
};
const roster = () => [...(S.done ? [self()] : []), ...STUDENTS, ...S.extra];
const P = id => id === ME ? self() : roster().find(p => p.id === id);
const filled = p => p.id === ME ? S.done : S.in.includes(p.id);
const isUscEmail = t => /^[^\s@]+@usc\.edu$/i.test(t || '');
// Invented addresses for the sample students. Emails are shown on the director's pages only.
const sampleEmail = p => `${p.name.toLowerCase().replace(/[^a-z]+/g, '.')}.sample@usc.edu`;
const emailOf = p => p.id === ME ? S.me.email : S.extra.some(x => x.id === p.id) ? '' : sampleEmail(p);
// Only students with a finished profile are matched, shown on Meet or put on the family map.
const ready = () => roster().filter(filled);
const goal = () => Math.round(roster().length * GOAL / 33);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const load = p => p.chats + S.chats.filter(c => c.id === p.id && c.st !== 'met').length, full = p => load(p) >= CAP;
const waiting = () => roster().filter(p => !filled(p));
const gaps = () => Match.gaps(ready(), S.pairs);
const hasMatch = () => S.pairs.some(x => x.l === ME || x.b === ME);
// The director sees the map once matching has run. Students see it after match day, once they've opened their invitations.
const canSeeMap = () => S.role === 'director' ? S.phase !== 'collect' : S.done && S.phase === 'live' && (S.opened || !hasMatch());
const mine = () => ({ bigs: S.pairs.filter(x => x.l === ME).map(x => P(x.b)), littles: S.pairs.filter(x => x.b === ME).map(x => P(x.l)) });

const first = p => p.called || p.name.split(' ')[0], seed = id => [...id].reduce((a, c) => (a * 31 + c.charCodeAt()) >>> 0, 7);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const low = t => t[0].toLowerCase() + t.slice(1);
const initials = p => p.name.split(' ').map(w => w[0]).slice(0, 2).join('');
const classLine = p => p.year === null ? '' : `${YEAR[p.year]}, class of ${CLASS_OF[p.year]}`;
const when = s => { const [i, j] = s.split('-'); return `${DAYS[i]} at ${TIMES[j]}`; };
// Cards show up to four tags: an industry, a role, a USC path and one more.
const cardTags = p => ({ ind: p.ind.slice(0, 2), role: p.role.slice(0, p.ind[1] ? 1 : 2), path: p.path.slice(0, 1) });
const allTags = p => ({ ind: p.ind, role: p.role, path: p.path });
const flat = g => [...g.ind, ...g.role, ...g.path];
const share = (a, b) => ({ job: [...Match.both(a.ind, b.ind), ...Match.both(a.role, b.role)], path: Match.both(a.path, b.path), want: Match.needs(a, b) });

// The toast sits in the browser's top layer, so it stays readable over an open dialog.
const toast = t => {
  const e = $('#toast'); e.textContent = t;
  if (e.matches(':popover-open')) e.hidePopover();
  e.showPopover(); clearTimeout(toast.t); toast.t = setTimeout(() => e.matches(':popover-open') && e.hidePopover(), 3800);
};
