// What a little wants against what a big can help with. Freshmen say what they want, sophomores answer both questions, juniors and seniors say what they can help with.
const assert = require('assert');
const Match = require('../site/match.js'), { list } = require('../site/students.js'), { list: big } = require('./students-160.js');
const person = (year, want, help) => ({ id: 'p' + year, year, ind: [], role: [], path: [], want, help });
const A = 'Class advice', B = 'Club advice', C = 'Resume feedback';
const check = (name, a, b, items, points) => {
  assert.deepEqual(Match.needs(a, b), items, name);
  assert.equal(Match.score(a, b), points, name);
  assert.equal(Match.score(b, a), points, `${name}, the other way round`);
};
check('a sophomore big gets no points for wanting the same help', person(0, [A, B], []), person(1, [A, B], [C]), [], 0);
check('a sophomore big gets points for what they can help with', person(0, [A, B], []), person(1, [C], [A]), [A], 22);
check('two things in common are worth the full 35', person(0, [A, B], []), person(1, [], [A, B]), [A, B], 35);
check('a sophomore little is matched on what they want', person(1, [A], [B]), person(2, [], [A, B]), [A], 22);
check('a sophomore big who skips the question gets no points', person(0, [A], []), person(1, [A], []), [], 0);
check('two sophomores are compared on what they both want', person(1, [A], [B]), person(1, [A], [B]), [A], 22);
check('a junior and a senior are compared on what both can help with', person(2, [], [A]), person(3, [], [A, C]), [A], 22);
for (const p of [...list, ...big]) {
  assert.equal(p.want.length > 0, p.year < 2, `${p.id}: only freshmen and sophomores say what they want`);
  assert.equal(p.help.length > 0, p.year > 0, `${p.id}: everyone but freshmen says what they can help with`);
  assert(p.help.length <= 3 && p.want.length <= 3, `${p.id}: up to 3 choices`);
}
// The sentence on a match, and which answers count once someone's year is set.
const src = ['tags', 'arcade', 'core', 'views'].map(f => require('fs').readFileSync(require('path').join(__dirname, `../site/${f}.js`), 'utf8')).join('\n');
const { wantLine, self } = new Function('Match', 'STUDENTS', src + ';return { wantLine, self };')(Match, list);
const says = (me, them) => wantLine({ year: me }, { year: them }, [A]);
for (const [me, them] of [[0, 1], [0, 3], [1, 2]]) assert.equal(says(me, them), 'You want class advice, and they can help.');
for (const [me, them] of [[1, 0], [3, 0], [2, 1]]) assert.equal(says(me, them), 'They want class advice, and you can help.');
for (const year of [0, 1]) assert.equal(says(year, year), 'You both want class advice.');
for (const [me, them] of [[2, 2], [2, 3], [3, 2]]) assert.equal(says(me, them), 'You can both help a little with class advice.');
[[null, 0, 0], [0, 1, 0], [1, 1, 1], [2, 0, 1], [3, 0, 1]].forEach(([year, wants, helps]) => {
  const me = self({ firstName: 'Jo', lastName: 'Lee', preferredName: '', year, want: [A], help: [B] });
  assert.deepEqual([me.want.length, me.help.length], [wants, helps], `year ${year}: only the answers for that year count`);
});
console.log('want and help checks passed');
