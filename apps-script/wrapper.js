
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
