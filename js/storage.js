/* storage.js – semua akses localStorage lewat modul ini */
const Store = (() => {
  const KEY = 'bondwise_v1';
  const blank = () => ({
    profile: null,
    classCfg: null,                      // pengaturan soal kelas (siswa)
    pending: [],                         // skor yang belum terkirim ke kelas
    selClass: '',                        // kelas yang sedang dibuka guru
    materi: {},                          // materi yang sudah dibaca {idMisi: waktu}
    reflection: null,                    // jawaban refleksi peserta didik
    sessions: {},                        // sesi kuis yang sedang berjalan per misi                       // {nama, kelas, sekolah, absen}
    missions: { ion: null, kovalen: null, logam: null, boss: null }, // diisi Tahap 3-4
    createdAt: Date.now()
  });

  function load() {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); }
    catch { return blank(); }
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }
  let state = load();
  state.sessions = state.sessions || {};
  state.materi = state.materi || {};
  state.pending = state.pending || [];

  return {
    get: () => state,
    role: () => state.profile ? (state.profile.role || 'tamu') : null,
    setProfile(p) { state.profile = p; save(state); },
    update(fn) { fn(state); save(state); },
    reset() { state = blank(); localStorage.removeItem(KEY); },
    totalScore() {
      return Object.values(state.missions).reduce((t, m) => t + (m && m.best || 0), 0);
    },
    badgeCount() {
      return Object.values(state.missions).filter(m => m && m.best >= 80).length;
    },
    completedCount() {
      return Object.values(state.missions).filter(m => m && m.done).length;
    }
  };
})();
