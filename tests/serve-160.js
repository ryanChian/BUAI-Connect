// Opens the site with the 160 made-up test students instead of the usual sample. Run with: node tests/serve-160.js
// Then go to http://localhost:8160. It has its own address, so it can't touch anything saved on the normal site.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const SITE = path.join(__dirname, '../site'), PORT = 8160;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
// Fills in for students.js, and adds a few second bigs after matching so dashed lines can be checked.
const swap = () => `${fs.readFileSync(path.join(__dirname, 'students-160.js'), 'utf8')}
window.STUDENTS = TEST_160.list;
const plainMatch = Match.match;
Match.match = people => people.length >= TEST_160.list.length ? TEST_160.withSecondBigs(plainMatch(people)) : plainMatch(people);`;

http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname), file = path.join(SITE, name === '/' ? 'index.html' : name);
  if (!file.startsWith(SITE + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(name === '/students.js' ? swap() : fs.readFileSync(file));
}).listen(PORT, '127.0.0.1', () => console.log(`160 test students: http://localhost:${PORT}`));
