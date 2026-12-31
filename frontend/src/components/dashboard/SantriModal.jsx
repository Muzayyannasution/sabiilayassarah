function SantriModal({ show, onClose, onSubmit, form, setForm }) {
  if (!show) return null;

  const selectedJuz = form.juz_awal || [];

  const toggleJuz = (juzNum) => {
    const next = selectedJuz.includes(juzNum)
      ? selectedJuz.filter((x) => x !== juzNum)
      : [...selectedJuz, juzNum].sort((a, b) => a - b);
    setForm({ ...form, juz_awal: next });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="bg-[#0E4D40] px-6 py-4 flex items-center justify-between text-white">
          <h3 className="font-bold text-sm sm:text-base">Tambah Data Santri</h3>
          <button onClick={onClose} className="text-emerald-100 hover:text-white cursor-pointer">
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Santri</label>
            <input
              type="text"
              required
              placeholder="Contoh: Ahmad Fauzi"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Orang Tua (opsional)</label>
            <input
              type="text"
              value={form.nama_ortu}
              onChange={(e) => setForm({ ...form, nama_ortu: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">No. Telepon / WA (opsional)</label>
            <input
              type="text"
              placeholder="0812..."
              value={form.nomor_telepon}
              onChange={(e) => setForm({ ...form, nomor_telepon: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
            />
          </div>

          <div className="pt-1">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Hafalan Awal — Juz Tuntas (opsional)
              </label>
              <span className="text-[11px] text-slate-500">{selectedJuz.length} dipilih</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNum) => {
                const active = selectedJuz.includes(juzNum);
                return (
                  <button
                    key={juzNum}
                    type="button"
                    onClick={() => toggleJuz(juzNum)}
                    className={`py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#0E4D40] border-[#0E4D40] text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-[#0E4D40]/50'
                    }`}
                  >
                    {juzNum}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Untuk hafalan awal per surah/ayat, bisa diatur lewat tombol <b>Atur Hafalan</b> setelah santri disimpan.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#0E4D40] hover:bg-[#0A3A30] text-white text-xs font-bold transition cursor-pointer"
            >
              Simpan Santri
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SantriModal;