function SetoranModal({ show, onClose, onSubmit, form, setForm, santriOnly, surahList, isEditing = false }) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-100 overflow-hidden">
        <div className="bg-[#0E4D40] px-6 py-4 flex items-center justify-between text-white">
          <h3 className="font-bold text-sm sm:text-base">
            {isEditing ? 'Edit Setoran Hafalan' : 'Catat Setoran Hafalan'}
          </h3>
          <button onClick={onClose} className="text-emerald-100 hover:text-white cursor-pointer">
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Santri</label>
            <select
              required
              value={form.santri_id}
              onChange={(e) => setForm({ ...form, santri_id: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0E4D40]"
            >
              <option value="">-- Pilih Santri --</option>
              {santriOnly.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nama}
                </option>
              ))}
            </select>
            {santriOnly.length === 0 && (
              <p className="text-[11px] text-[#C28400] mt-1">
                Belum ada data santri. Tambahkan dulu di menu Data Santri.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis</label>
              <select
                value={form.jenis_setoran}
                onChange={(e) => setForm({ ...form, jenis_setoran: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0E4D40]"
              >
                <option value="ziyadah">Ziyadah</option>
                <option value="murajaah">Muraja&apos;ah</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
              <input
                type="date"
                required
                value={form.tanggal_setoran}
                onChange={(e) => setForm({ ...form, tanggal_setoran: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Surah</label>
            <select
              required
              value={form.surah_id}
              onChange={(e) => setForm({ ...form, surah_id: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#0E4D40]"
            >
              <option value="">-- Pilih Surah --</option>
              {surahList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id}. {s.nama_surah}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ayat Mulai</label>
              <input
                type="number"
                min="1"
                required
                value={form.ayat_mulai}
                onChange={(e) => setForm({ ...form, ayat_mulai: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ayat Selesai</label>
              <input
                type="number"
                min="1"
                required
                value={form.ayat_selesai}
                onChange={(e) => setForm({ ...form, ayat_selesai: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan (opsional)</label>
            <textarea
              rows="2"
              value={form.catatan}
              onChange={(e) => setForm({ ...form, catatan: e.target.value })}
              placeholder="Catatan tajwid, kelancaran, dll."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E4D40]"
            />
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
              {isEditing ? 'Simpan Perubahan' : 'Simpan Setoran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SetoranModal;