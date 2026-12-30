// 160 made-up students, 40 in each class, for testing the family map at full size. The normal site never loads this file.
// The same list comes out every time, so tests and screenshots can be compared.
(function (root) {
  const FIRST = 'Ada,Adam,Alina,Amir,Anya,Asher,Aria,Beau,Bianca,Caleb,Camila,Carmen,Cole,Dalia,Dante,Delia,Dina,Eden,Elena,Elias,Emi,Enzo,Esme,Ezra,Farah,Felix,Fiona,Gabe,Gia,Gwen,Hugo,Ida,Ines,Iris,Ivan,Jada,Jasper,Joel,Jun,Kira,Lara,Layla,Liam,Lila,Lucia,Luca,Mara,Mateo,Mila,Milo,Mona,Nadia,Naomi,Nate,Noor,Otis,Owen,Paloma,Pia,Quinn,Ravi,Remy,Rosa,Ruby,Sana,Seth,Simone,Stella,Tariq,Tara,Uma,Vera,Victor,Wren,Xavier,Yara,Zane,Zoe,Christopher,Alexandria'.split(',');
  const LAST = 'Abbott,Banerjee,Castillo,Dvorak,Eriksen,Farouk,Gallo,Hashimoto,Ibarra,Jensen,Kowalski,Lindqvist,Mbeki,Navarro,Oduya,Pereira,Quigley,Rosenthal,Santos,Takeda,Ueda,Varga,Winslow,Yilmaz,Zamora'.split(',');
  const IND = ['Tech', 'Finance', 'Consulting', 'Healthcare', 'Entertainment', 'Media', 'Startups', 'Biotech', 'Energy', 'Retail', 'Sports', 'Gaming'];
  const ROLE = ['Data science', 'Software', 'Product', 'Marketing', 'Strategy', 'Founder', 'Investing', 'Operations', 'Sales', 'Machine learning'];
  const PATH = ['PDP', 'Research', 'Study abroad', 'Clubs', 'Internship', 'Hackathons', 'Minor', 'Volunteering', 'Case competitions'];
  const WANT = ['Recruiting help', 'Class advice', 'A friend in BUAI', 'Regular check-ins', 'Resume feedback', 'Interview practice', 'Club advice'];
  let seed = 20261229;
  const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (from, n) => from.map(t => [random(), t]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  const some = max => 1 + Math.floor(random() * max);
  const answers = year => ({ want: year < 2 ? pick(WANT, 1 + some(2)) : [], help: year > 0 ? pick(WANT, 1 + some(2)) : [] });
  const list = Array.from({ length: 160 }, (_, i) => ({
    id: 't' + i, name: `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length]}`, year: i % 4,
    ind: pick(IND, some(3)), role: pick(ROLE, some(2)), path: pick(PATH, some(2)), ...answers(i % 4), chats: Math.floor(random() * 4), early: true
  }));
  // Second bigs, added on top of the matches. One stays inside the family, the others join two families.
  function withSecondBigs(pairs) {
    const bigOf = id => pairs.find(x => x.l === id)?.b, year = id => list.find(p => p.id === id).year;
    const fresh = list.filter(p => p.year === 0).map(p => p.id), seniors = list.filter(p => p.year === 3).map(p => p.id);
    const topOf = id => bigOf(id) ? topOf(bigOf(id)) : id;
    const inside = fresh.find(id => year(topOf(id)) === 3 && bigOf(id) !== topOf(id));
    const others = fresh.filter(id => id !== inside).slice(0, 6);
    return [...pairs, { l: inside, b: topOf(inside) }, ...others.map((l, i) => ({ l, b: seniors.filter(s => s !== topOf(l))[i % 4] }))];
  }
  const api = { list, withSecondBigs };
  if (typeof module !== 'undefined') module.exports = api; else root.TEST_160 = api;
})(this);
