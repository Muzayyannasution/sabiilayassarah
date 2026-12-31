const express = require('express');
const crypto = require('crypto');
const { pool } = require('../db');
const { verifyToken } = require('../middleware/auth');
const { getMaxAyatSurah, hitungRingkasanHafalan } = require('../utils/quranHafalan');

const router = express.Router();

// GET /api/santri (termasuk ringkasan total hafalan tiap santri)
router.get('/', verifyToken, async (req, res) => {
  try {
    const [santriRows] = await pool.query(
      'SELECT id, nama, nama_ortu, nomor_telepon FROM santri ORDER BY nama ASC'
    );
    const [awalRows] = await pool.query(
      'SELECT id, santri_id, tipe, juz, surah_id, ayat_mulai, ayat_selesai FROM hafalan_awal'
    );
    const [ziyadahRows] = await pool.query(
      `SELECT santri_id, surah_id, ayat_mulai, ayat_selesai FROM setoran WHERE jenis_setoran = 'ziyadah'`
    );

    const awalMap = new Map();
    for (const row of awalRows) {
      if (!awalMap.has(row.santri_id)) awalMap.set(row.santri_id, []);
      awalMap.get(row.santri_id).push(row);
    }

    const ziyadahMap = new Map();
    for (const row of ziyadahRows) {
      if (!ziyadahMap.has(row.santri_id)) ziyadahMap.set(row.santri_id, []);
      ziyadahMap.get(row.santri_id).push(row);
    }

    const santri = santriRows.map((s) => ({
      ...s,
      hafalan: hitungRingkasanHafalan(
        awalMap.get(s.id) || [],
        ziyadahMap.get(s.id) || []
      ),
    }));

    res.json({ santri });
  } catch (err) {
    console.error('Get santri error:', err);
    res.status(500).json({ error: 'Gagal memuat data santri.' });
  }
});

// POST /api/santri (bisa sekalian kirim juz_awal: [29, 30])
router.post('/', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Hanya admin atau ustaz yang dapat menambah santri.' });
  }

  const { nama, nama_ortu, nomor_telepon, juz_awal = [] } = req.body || {};
  if (!nama || !String(nama).trim()) {
    return res.status(400).json({ error: 'Nama santri wajib diisi.' });
  }

  const validJuz = [...new Set(
    (Array.isArray(juz_awal) ? juz_awal : [])
      .map(Number)
      .filter((j) => Number.isInteger(j) && j >= 1 && j <= 30)
  )];

  const id = crypto.randomUUID();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    await conn.execute(
      'INSERT INTO santri (id, nama, nama_ortu, nomor_telepon) VALUES (?, ?, ?, ?)',
      [id, String(nama).trim(), nama_ortu?.trim() || null, nomor_telepon?.trim() || null]
    );

    for (const j of validJuz) {
      await conn.execute(
        `INSERT INTO hafalan_awal (id, santri_id, tipe, juz) VALUES (?, ?, 'juz', ?)`,
        [crypto.randomUUID(), id, j]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Santri berhasil ditambahkan.', id });
  } catch (err) {
    await conn.rollback();
    console.error('Create santri error:', err);
    res.status(500).json({ error: 'Gagal menambahkan santri.' });
  } finally {
    conn.release();
  }
});

// PUT /api/santri/:id/hafalan-awal (simpan ceklis juz 1-30 + rentang surah awal)
router.put('/:id/hafalan-awal', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Hanya admin atau ustaz yang dapat mengatur hafalan awal.' });
  }

  const santriId = req.params.id;
  const { juz_awal = [], surah_awal = [] } = req.body || {};

  const validJuz = [...new Set(
    (Array.isArray(juz_awal) ? juz_awal : [])
      .map(Number)
      .filter((j) => Number.isInteger(j) && j >= 1 && j <= 30)
  )];

  const validSurah = [];
  if (Array.isArray(surah_awal)) {
    for (const item of surah_awal) {
      const sId = Number(item.surah_id);
      const mulai = Number(item.ayat_mulai);
      const selesai = Number(item.ayat_selesai);
      const maxAyat = getMaxAyatSurah(sId);

      if (!maxAyat || !Number.isInteger(mulai) || !Number.isInteger(selesai)) {
        return res.status(400).json({ error: 'Data rentang surah hafalan awal tidak valid.' });
      }
      if (mulai < 1 || selesai > maxAyat || selesai < mulai) {
        return res.status(400).json({
          error: `Rentang ayat surah ke-${sId} harus di antara 1 sampai ${maxAyat}.`,
        });
      }
      validSurah.push({ surah_id: sId, ayat_mulai: mulai, ayat_selesai: selesai });
    }
  }

  const conn = await pool.getConnection();
  try {
    const [exists] = await conn.execute('SELECT id FROM santri WHERE id = ?', [santriId]);
    if (exists.length === 0) {
      return res.status(404).json({ error: 'Data santri tidak ditemukan.' });
    }

    await conn.beginTransaction();
    await conn.execute('DELETE FROM hafalan_awal WHERE santri_id = ?', [santriId]);

    for (const j of validJuz) {
      await conn.execute(
        `INSERT INTO hafalan_awal (id, santri_id, tipe, juz) VALUES (?, ?, 'juz', ?)`,
        [crypto.randomUUID(), santriId, j]
      );
    }

    for (const s of validSurah) {
      await conn.execute(
        `INSERT INTO hafalan_awal (id, santri_id, tipe, surah_id, ayat_mulai, ayat_selesai)
         VALUES (?, ?, 'surah', ?, ?, ?)`,
        [crypto.randomUUID(), santriId, s.surah_id, s.ayat_mulai, s.ayat_selesai]
      );
    }

    await conn.commit();
    res.json({ message: 'Hafalan awal berhasil disimpan.' });
  } catch (err) {
    await conn.rollback();
    console.error('Update hafalan awal error:', err);
    res.status(500).json({ error: 'Gagal menyimpan hafalan awal.' });
  } finally {
    conn.release();
  }
});

// DELETE /api/santri/:id
router.delete('/:id', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Akses ditolak.' });
  }

  try {
    const [result] = await pool.execute('DELETE FROM santri WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Data santri tidak ditemukan.' });
    }
    res.json({ message: 'Santri berhasil dihapus.' });
  } catch (err) {
    console.error('Delete santri error:', err);
    res.status(500).json({ error: 'Gagal menghapus santri. Pastikan tidak ada setoran terkait.' });
  }
});

module.exports = router;