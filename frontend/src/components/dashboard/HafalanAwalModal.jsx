import { useEffect, useState } from 'react';

const formatJuz = (val) => {
  const num = Number(val || 0);
  if (Number.isInteger(num)) return num.toString();
  return num.toLocaleString('id-ID', { maximumFractionDigits: 2 });
};

function HafalanAwalModal({ santri, surahList = [], onClose, onSave }) {
  const [selectedJuz, setSelectedJuz] = useState([]);
  const [surahRanges, setSurahRanges] = useState([]);
  const [newSurahId, setNewSurahId] = useState('');
  const [newMulai, setNewMulai] = useState('');
  const [newSelesai, setNewSelesai] = useState('');
  const [localError, setLocalError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!santri) return;
    setSelectedJuz(santri.hafalan?.juzAwalList || []);
    setSurahRanges(
      (santri.hafalan?.surahAwalList || []).map((item) => ({
        surah_id: Number(item.surah_id),
        ayat_mulai: Number(item.ayat_mulai),
        ayat_selesai: Number(item.ayat_selesai),
      }))
    );
    setNewSurahId('');
    setNewMulai('');
    setNewSelesai('');
    setLocalError('');
  }, [santri]);

  if (!santri) return null;

  const h = santri.hafalan || {};

  const toggleJuz = (juzNum) => {
    setSelectedJuz((prev) =>
      prev.includes(juzNum)
        ? prev.filter((x) => x !== juzNum)
        : [...prev, juzNum].sort((a, b) => a - b)
    );
  };

  const handleAddRange = () => {
    setLocalError('');
    const sId = Number(newSurahId);
    const mulai = Number(newMulai);
    const selesai = Number(newSelesai);

    if (!sId || !mulai || !selesai) {
      setLocalError('Pilih surah, ayat mulai, dan ayat selesai terlebih dahulu.');
      return;
    }
    if (mulai < 1 || selesai < mulai) {
      setLocalError('Ayat selesai tidak boleh lebih kecil dari ayat mulai.');
      return;
    }

    setSurahRanges((prev) => [
      ...prev,
      { surah_id: sId, ayat_mulai: mulai, ayat_selesai: selesai },
    ]);
    setNewSurahId('');
    setNewMulai('');
    setNewSelesai('');
  };

  const handleRemoveRange = (index) => {
    setSurahRanges((prev) => prev.filter((_, idx) => idx !== index));
  };

  const getSurahName = (surahId) => {
    const found = surahList.find((s) => Number(s.id) === Number(surahId));
    return found ? found.nama_surah : `Surah ${surahId}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSaving(true);
    try {
      const ok = await onSave(santri.id, {
        juz_awal: selectedJuz,
        surah_awal: surahRanges,
      });
      if (!ok) {
        setLocalError('Gagal menyimpan perubahan. Periksa kembali rentang ayat.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#0E4D40] px-6 py-4 flex items-center justify-between text-white">
          <div>
            <h3 className="font-bold text-base">Atur Hafalan Awal</h3>
            <p className="text-xs text-emerald-100/90 mt-0.5">{santri.nama}</p>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-100 hover:text-white text-xl font-bold cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Ringkasan saat ini */}
          <div className="grid grid-cols-3 gap-3 bg-[#F4F8F6] border border-[#0E4D40]/15 rounded-xl p-3.5 text-center">
            <div>
              <p className="text-[11px] font-medium text-slate-500">Total Saat Ini</p>
              <p className="text-lg font-extrabold text-[#0E4D40] tabular-nums">
                {formatJuz(h.totalJuz)} Juz
              </p>
            </div>
            <div className="border-x border-slate-200">
              <p className="text-[11px] font-medium text-slate-500">Juz Tuntas</p>
              <p className="text-lg font-extrabold text-[#3A5F0B] tabular-nums">
                {h.juzTuntas ?? 0} Juz
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">Ayat Unik</p>
              <p className="text-lg font-extrabold text-slate-800 tabular-nums">
                {(h.totalAyat ?? 0).toLocaleString('id-ID')}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 -mt-3 text-center">
            Hafalan awal: <b>{(h.ayatAwal ?? 0).toLocaleString('id-ID')} ayat</b> &bull; Ziyadah baru di web:{' '}
            <b>{(h.ayatZiyadahBaru ?? 0).toLocaleString('id-ID')} ayat</b>
          </p>

          {localError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {localError}
            </div>
          )}

          {/* Ceklis Juz 1 - 30 */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-xs font-bold text-slate-700">
                Juz yang Sudah Hafal Sebelumnya ({selectedJuz.length} dipilih)
              </label>
              <div className="flex gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedJuz((prev) => (prev.includes(30) ? prev : [...prev, 30].sort((a, b) => a - b)))}
                  className="text-[#0E4D40] hover:underline cursor-pointer"
                >
                  + Juz 30
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedJuz([])}
                  className="text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((juzNum) => {
                const active = selectedJuz.includes(juzNum);
                return (
                  <button
                    key={juzNum}
                    type="button"
                    onClick={() => toggleJuz(juzNum)}
                    className={`py-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#0E4D40] border-[#0E4D40] text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-[#0E4D40]/50 hover:bg-[#F2F8F6]'
                    }`}
                  >
                    {juzNum}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rentang Surah / Ayat Awal (opsional) */}
          <div className="pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Tambahan Surah / Ayat Awal (opsional, untuk juz yang belum tuntas)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={newSurahId}
                onChange={(e) => setNewSurahId(e.target.value)}
                className="sm:col-span-6 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#0E4D40]"
              >
                <option value="">-- Pilih Surah --</option>
                {surahList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id}. {s.nama_surah}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                placeholder="Mulai"
                value={newMulai}
                onChange={(e) => setNewMulai(e.target.value)}
                className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#0E4D40]"
              />
              <input
                type="number"
                min="1"
                placeholder="Selesai"
                value={newSelesai}
                onChange={(e) => setNewSelesai(e.target.value)}
                className="sm:col-span-2 px-2.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#0E4D40]"
              />
              <button
                type="button"
                onClick={handleAddRange}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#E8F3F0] hover:bg-[#D4EAE4] text-[#0E4D40] text-xs font-bold transition cursor-pointer"
              >
                + Tambah
              </button>
            </div>

            {surahRanges.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {surahRanges.map((item, idx) => (
                  <span
                    key={`${item.surah_id}-${item.ayat_mulai}-${item.ayat_selesai}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F8F6] border border-slate-200 text-xs text-slate-700"
                  >
                    <span>
                      QS. {getSurahName(item.surah_id)}: {item.ayat_mulai}&ndash;{item.ayat_selesai}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRange(idx)}
                      className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] text-slate-400">
            Total hafalan santri akan otomatis dihitung ulang setelah disimpan. Setoran <i>ziyadah</i> yang sudah tercatat tetap ikut digabungkan tanpa dihitung dobel.
          </p>

          {/* Footer tombol */}
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-[#0E4D40] hover:bg-[#0A3A30] disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Hafalan Awal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default HafalanAwalModal;