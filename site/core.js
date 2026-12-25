// The app's data, saved state and small helpers. views.js draws pages from these; app.js handles actions.
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const YEAR = ['Freshman', 'Sophomore', 'Junior', 'Senior'], YEARS = ['Freshmen', 'Sophomores', 'Juniors', 'Seniors'], CLASS_OF = [2030, 2029, 2028, 2027];
const SET = {
  ind: Tags.inGroup('ind'), role: Tags.inGroup('role'), path: Tags.inGroup('path'),
  want: ['Recruiting help', 'Class advice', 'A friend in BUAI', 'Regular check-ins']
};
const CAP = 4, GOAL = 28, ME = 'maya', KEY = 'buai-connect-2';
const DAYS = ['Mon, Feb 1', 'Tue, Feb 2', 'Wed, Feb 3', 'Thu, Feb 4', 'Fri, Feb 5'], TIMES = ['10 am', '12 pm', '2 pm', '4 pm', '6 pm'], PLACES = ['Tutor Campus Center', 'Leavey Library', 'Fertitta Hall'];
const QS = [
  'What kind of work might you want to do after BUAI? A guess is fine.',
  'Are you doing anything besides your major, or do you want to? For example: a minor, research, study abroad or a PDP (Progressive Degree Program).',
  'What do you want from a big or a little? For example: recruiting help, class advice, a friend in BUAI or regular check-ins.'
];
const fresh = () => ({
  role: 'student', done: false, me: { ind: [], role: [], path: [], want: [], link: '', photo: '', email: '' },
  in: STUDENTS.filter(s => s.early).map(s => s.id), extra: [], phase: 'collect', pairs: [], kept: [], undo: [], flipped: [], opened: false,
  free: ['0-2', '1-1', '1-3', '2-2', '3-3', '4-1'], chats: [], msgs: {}, talk: [], chatting: false, reminded: false
});
let err = '', S = fresh(), year = -1, tag = '', filterOpen = false, found = null, busy = false, ai = null, draft = '', pickNode = '', demo = 'arjun', plan = null, emailDraft = null, firstLook = true;

const roster = () => [...STUDENTS.map(p => p.id === ME ? { ...p, ...S.me } : p), ...MISSING, ...S.extra];
const P = id => roster().find(p => p.id === id);
const filled = p => p.id === ME ? S.done : S.in.includes(p.id);
const isUscEmail = t => /^[^\s@]+@usc\.edu$/i.test(t || '');
// Invented addresses for the sample students. Emails are shown on the director's pages only.
const sampleEmail = p => `${p.name.toLowerCase().replace(/[^a-z]+/g, '.')}.sample@usc.edu`;
const emailOf = p => p.id === ME ? S.me.email || (S.done ? '' : sampleEmail(p)) : S.extra.some(x => x.id === p.id) ? '' : sampleEmail(p);
const ready = () => roster().filter(filled);
const goal = () => Math.round(roster().length * GOAL / 33);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const load = p => p.chats + S.chats.filter(c => c.id === p.id && c.st !== 'met').length, full = p => load(p) >= CAP;
const mine = () => ({ bigs: S.pairs.filter(x => x.l === ME).map(x => P(x.b)), littles: S.pairs.filter(x => x.b === ME).map(x => P(x.l)) });

const first = p => p.name.split(' ')[0], seed = id => [...id].reduce((a, c) => (a * 31 + c.charCodeAt()) >>> 0, 7);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const low = t => t === 'PDP' ? t : t === 'A friend in BUAI' ? 'a friend in BUAI' : t === 'Founder' ? 'starting a company' : t.toLowerCase();
const initials = p => p.name.split(' ').map(w => w[0]).slice(0, 2).join('');
const classLine = p => `${YEAR[p.year]}, class of ${CLASS_OF[p.year]}`;
const when = s => { const [i, j] = s.split('-'); return `${DAYS[i]} at ${TIMES[j]}`; };
// Cards show up to four tags: an industry, a role, a USC path and one more.
const cardTags = p => ({ ind: p.ind.slice(0, 2), role: p.role.slice(0, p.ind[1] ? 1 : 2), path: p.path.slice(0, 1) });
const allTags = p => ({ ind: p.ind, role: p.role, path: p.path });
const flat = g => [...g.ind, ...g.role, ...g.path];
const share = (a, b) => ({ job: [...Match.both(a.ind, b.ind), ...Match.both(a.role, b.role)], path: Match.both(a.path, b.path), want: Match.both(a.want, b.want) });

// The toast sits in the browser's top layer, so it stays readable over an open dialog.
const toast = t => {
  const e = $('#toast'); e.textContent = t;
  if (e.matches(':popover-open')) e.hidePopover();
  e.showPopover(); clearTimeout(toast.t); toast.t = setTimeout(() => e.matches(':popover-open') && e.hidePopover(), 3800);
};
