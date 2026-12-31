const express = require('express');
const ExcelJS = require('exceljs');
const { pool } = require('../db');
const { verifyToken } = require('../middleware/auth');
const { hitungRingkasanHafalan } = require('../utils/quranHafalan');

const router = express.Router();

const NAMA_BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const formatDesimalId = (val) =>
  Number(val || 0).toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatHafalanText = (ayat, juz) =>
  `${Number(ayat || 0).toLocaleString('id-ID')} ayat (${formatDesimalId(juz)} Juz)`;

const HEADER_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF0E4D40' },
};

const SUBHEADER_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFE8F3F0' },
};

const NO_SETORAN_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF8FAFC' },
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFD5DDD9' } },
  left: { style: 'thin', color: { argb: 'FFD5DDD9' } },
  bottom: { style: 'thin', color: { argb: 'FFD5DDD9' } },
  right: { style: 'thin', color: { argb: 'FFD5DDD9' } },
};

// GET /api/export/setoran?bulan=12&tahun=2026
router.get('/setoran', verifyToken, async (req, res) => {
  try {
    const now = new Date();
    const bulanNum = Math.min(12, Math.max(1, Number(req.query.bulan) || now.getMonth() + 1));
    const tahunNum = Number(req.query.tahun) || now.getFullYear();
    const bulan = String(bulanNum).padStart(2, '0');
    const tahun = String(tahunNum);
    const periode = `${tahun}-${bulan}`; // YYYY-MM
    const labelBulan = `${NAMA_BULAN[bulanNum - 1]} ${tahun}`;
    const isSantri = req.user.role === 'santri';

    // 1. Ambil daftar setoran bulan yang dipilih
    let setoranQuery = `
      SELECT
        s.santri_id,
        s.surah_id,
        DATE_FORMAT(s.tanggal_setoran, '%Y-%m-%d') AS tanggal_setoran,
        santri.nama AS nama_santri,
        s.jenis_setoran,
        su.nama_surah,
        s.ayat_mulai,
        s.ayat_selesai,
        s.catatan
      FROM setoran s
      JOIN santri ON s.santri_id = santri.id
      JOIN surah su ON s.surah_id = su.id
      WHERE DATE_FORMAT(s.tanggal_setoran, '%Y-%m') = ?
    `;
    const setoranParams = [periode];

    if (isSantri) {
      setoranQuery += ' AND s.santri_id = ?';
      setoranParams.push(req.user.id);
    }

    setoranQuery += ' ORDER BY santri.nama ASC, s.tanggal_setoran ASC, s.created_at ASC';
    const [rows] = await pool.execute(setoranQuery, setoranParams);

    // 2. Ambil semua data santri, hafalan awal, dan seluruh ziyadah
    let santriQuery = 'SELECT id, nama FROM santri';
    const santriParams = [];
    if (isSantri) {
      santriQuery += ' WHERE id = ?';
      santriParams.push(req.user.id);
    }
    santriQuery += ' ORDER BY nama ASC';
    const [santriRows] = await pool.execute(santriQuery, santriParams);

    let awalQuery = 'SELECT santri_id, tipe, juz, surah_id, ayat_mulai, ayat_selesai FROM hafalan_awal';
    const awalParams = [];
    if (isSantri) {
      awalQuery += ' WHERE santri_id = ?';
      awalParams.push(req.user.id);
    }
    const [awalRows] = await pool.execute(awalQuery, awalParams);

    let ziyadahAllQuery = `SELECT santri_id, surah_id, ayat_mulai, ayat_selesai FROM setoran WHERE jenis_setoran = 'ziyadah'`;
    const ziyadahAllParams = [];
    if (isSantri) {
      ziyadahAllQuery += ' AND santri_id = ?';
      ziyadahAllParams.push(req.user.id);
    }
    const [ziyadahAllRows] = await pool.execute(ziyadahAllQuery, ziyadahAllParams);

    // Kelompokkan data per santri
    const setoranBySantriMap = new Map();
    const ziyadahBulanMap = new Map();
    let totalZiyadahCount = 0;
    let totalMurajaahCount = 0;

    for (const r of rows) {
      if (!setoranBySantriMap.has(r.santri_id)) setoranBySantriMap.set(r.santri_id, []);
      setoranBySantriMap.get(r.santri_id).push(r);

      if (r.jenis_setoran === 'ziyadah') {
        totalZiyadahCount++;
        if (!ziyadahBulanMap.has(r.santri_id)) ziyadahBulanMap.set(r.santri_id, []);
        ziyadahBulanMap.get(r.santri_id).push(r);
      } else {
        totalMurajaahCount++;
      }
    }

    const awalMap = new Map();
    for (const item of awalRows) {
      if (!awalMap.has(item.santri_id)) awalMap.set(item.santri_id, []);
      awalMap.get(item.santri_id).push(item);
    }

    const ziyadahAllMap = new Map();
    for (const item of ziyadahAllRows) {
      if (!ziyadahAllMap.has(item.santri_id)) ziyadahAllMap.set(item.santri_id, []);
      ziyadahAllMap.get(item.santri_id).push(item);
    }

    // Buat workbook Excel (1 sheet lengkap)
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sabiilayassarah Quran Learning';

    const sheet = workbook.addWorksheet(`Laporan ${periode}`);

    sheet.columns = [
      { header: 'Tanggal', key: 'tanggal', width: 15 },
      { header: 'Nama Santri', key: 'santri', width: 24 },
      { header: 'Jenis', key: 'jenis', width: 13 },
      { header: 'Surah', key: 'surah', width: 18 },
      { header: 'Ayat', key: 'ayat', width: 12 },
      { header: 'Catatan', key: 'catatan', width: 28 },
      { header: 'Total Hafalan Bulan Ini', key: 'totalBulan', width: 25 },
      { header: 'Total Hafalan Keseluruhan', key: 'totalAll', width: 26 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.height = 28;
    for (let col = 1; col <= 8; col++) {
      const cell = headerRow.getCell(col);
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = HEADER_FILL;
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = THIN_BORDER;
    }

    let sumAyatBulan = 0;
    let sumJuzBulan = 0;
    let sumAyatAll = 0;
    let sumJuzAll = 0;
    let sumJuzTuntasAll = 0;
    let belumSetoranCount = 0;

    if (santriRows.length === 0) {
      const emptyRow = sheet.addRow(['Belum ada data santri.']);
      sheet.mergeCells(`A${emptyRow.number}:H${emptyRow.number}`);
      const cell = emptyRow.getCell(1);
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.font = { italic: true, color: { argb: 'FF64748B' } };
      cell.border = THIN_BORDER;
      emptyRow.height = 24;
    } else {
      for (const s of santriRows) {
        const santriSetoran = setoranBySantriMap.get(s.id) || [];
        const bulanStats = hitungRingkasanHafalan([], ziyadahBulanMap.get(s.id) || []);
        const allStats = hitungRingkasanHafalan(
          awalMap.get(s.id) || [],
          ziyadahAllMap.get(s.id) || []
        );

        sumAyatBulan += bulanStats.totalAyat;
        sumJuzBulan += bulanStats.totalJuz;
        sumAyatAll += allStats.totalAyat;
        sumJuzAll += allStats.totalJuz;
        sumJuzTuntasAll += allStats.juzTuntas;

        const totalBulanText = formatHafalanText(bulanStats.totalAyat, bulanStats.totalJuz);
        const totalAllText = formatHafalanText(allStats.totalAyat, allStats.totalJuz);

        if (santriSetoran.length === 0) {
          belumSetoranCount++;
          const dataRow = sheet.addRow({
            tanggal: '-',
            santri: s.nama,
            jenis: '-',
            surah: '-',
            ayat: '-',
            catatan: 'Tidak ada setoran bulan ini',
            totalBulan: totalBulanText,
            totalAll: totalAllText,
          });
          dataRow.height = 22;

          for (let col = 1; col <= 8; col++) {
            const cell = dataRow.getCell(col);
            cell.border = THIN_BORDER;
            cell.fill = NO_SETORAN_FILL;
            cell.alignment = {
              vertical: 'middle',
              horizontal: col === 2 || col === 6 ? 'left' : 'center',
              wrapText: col >= 7,
            };

            if (col === 1 || col === 3 || col === 4 || col === 5 || col === 6) {
              cell.font = { italic: col === 6, color: { argb: 'FF64748B' } };
            } else if (col >= 7) {
              cell.font = { bold: true, color: { argb: 'FF0E4D40' } };
            }
          }
        } else {
          const startRow = sheet.rowCount + 1;

          santriSetoran.forEach((r, idx) => {
            const dataRow = sheet.addRow({
              tanggal: r.tanggal_setoran,
              santri: r.nama_santri,
              jenis: r.jenis_setoran === 'ziyadah' ? 'Ziyadah' : "Muraja'ah",
              surah: r.nama_surah,
              ayat: `${r.ayat_mulai}-${r.ayat_selesai}`,
              catatan: r.catatan || '-',
              totalBulan: idx === 0 ? totalBulanText : '',
              totalAll: idx === 0 ? totalAllText : '',
            });
            dataRow.height = 22;

            for (let col = 1; col <= 8; col++) {
              const cell = dataRow.getCell(col);
              cell.border = THIN_BORDER;
              cell.alignment = {
                vertical: 'middle',
                horizontal: col === 2 || col === 4 || col === 6 ? 'left' : 'center',
                wrapText: col >= 7,
              };
              if (col >= 7) {
                cell.font = { bold: true, color: { argb: 'FF0E4D40' } };
              }
            }
          });

          const endRow = sheet.rowCount;
          if (endRow > startRow) {
            sheet.mergeCells(startRow, 7, endRow, 7);
            sheet.mergeCells(startRow, 8, endRow, 8);
          }
        }
      }
    }

    sumJuzBulan = Number(sumJuzBulan.toFixed(2));
    sumJuzAll = Number(sumJuzAll.toFixed(2));

    // Blok Ringkasan Total Hafalan di bagian bawah (selebar kolom A-H)
    sheet.addRow([]);
    const summaryTitleRow = sheet.addRow([`RINGKASAN TOTAL HAFALAN (${labelBulan.toUpperCase()})`]);
    sheet.mergeCells(`A${summaryTitleRow.number}:H${summaryTitleRow.number}`);
    summaryTitleRow.height = 24;
    for (let col = 1; col <= 8; col++) {
      const cell = summaryTitleRow.getCell(col);
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = HEADER_FILL;
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      cell.border = THIN_BORDER;
    }

    const summaryItems = [
      [
        'Jumlah Setoran Bulan Ini',
        `${rows.length} kali (${totalZiyadahCount} Ziyadah, ${totalMurajaahCount} Muraja'ah)`,
      ],
      [
        'Santri Belum Setoran',
        `${belumSetoranCount} dari ${santriRows.length} santri`,
      ],
      [
        `Total Hafalan Bulan Ini (${labelBulan})`,
        `${formatHafalanText(sumAyatBulan, sumJuzBulan)} — khusus Ziyadah unik`,
      ],
      [
        'Total Hafalan Secara Keseluruhan',
        `${formatHafalanText(sumAyatAll, sumJuzAll)} — termasuk hafalan awal`,
      ],
      [
        'Total Juz Tuntas (Akumulasi Santri)',
        `${sumJuzTuntasAll} Juz`,
      ],
    ];

    summaryItems.forEach(([label, value], idx) => {
      const r = sheet.addRow([label, '', '', value, '', '', '', '']);
      sheet.mergeCells(`A${r.number}:C${r.number}`);
      sheet.mergeCells(`D${r.number}:H${r.number}`);
      r.height = 22;

      const labelCell = r.getCell(1);
      const valueCell = r.getCell(4);
      const isHighlight = idx === 2 || idx === 3;

      labelCell.font = { bold: true, color: { argb: 'FF0E4D40' } };
      valueCell.font = { bold: isHighlight, color: { argb: isHighlight ? 'FF0E4D40' : 'FF1E293B' } };
      labelCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      valueCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

      for (let col = 1; col <= 8; col++) {
        const c = r.getCell(col);
        c.fill = isHighlight ? SUBHEADER_FILL : { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
        c.border = THIN_BORDER;
      }
    });

    // Kirim sebagai file .xlsx
    const filename = `Laporan-Hafalan-${periode}.xlsx`;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Export Excel error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Gagal membuat laporan Excel.' });
    } else {
      res.end();
    }
  }
});

module.exports = router;