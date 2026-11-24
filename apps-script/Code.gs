/* BONDWISE – Google Apps Script. Tempel SELURUH isi berkas ini ke Code.gs (lihat PANDUAN-PUBLIKASI.md).
   Bagian pertama adalah js/dbcore.js (logika kelas), bagian kedua penyimpanan Google Drive. */

/* dbcore.js – logika data kelas (guru, kelas, siswa, hasil, peringkat).
   Satu kode, dua tempat pakai: browser (mode perangkat ini) dan server.js (mode server). */
(function (g) {
  const MIS = ['ion', 'kovalen', 'logam', 'boss'], MODES = ['bank', 'random', 'custom'], SRC = ['ion', 'kovalen', 'logam'];
  const CODE_SET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const now = () => Date.now(), norm = s => String(s == null ? '' : s).trim().replace(/\s+/g, ' '), key = s => norm(s).toLowerCase();
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
  const emptyDb = () => ({ teachers: {}, classes: {}, tokens: {} });

  function create(db, deps) {
    const fail = error => ({ ok: false, error });
    const rid = (n, set = 'abcdefghijklmnopqrstuvwxyz0123456789') => Array.from({ length: n }, () => set[deps.randInt(set.length)]).join('');
    const owned = (token, code) => {
      const tid = db.tokens[token]; if (!tid) return { e: fail('auth') };
      const c = db.classes[String(code || '').toUpperCase().trim()];
      return c && c.teacherId === tid ? { c } : { e: fail('Kelas tidak ditemukan.') };
    };
    const pub = c => ({ code: c.code, name: c.name, mode: c.mode, showBoard: c.showBoard, selection: c.selection, custom: c.custom });
    const cleanQ = q => {
      const o = (q.options || []).map(x => norm(x).slice(0, 300));
      if (norm(q.text).length < 3 || o.length !== 4 || o.some(x => !x) || new Set(o).size !== 4 || !(q.correct >= 0 && q.correct <= 3)) return null;
      return { id: String(q.id || 'q' + rid(6)).slice(0, 20), text: norm(q.text).slice(0, 600), options: o, correct: q.correct | 0, explain: norm(q.explain).slice(0, 800), topic: norm(q.topic).slice(0, 80) };
    };
    function board(c) {
      const rows = Object.values(c.students).map(s => {
        const r = c.results[s.id] || {}, m = {}, at = {}; let total = 0, badges = 0, done = 0, last = s.joinedAt;
        MIS.forEach(k => { const x = r[k]; m[k] = x ? x.best : null; at[k] = x ? x.attempts : 0;
          if (x) { total += x.best; done++; if (x.best >= 80) badges++; if (x.updatedAt > last) last = x.updatedAt; } });
        return { sid: s.id, name: s.name, absen: s.absen, m, at, total, badges, done, last };
      });
      rows.sort((a, b) => b.total - a.total || b.done - a.done || a.name.localeCompare(b.name));
      let rank = 0; rows.forEach((r, i) => { if (i === 0 || r.total !== rows[i - 1].total) rank = i + 1; r.rank = rank; });
      return rows;
    }

    const ops = {
      ping: () => ({ ok: true }),

      teacherLogin({ name, pin, secret }) {
        name = norm(name); pin = String(pin || '');
        if (name.length < 2) return fail('Isi nama guru, minimal 2 huruf.');
        if (!/^\d{4,8}$/.test(pin)) return fail('PIN harus 4 sampai 8 angka.');
        let t = Object.values(db.teachers).find(x => key(x.name) === key(name)), created = false;
        if (!t) {
          if (Object.keys(db.teachers).length >= 100) return fail('Jumlah akun guru sudah penuh.');
          if (deps.teacherSecret && String(secret || '') !== String(deps.teacherSecret)) return fail('Kode pendaftaran guru salah atau belum diisi. Minta kode ini dari pengelola aplikasi.');
          const salt = rid(8); t = { id: 't' + rid(8), name, salt, pinHash: deps.hash(pin, salt), createdAt: now() }; db.teachers[t.id] = t; created = true; }
        else if (t.pinHash !== deps.hash(pin, t.salt)) return fail('PIN salah untuk nama guru ini.');
        const token = rid(28); db.tokens[token] = t.id;
        const mine = Object.keys(db.tokens).filter(k => db.tokens[k] === t.id);   // simpan 10 sesi login terakhir saja
        mine.slice(0, Math.max(0, mine.length - 10)).forEach(k => delete db.tokens[k]);
        return { ok: true, token, created, teacher: { id: t.id, name: t.name } };
      },

      createClass({ token, name }) {
        const tid = db.tokens[token]; if (!tid) return fail('auth');
        name = norm(name); if (name.length < 2 || name.length > 40) return fail('Nama kelas 2 sampai 40 karakter.');
        if (Object.values(db.classes).filter(c => c.teacherId === tid).length >= 30) return fail('Batas 30 kelas per guru.');
        let code; do { code = Array.from({ length: 6 }, () => CODE_SET[deps.randInt(CODE_SET.length)]).join(''); } while (db.classes[code]);
        const c = { code, name, teacherId: tid, createdAt: now(), mode: 'random', showBoard: true, selection: {}, custom: { ion: [], kovalen: [], logam: [], boss: [] }, students: {}, results: {} };
        db.classes[code] = c; return { ok: true, cls: { code, name, mode: c.mode } };
      },

      listClasses({ token }) {
        const tid = db.tokens[token]; if (!tid) return fail('auth');
        return { ok: true, classes: Object.values(db.classes).filter(c => c.teacherId === tid).sort((a, b) => b.createdAt - a.createdAt)
          .map(c => ({ code: c.code, name: c.name, mode: c.mode, count: Object.keys(c.students).length, createdAt: c.createdAt })) };
      },

      getClass({ token, code }) { const { c, e } = owned(token, code); return e || { ok: true, cls: c }; },

      updateClass({ token, code, patch }) {
        const { c, e } = owned(token, code); if (e) return e; patch = patch || {};
        if ('name' in patch) { const n = norm(patch.name); if (n.length < 2 || n.length > 40) return fail('Nama kelas 2 sampai 40 karakter.'); c.name = n; }
        if ('mode' in patch) { if (!MODES.includes(patch.mode)) return fail('Mode soal tidak dikenal.'); c.mode = patch.mode; }
        if ('showBoard' in patch) c.showBoard = !!patch.showBoard;
        if ('selection' in patch) {
          const out = {};
          for (const k of MIS) { const s = (patch.selection || {})[k]; if (!s) continue;
            const items = (s.items || []).slice(0, 60).filter(i => SRC.includes(i.src) && i.ind >= 0 && i.ind <= 2 && i.g >= 0 && i.g <= 9)
              .map(i => { const o = { src: i.src, ind: i.ind | 0, g: i.g | 0 }; if (i.q) o.q = i.q; return o; });
            out[k] = { fixed: !!s.fixed, items }; }
          if (JSON.stringify(out).length > 700000) return fail('Pilihan soal terlalu besar.');
          c.selection = out;
        }
        if ('custom' in patch) {
          const out = {};
          for (const k of MIS) { const arr = (patch.custom || {})[k] || []; if (arr.length > 60) return fail('Maksimal 60 soal per bagian.');
            out[k] = []; for (const q of arr) { const cq = cleanQ(q); if (!cq) return fail('Ada soal yang belum lengkap atau opsinya kembar.'); out[k].push(cq); } }
          c.custom = out;
        }
        return { ok: true, cls: c };
      },

      deleteClass({ token, code }) { const { c, e } = owned(token, code); if (e) return e; delete db.classes[c.code]; return { ok: true }; },

      removeStudent({ token, code, sid }) { const { c, e } = owned(token, code); if (e) return e; delete c.students[sid]; delete c.results[sid]; return { ok: true }; },

      classPublic({ code }) {
        const c = db.classes[String(code || '').toUpperCase().trim()];
        return c ? { ok: true, cls: pub(c) } : fail('Kode kelas tidak ditemukan.');
      },

      joinClass({ code, name, absen }) {
        const c = db.classes[String(code || '').toUpperCase().trim()]; if (!c) return fail('Kode kelas tidak ditemukan. Periksa kembali kodenya.');
        name = norm(name).slice(0, 60); absen = norm(absen).slice(0, 4);
        if (name.length < 2) return fail('Isi nama lengkap, minimal 2 huruf.');
        let s = Object.values(c.students).find(x => key(x.name) === key(name) && x.absen === absen), rejoined = !!s;
        if (!s) { if (Object.keys(c.students).length >= 200) return fail('Kelas sudah penuh (200 siswa).');
          s = { id: 's' + rid(8), name, absen, joinedAt: now() }; c.students[s.id] = s; }
        return { ok: true, sid: s.id, rejoined, cls: pub(c) };
      },

      submitResult({ code, sid, mission, rec }) {
        const c = db.classes[String(code || '').toUpperCase().trim()]; if (!c || !c.students[sid]) return fail('Siswa tidak terdaftar di kelas ini.');
        if (!MIS.includes(mission) || !rec) return fail('Data tidak valid.');
        const old = (c.results[sid] || (c.results[sid] = {}))[mission];
        const best = clamp(rec.best, 0, 100);
        c.results[sid][mission] = { best: old ? Math.max(old.best, best) : best, last: clamp(rec.last, 0, 100), attempts: Math.max(old ? old.attempts : 0, clamp(rec.attempts, 1, 999)), updatedAt: now() };
        return { ok: true };
      },

      leaderboard({ code, sid, token }) {
        const c = db.classes[String(code || '').toUpperCase().trim()]; if (!c) return fail('Kelas tidak ditemukan.');
        const rows = board(c);
        if (token) { const o = owned(token, code); if (o.e) return o.e; return { ok: true, count: rows.length, rows }; }
        if (!c.students[sid]) return fail('Siswa tidak terdaftar di kelas ini.');
        const me = rows.find(r => r.sid === sid), slim = r => ({ rank: r.rank, name: r.name, total: r.total, badges: r.badges, done: r.done, me: r.sid === sid });
        return { ok: true, count: rows.length, showBoard: c.showBoard, me: slim(me), rows: c.showBoard ? rows.map(slim) : [slim(me)] };
      }
    };
    return { ops };
  }
  const api = { create, emptyDb, MIS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.DbCore = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* =====================================================================
   BONDWISE – penyimpanan Google Drive dan pintu masuk Web App
   ===================================================================== */

/* OPSIONAL: isi dengan kode rahasia agar hanya guru yang tahu kode ini yang bisa membuat akun guru baru.
   Kosongkan ('') bila tidak diperlukan. */
const KODE_PENDAFTARAN_GURU = '';

const DB_FILE_NAME = 'bondwise-db.json';
const MUTATING_ = { teacherLogin: 1, createClass: 1, updateClass: 1, deleteClass: 1, removeStudent: 1, joinClass: 1, submitResult: 1 };
const has_ = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

let uuidPool_ = [];
function randInt_(n) {
  if (!uuidPool_.length) { const h = Utilities.getUuid().replace(/-/g, ''); for (let i = 0; i < 32; i += 8) uuidPool_.push(parseInt(h.slice(i, i + 8), 16)); }
  return uuidPool_.pop() % n;
}
function hash_(pin, salt) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + pin, Utilities.Charset.UTF_8);
  return bytes.map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function dbFile_(create) {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty('DB_FILE_ID');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) {} }
  if (!create) return null;
  const f = DriveApp.createFile(DB_FILE_NAME, JSON.stringify(DbCore.emptyDb()), MimeType.PLAIN_TEXT);
  props.setProperty('DB_FILE_ID', f.getId());
  return f;
}
function loadDb_(create) {
  const f = dbFile_(create); if (!f) return DbCore.emptyDb();
  const txt = f.getBlob().getDataAsString('UTF-8');
  if (!txt) return DbCore.emptyDb();
  return Object.assign(DbCore.emptyDb(), JSON.parse(txt));   // bila JSON rusak: galat, data lama TIDAK ditimpa
}
function saveDb_(db) { dbFile_(true).setContent(JSON.stringify(db)); }

