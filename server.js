/* server.js – server kelas BONDWISE (Node.js, tanpa library tambahan).
   Jalankan:  node server.js   lalu buka http://localhost:3000
   Siswa di Wi-Fi yang sama membuka http://<alamat-IP-laptop-guru>:3000 */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DbCore = require('./js/dbcore.js');

const ROOT = __dirname, PORT = +process.env.PORT || 3000;
const DB_FILE = process.env.BONDWISE_DB || path.join(ROOT, 'data', 'bondwise-db.json');
let db = DbCore.emptyDb();
try { db = Object.assign(DbCore.emptyDb(), JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); } catch {}
const core = DbCore.create(db, {
  hash: (pin, salt) => crypto.createHash('sha256').update(salt + ':' + pin).digest('hex'),
  randInt: n => crypto.randomInt(n),
  teacherSecret: process.env.BONDWISE_TEACHER_CODE || ''   // opsional: batasi pembuatan akun guru baru
});

let timer = null;
function save() {
  clearTimeout(timer);
  timer = setTimeout(() => { fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    const tmp = DB_FILE + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, DB_FILE); }, 150);
}
const READ_ONLY = new Set(['ping', 'classPublic', 'listClasses', 'getClass', 'leaderboard']);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const send = (res, code, body, type = 'application/json; charset=utf-8') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };

const server = http.createServer((req, res) => {
  let url; try { url = decodeURIComponent((req.url || '/').split('?')[0]); } catch { return send(res, 400, 'Bad request', 'text/plain'); }
  if (req.method === 'POST' && url.startsWith('/api/')) {
    let body = ''; req.on('data', c => { body += c; if (body.length > 1.5e6) req.destroy(); });
    req.on('end', () => {
      let params = {}; try { params = JSON.parse(body || '{}'); } catch {}
      const op = url.slice(5);
      if (!Object.prototype.hasOwnProperty.call(core.ops, op)) return send(res, 404, JSON.stringify({ ok: false, error: 'Operasi tidak dikenal.' }));
      let out; try { out = core.ops[op](params); } catch (e) { out = { ok: false, error: 'Terjadi kesalahan di server.' }; }
      if (op === 'ping') out.server = true;
      if (!READ_ONLY.has(op)) save();
      send(res, 200, JSON.stringify(out));
    });
    return;
  }
  const rel = url === '/' ? '/index.html' : url;
  const file = path.join(ROOT, rel);
  const allowed = rel === '/index.html' || /^\/(css|js)\//.test(rel);
  if (!allowed || !file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, 'Tidak ditemukan', 'text/plain; charset=utf-8');
  send(res, 200, fs.readFileSync(file), TYPES[path.extname(file)] || 'application/octet-stream');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\nBONDWISE berjalan.\n  Di laptop ini : http://localhost:' + PORT);
  Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal)
    .forEach(i => console.log('  Untuk siswa   : http://' + i.address + ':' + PORT + '   (Wi-Fi yang sama)'));
  console.log('  Data kelas    : ' + DB_FILE + '\n  Hentikan      : tekan Ctrl+C\n');
});
