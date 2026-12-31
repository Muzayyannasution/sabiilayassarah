import { useMemo, useState } from 'react';

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const formatTanggalIndo = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(`${String(dateStr).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

function SetoranTable({
  setoran = [],
  onEdit,
  onDelete,
  onExport,
  bulan,
  setBulan,
  tahun,
  setTahun,
  canEdit = true,
}) {
  const [search, setSearch] = useState('');
  const [filterJenis, setFilterJenis] = useState('semua');
  const [showFilter, setShowFilter] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return setoran.filter((item) => {
      const matchJenis = filterJenis === 'semua' || item.jenis_setoran === filterJenis;
      const matchSearch =
        !q ||
        item.nama_santri?.toLowerCase().includes(q) ||
        item.nama_surah?.toLowerCase().includes(q);
      return matchJenis && matchSearch;
    });
  }, [setoran, search, filterJenis]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * perPage;
  const paginated = filtered.slice(startIndex, startIndex + perPage);

  const handleConfirmDelete = async (id) => {
    if (onDelete) {
      const deleted = await onDelete(id);
      if (deleted) {
        setSelectedRow(null);
      }
    }
  };

  const handleEditClick = () => {
    if (!onEdit || !selectedRow) return;
    const row = selectedRow;
    setSelectedRow(null);
    onEdit(row);
  };

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header Kartu */}
        <div className="px-6 pt-5 pb-4">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h3 className="text-lg font-extrabold text-[#184B42]">
              Setoran Hafalan Terbaru
            </h3>
            <span className="text-xs text-slate-500">
              Menampilkan {paginated.length} dari {filtered.length} Setoran
            </span>
          </div>

          {/* Toolbar */}
          <div className="mt-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="relative flex-1 max-w-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari nama santri atau surah..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-[#0E4D40]"
                />
              </div>

              <select
                value={filterJenis}
                onChange={(e) => {
                  setFilterJenis(e.target.value);
                  setPage(1);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 bg-white shadow-xs focus:outline-none focus:border-[#0E4D40]"
              >
                <option value="semua">Jenis : Semua</option>
                <option value="ziyadah">Jenis : Ziyadah</option>
                <option value="murajaah">Jenis : Muraja&apos;ah</option>
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              {onExport && (
                <button
                  onClick={onExport}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-[#F2F8F6] text-sm font-semibold text-slate-800 shadow-xs transition cursor-pointer"
                >
                  Unduh Excel
                </button>
              )}

              {(setBulan && setTahun) && (
                <button
                  onClick={() => setShowFilter((prev) => !prev)}
                  className={`px-4 py-2 rounded-xl border text-sm font-semibold shadow-xs transition cursor-pointer ${
                    showFilter
                      ? 'border-[#0E4D40] bg-[#E8F3F0] text-[#0E4D40]'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  = Filter Lanjutan
                </button>
              )}
            </div>
          </div>

          {/* Panel Filter Lanjutan (Bulan & Tahun) */}
          {showFilter && setBulan && setTahun && (
            <div className="mt-3 p-3.5 rounded-xl bg-[#F4F8F6] border border-slate-200/80 flex flex-wrap items-center gap-3 text-sm">
              <span className="font-semibold text-slate-700">Periode:</span>
              <select
                value={bulan}
                onChange={(e) => setBulan(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-[#0E4D40]"
              >
                {NAMA_BULAN.map((nama, idx) => (
                  <option key={nama} value={idx + 1}>
                    {nama}
                  </option>
                ))}
              </select>
              <select
                value={tahun}
                onChange={(e) => setTahun(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-[#0E4D40]"
              >
                {[2024, 2025, 2026, 2027, 2028].map((th) => (
                  <option key={th} value={th}>
                    {th}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#E9ECEB] text-xs font-bold text-slate-700 border-y border-slate-200">
                <th className="py-3.5 px-5 text-center border-r border-slate-200">Santri</th>
                <th className="py-3.5 px-4 text-center border-r border-slate-200">Jenis</th>
                <th className="py-3.5 px-4 text-center border-r border-slate-200">Surah &amp; Ayat</th>
                <th className="py-3.5 px-4 text-center border-r border-slate-200">Tanggal &amp; Waktu</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400">
                    Belum ada data setoran yang sesuai.
                  </td>
                </tr>
              ) : (
                paginated.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 hover:bg-[#F9FCFB] transition">
                    <td className="py-3.5 px-5 font-medium text-slate-800 border-r border-slate-100 whitespace-nowrap">
                      {row.nama_santri}
                    </td>
                    <td className="py-3.5 px-4 text-center border-r border-slate-100">
                      <span
                        className={`inline-block px-4 py-1 rounded-full text-xs font-semibold ${
                          row.jenis_setoran === 'ziyadah'
                            ? 'bg-[#CFECE1] text-[#175B43]'
                            : 'bg-[#BFE0FA] text-[#1E5C8A]'
                        }`}
                      >
                        {row.jenis_setoran === 'ziyadah' ? 'Ziyadah' : "Muraja'ah"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 border-r border-slate-100 whitespace-nowrap">
                      QS. {row.nama_surah}: {row.ayat_mulai}&ndash;{row.ayat_selesai}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-700 border-r border-slate-100 whitespace-nowrap">
                      {formatTanggalIndo(row.tanggal_setoran)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => setSelectedRow(row)}
                        className="px-4 py-1 rounded-full border border-slate-300 bg-white text-xs font-medium text-slate-600 hover:border-[#0E4D40] hover:text-[#0E4D40] transition cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between text-xs text-slate-500">
          <span>
            Menampilkan {filtered.length === 0 ? 0 : startIndex + 1}&ndash;
            {Math.min(startIndex + perPage, filtered.length)} dari {filtered.length} Setoran
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded-lg hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              &lsaquo; Sebelumnya
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(0, 5)
              .map((num) => (
                <button
                  key={num}
                  onClick={() => setPage(num)}
                  className={`w-7 h-7 rounded-md text-xs font-bold transition cursor-pointer ${
                    currentPage === num
                      ? 'bg-[#EEF1F0] text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {num}
                </button>
              ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 rounded-lg font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              Selanjutnya &rsaquo;
            </button>
          </div>

          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs focus:outline-none"
          >
            <option value={5}>5 Baris per halaman</option>
            <option value={10}>10 Baris per halaman</option>
            <option value={25}>25 Baris per halaman</option>
          </select>
        </div>
      </div>

      {/* Modal Detail Setoran */}
      {selectedRow && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-lg font-extrabold text-[#184B42]">Detail Setoran</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatTanggalIndo(selectedRow.tanggal_setoran)}
                </p>
              </div>
              <button
                onClick={() => setSelectedRow(null)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Santri</span>
                <span className="font-semibold">{selectedRow.nama_santri}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Jenis</span>
                <span className="font-semibold">
                  {selectedRow.jenis_setoran === 'ziyadah' ? 'Ziyadah' : "Muraja'ah"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Surah &amp; Ayat</span>
                <span className="font-semibold">
                  QS. {selectedRow.nama_surah}: {selectedRow.ayat_mulai}&ndash;{selectedRow.ayat_selesai}
                </span>
              </div>
              <div className="pt-1.5">
                <span className="text-slate-500 block mb-1">Catatan</span>
                <p className="bg-[#F4F7F6] rounded-xl p-3 text-slate-700 text-xs leading-relaxed">
                  {selectedRow.catatan || 'Tidak ada catatan.'}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              {canEdit && onDelete && (
                <button
                  onClick={() => handleConfirmDelete(selectedRow.id)}
                  className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition cursor-pointer"
                >
                  Hapus
                </button>
              )}
              {canEdit && onEdit && (
                <button
                  onClick={handleEditClick}
                  className="px-4 py-2 rounded-xl border border-[#0E4D40]/30 bg-[#E8F3F0] hover:bg-[#D4EAE4] text-[#0E4D40] text-xs font-bold transition cursor-pointer"
                >
                  Edit
                </button>
              )}
              <button
                onClick={() => setSelectedRow(null)}
                className="px-5 py-2 rounded-xl bg-[#0E4D40] hover:bg-[#0A3A30] text-white text-xs font-bold transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default SetoranTable;