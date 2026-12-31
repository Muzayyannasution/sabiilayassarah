const formatJuz = (val) => {
  const num = Number(val || 0);
  if (Number.isInteger(num)) return num.toString();
  return num.toLocaleString('id-ID', { maximumFractionDigits: 2 });
};

const formatAwalLabel = (juzAwalList = [], surahAwalList = []) => {
  const parts = [];
  if (juzAwalList.length > 0 && juzAwalList.length <= 2) {
    parts.push(`Juz ${juzAwalList.join(', ')}`);
  } else if (juzAwalList.length > 2) {
    parts.push(`${juzAwalList.length} juz`);
  }
  if (surahAwalList.length > 0) {
    parts.push(`+${surahAwalList.length} surah`);
  }
  return parts.length > 0 ? `Awal: ${parts.join(' ')}` : null;
};

function SantriTable({ santriList, canManage, onOpenModal, onDeleteSantri, onManageHafalan }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#184B42]">Daftar Santri</h2>
        {canManage && (
          <button
            onClick={onOpenModal}
            className="px-4 py-2 rounded-xl bg-[#0E4D40] hover:bg-[#0A3A30] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            + Tambah Santri
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-[#E9ECEB] text-slate-700 text-xs font-bold border-y border-slate-200">
              <th className="px-6 py-3.5 border-r border-slate-200">Nama Santri</th>
              <th className="px-5 py-3.5 border-r border-slate-200">Total Hafalan</th>
              <th className="px-5 py-3.5 border-r border-slate-200">Nama Orang Tua</th>
              <th className="px-5 py-3.5 border-r border-slate-200">No. Telepon</th>
              {canManage && <th className="px-5 py-3.5 text-center">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {santriList.length === 0 ? (
              <tr>
                <td colSpan={canManage ? 5 : 4} className="px-6 py-10 text-center text-slate-400 text-xs">
                  Belum ada data santri.
                </td>
              </tr>
            ) : (
              santriList.map((s) => {
                const h = s.hafalan || {};
                const totalAyat = h.totalAyat ?? 0;
                const totalJuz = h.totalJuz ?? 0;
                const juzTuntas = h.juzTuntas ?? 0;
                const persen = Math.min(100, h.persen ?? 0);
                const awalLabel = formatAwalLabel(h.juzAwalList, h.surahAwalList);

                return (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-[#F9FCFB] transition">
                    <td className="px-6 py-3.5 font-semibold text-slate-800 border-r border-slate-100 whitespace-nowrap">
                      {s.nama}
                    </td>

                    <td className="px-5 py-3 border-r border-slate-100 min-w-[200px]">
                      {totalAyat === 0 ? (
                        <span className="text-xs text-slate-400">Belum ada hafalan</span>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#CFECE1] text-[#175B43] text-xs font-bold tabular-nums">
                              {totalJuz >= 0.05
                                ? `${formatJuz(totalJuz)} Juz`
                                : `${totalAyat} Ayat`}
                            </span>
                            {awalLabel && (
                              <span className="text-[11px] font-medium text-slate-500">
                                {awalLabel}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden max-w-[130px]">
                              <div
                                className="h-full bg-[#0E4D40] rounded-full transition-all"
                                style={{ width: `${Math.max(persen, 3)}%` }}
                              />
                            </div>
                            <span className="text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
                              {totalAyat.toLocaleString('id-ID')} ayat
                              {juzTuntas > 0 ? ` • ${juzTuntas} tuntas` : ''}
                            </span>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-slate-600 border-r border-slate-100">
                      {s.nama_ortu || '-'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 border-r border-slate-100 whitespace-nowrap">
                      {s.nomor_telepon || '-'}
                    </td>

                    {canManage && (
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {onManageHafalan && (
                            <button
                              onClick={() => onManageHafalan(s)}
                              className="px-3 py-1 rounded-full border border-[#0E4D40]/30 bg-[#E8F3F0] text-xs font-semibold text-[#0E4D40] hover:bg-[#D4EAE4] transition cursor-pointer"
                            >
                              Atur Hafalan
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteSantri(s.id)}
                            className="px-3 py-1 rounded-full border border-red-200 bg-red-50 text-xs font-semibold text-red-600 hover:bg-red-100 transition cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SantriTable;