function handle_(op, params) {
  if (op === 'ping') return { ok: true, server: true, kind: 'apps-script' };
  const deps = { hash: hash_, randInt: randInt_, teacherSecret: KODE_PENDAFTARAN_GURU };
  if (!has_(MUTATING_, op)) {                       // operasi baca: tanpa kunci, bisa serentak
    const core = DbCore.create(loadDb_(false), deps);
    if (!has_(core.ops, op)) return { ok: false, error: 'Operasi tidak dikenal.' };
    return core.ops[op](params);
  }
  const lock = LockService.getScriptLock();         // operasi tulis: bergiliran agar tidak saling menimpa
  if (!lock.tryLock(25000)) return { ok: false, network: true, error: 'Server sedang sibuk. Coba lagi sebentar.' };
  try {
    const db = loadDb_(true), out = DbCore.create(db, deps).ops[op](params);
    if (out && out.ok) saveDb_(db);
    return out;
  } finally { lock.releaseLock(); }
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = handle_(String(req.op || ''), req.params || {});
  } catch (err) { console.error(String(err && err.stack || err)); out = { ok: false, error: 'Terjadi kesalahan di server.' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, server: true, kind: 'apps-script', info: 'BONDWISE aktif. Salin alamat ini ke js/config.js.' })).setMimeType(ContentService.MimeType.JSON);
}

/* Jalankan SEKALI dari editor: memberi izin akses Drive dan membuat berkas data. */
function setup() {
  saveDb_(loadDb_(true));
  Logger.log('Siap. Berkas data: ' + dbFile_(false).getUrl());
}
