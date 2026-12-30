// The How it works page: its exact text, and that the Emily example shows the scores match.js gives.
const fs = require('fs'), path = require('path'), assert = require('assert');
const Match = require('../site/match.js'), { list: STUDENTS } = require('../site/students.js');
const src = ['tags', 'arcade', 'core', 'views'].map(f => fs.readFileSync(path.join(__dirname, `../site/${f}.js`), 'utf8')).join('\n');
const page = new Function('Match', 'STUDENTS', src + ';return { how: () => V.how(), parts, relay, pick: id => { demo = id; }, DEMO };')(Match, STUDENTS);
const text = html => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '\n').replace(/&#39;|’/g, "'").replace(/\s+/g, ' ').trim();

const BEFORE_EXAMPLE = `How matching works
We use maximum weight bipartite matching, solved with the Hungarian algorithm.
First, we see who fits together
Your profile says what you're interested in, what you're doing at USC, and what you're looking for or can help with. We compare it with everyone you could be matched with and give each pair a score out of 100.
Career interests count the most, at 45 points. What the little needs and the big can help with is worth 35. What you're both doing at USC, like a PDP or research, is worth 20.
Try it: Emily is a freshman. Pick a big to see how well they fit.`;
const AFTER_EXAMPLE = `Then, we match everyone at once
We can't just give everyone their top score, because two people might fit best with the same big.
Say Ana and Eli both fit best with Chloe. If Ana gets Chloe, Eli ends up with Sam, and they only score 10. But Ana and Sam score 80. So we match Ana with Sam and Eli with Chloe. Ana still gets a great match, and Eli gets a much better one.
These are example scores. The outlined ones are the matches we'd choose.
Chloe Sam Ana 90 80 Eli 70 10
We do this for all of BUAI at the same time.
Questions you might have
Can I choose my big or little?
No. We match you based on what you both put in your profiles, so you don't pick a person. If there's someone you'd like to meet, you can still set up a coffee chat with them.
Could I end up without a match?
Not if you fill out your profile. If there aren't enough bigs or littles to go around, some people will have two.
What if I don't fill out my profile?
You'll need one to get matched. We'll remind you before matching starts.
Do my photo and LinkedIn matter?
Not for matching. They just help people get to know you.`;

// The page holds the agreed text and nothing else.
assert.equal(text(page.how()), text([BEFORE_EXAMPLE, page.relay(), AFTER_EXAMPLE].join(' ')));

const { little: me, bigs } = page.DEMO, by = id => bigs.find(p => p.id === id);
const best = [...bigs].sort((a, b) => Match.score(me, b) - Match.score(me, a))[0];
const LABELS = ['Career interests', 'What Emily needs help with', "What they're doing at USC"];
const LINES = {
  james: ["They're both interested in consulting, healthcare and data science.", 'James can help with class advice and regular check-ins.', "They're both doing research."],
  william: ["They're both interested in consulting and data science.", 'William can help with class advice.', "They don't have any of these in common."],
  sarah: ["They're both interested in consulting and healthcare.", 'Sarah can help with class advice.', "They don't have any of these in common."]
};
for (const { id } of bigs) {
  const rows = page.parts(me, by(id)), total = Match.score(me, by(id));
  assert.equal(rows.reduce((s, r) => s + r[1], 0), total, `${id}: the three parts add up to the score`);
  assert.deepEqual(rows.map(r => r[2]), [Match.WEIGHTS.career, Match.WEIGHTS.want, Match.WEIGHTS.path]);
  page.pick(id);
  const shown = text(page.relay());
  assert(shown.includes(`${total} out of 100 ${best.name.split(' ')[0]} is the best fit of the three.`), `${id}: total and best fit`);
  assert(by(id).year >= 2, `${id}: only juniors and seniors say what they can help with`);
  const shared = ['ind', 'role', 'want', 'path'].reduce((n, k) => n + Match.both(me[k], by(id)[k]).length, 0);
  assert.equal(page.relay().match(/class="lit"/g).length, shared, `${id}: one line for each thing they share`);
  rows.forEach((r, i) => assert(shown.includes(`${LABELS[i]} ${r[1]} of ${r[2]} ${LINES[id][i]}`), `${id}: ${LABELS[i]}`));
  console.log(`How it works, Emily and ${id}: ${total} = ${rows.map(r => r[1]).join(' + ')}`);
}
