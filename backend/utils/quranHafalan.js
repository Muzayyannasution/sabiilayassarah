// Jumlah ayat per surah (1-114), standar Hafs 'an 'Asim (total 6.236 ayat)
const SURAH_AYAT_COUNTS = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
  123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
  112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
  34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
  54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
  60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
  14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
  28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
  29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
  15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
  11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
  5, 4, 5, 6,
];

// Batas awal tiap Juz (surah, ayat) standar Hafs / Madinah
const JUZ_STARTS = [
  [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148],
  [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6],
  [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1],
  [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32],
  [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

// Indeks global 1..6236
const SURAH_PREFIX = [0];
for (let i = 0; i < SURAH_AYAT_COUNTS.length; i++) {
  SURAH_PREFIX.push(SURAH_PREFIX[i] + SURAH_AYAT_COUNTS[i]);
}

const TOTAL_AYAT_QURAN = SURAH_PREFIX[114]; // 6236

function toGlobalAyat(surahId, ayat) {
  return SURAH_PREFIX[surahId - 1] + ayat;
}

const JUZ_BOUNDS = JUZ_STARTS.map(([s, a], idx) => {
  const start = toGlobalAyat(s, a);
  const end = idx < 29 ? toGlobalAyat(JUZ_STARTS[idx + 1][0], JUZ_STARTS[idx + 1][1]) - 1 : TOTAL_AYAT_QURAN;
  return {
    juz: idx + 1,
    start,
    end,
    count: end - start + 1,
  };
});

function getMaxAyatSurah(surahId) {
  const id = Number(surahId);
  if (!Number.isInteger(id) || id < 1 || id > 114) return 0;
  return SURAH_AYAT_COUNTS[id - 1];
}

function markSurahRange(mask, surahId, ayatMulai, ayatSelesai) {
  const s = Number(surahId);
  const maxAyat = getMaxAyatSurah(s);
  if (!maxAyat) return;

  const start = Math.max(1, Math.min(maxAyat, Number(ayatMulai)));
  const end = Math.max(1, Math.min(maxAyat, Number(ayatSelesai)));
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return;

  const gStart = toGlobalAyat(s, start);
  const gEnd = toGlobalAyat(s, end);
  for (let i = gStart; i <= gEnd; i++) {
    mask[i] = 1;
  }
}

function markJuz(mask, juzNum) {
  const j = Number(juzNum);
  if (!Number.isInteger(j) || j < 1 || j > 30) return;
  const bound = JUZ_BOUNDS[j - 1];
  for (let i = bound.start; i <= bound.end; i++) {
    mask[i] = 1;
  }
}

function hitungRingkasanHafalan(hafalanAwalRows = [], ziyadahRows = []) {
  const awalMask = new Uint8Array(TOTAL_AYAT_QURAN + 1);
  const ziyadahMask = new Uint8Array(TOTAL_AYAT_QURAN + 1);

  const juzAwalSet = new Set();
  const surahAwalList = [];

  for (const row of hafalanAwalRows) {
    if (row.tipe === 'juz') {
      const j = Number(row.juz);
      if (Number.isInteger(j) && j >= 1 && j <= 30) {
        juzAwalSet.add(j);
        markJuz(awalMask, j);
      }
    } else if (row.tipe === 'surah') {
      surahAwalList.push({
        id: row.id,
        surah_id: Number(row.surah_id),
        ayat_mulai: Number(row.ayat_mulai),
        ayat_selesai: Number(row.ayat_selesai),
      });
      markSurahRange(awalMask, row.surah_id, row.ayat_mulai, row.ayat_selesai);
    }
  }

  for (const row of ziyadahRows) {
    markSurahRange(ziyadahMask, row.surah_id, row.ayat_mulai, row.ayat_selesai);
  }

  let totalAyat = 0;
  let ayatAwal = 0;
  let ayatZiyadahTotal = 0;
  let ayatZiyadahBaru = 0;
  let totalJuzWeighted = 0;
  const juzTuntasList = [];

  for (const bound of JUZ_BOUNDS) {
    let memorizedInJuz = 0;
    for (let i = bound.start; i <= bound.end; i++) {
      const inAwal = awalMask[i] === 1;
      const inZiyadah = ziyadahMask[i] === 1;

      if (inAwal) ayatAwal++;
      if (inZiyadah) ayatZiyadahTotal++;
      if (inZiyadah && !inAwal) ayatZiyadahBaru++;

      if (inAwal || inZiyadah) {
        totalAyat++;
        memorizedInJuz++;
      }
    }

    totalJuzWeighted += memorizedInJuz / bound.count;
    if (memorizedInJuz === bound.count) {
      juzTuntasList.push(bound.juz);
    }
  }

  const totalJuz = Number(totalJuzWeighted.toFixed(2));
  const persen = Number(((totalJuzWeighted / 30) * 100).toFixed(1));

  return {
    totalAyat,
    totalJuz,
    juzTuntas: juzTuntasList.length,
    juzTuntasList,
    juzAwalList: Array.from(juzAwalSet).sort((a, b) => a - b),
    surahAwalList,
    ayatAwal,
    ayatZiyadahTotal,
    ayatZiyadahBaru,
    persen,
  };
}

module.exports = {
  SURAH_AYAT_COUNTS,
  TOTAL_AYAT_QURAN,
  getMaxAyatSurah,
  hitungRingkasanHafalan,
};