const express = require('express');
const crypto = require('crypto');
const { pool } = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/setoran?bulan=12&tahun=2026
router.get('/', verifyToken, async (req, res) => {
  const { bulan, tahun } = req.query;

  let query = `
    SELECT
      s.id, s.santri_id, santri.nama AS nama_santri,
      s.ustaz_id, ustaz.nama AS nama_ustaz,
      s.jenis_setoran, s.surah_id, su.nama_surah,
      s.ayat_mulai, s.ayat_selesai, s.catatan,
      DATE_FORMAT(s.tanggal_setoran, '%Y-%m-%d') AS tanggal_setoran
    FROM setoran s
    JOIN santri ON s.santri_id = santri.id
    JOIN users ustaz ON s.ustaz_id = ustaz.id
    JOIN surah su ON s.surah_id = su.id
    WHERE 1=1
  `;
  const params = [];

  if (bulan && tahun) {
    const periode = `${tahun}-${String(bulan).padStart(2, '0')}`;
    query += ` AND DATE_FORMAT(s.tanggal_setoran, '%Y-%m') = ?`;
    params.push(periode);
  }

  query += ' ORDER BY s.tanggal_setoran DESC, s.created_at DESC';

  const [setoran] = await pool.execute(query, params);
  res.json({ setoran });
});

// GET /api/setoran/stats
router.get('/stats', verifyToken, async (req, res) => {
  const now = new Date();
  const periode = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const [[{ totalSantri }]] = await pool.query('SELECT COUNT(*) AS totalSantri FROM santri');
  const [[{ totalBulanIni }]] = await pool.execute(
    `SELECT COUNT(*) AS totalBulanIni FROM setoran WHERE DATE_FORMAT(tanggal_setoran, '%Y-%m') = ?`,
    [periode]
  );
  const [[{ totalZiyadah }]] = await pool.execute(
    `SELECT COUNT(*) AS totalZiyadah FROM setoran WHERE jenis_setoran = 'ziyadah' AND DATE_FORMAT(tanggal_setoran, '%Y-%m') = ?`,
    [periode]
  );
  const [[{ totalMurajaah }]] = await pool.execute(
    `SELECT COUNT(*) AS totalMurajaah FROM setoran WHERE jenis_setoran = 'murajaah' AND DATE_FORMAT(tanggal_setoran, '%Y-%m') = ?`,
    [periode]
  );

  res.json({ totalSantri, totalBulanIni, totalZiyadah, totalMurajaah });
});

// POST /api/setoran
router.post('/', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Hanya admin atau ustaz yang dapat mencatat setoran.' });
  }

  const {
    santri_id, jenis_setoran, surah_id, ayat_mulai, ayat_selesai, catatan, tanggal_setoran,
  } = req.body || {};

  if (!santri_id || !jenis_setoran || !surah_id || !ayat_mulai || !ayat_selesai) {
    return res.status(400).json({ error: 'Data setoran wajib dilengkapi.' });
  }

  if (Number(ayat_selesai) < Number(ayat_mulai)) {
    return res.status(400).json({ error: 'Ayat selesai tidak boleh lebih kecil dari ayat mulai.' });
  }

  const id = crypto.randomUUID();
  const tanggal = tanggal_setoran || new Date().toISOString().split('T')[0];

  await pool.execute(
    `INSERT INTO setoran (id, santri_id, ustaz_id, jenis_setoran, surah_id, ayat_mulai, ayat_selesai, catatan, tanggal_setoran)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, santri_id, req.user.id, jenis_setoran, Number(surah_id), Number(ayat_mulai), Number(ayat_selesai), catatan || null, tanggal]
  );

  res.status(201).json({ message: 'Setoran berhasil dicatat.', id });
});

// PUT /api/setoran/:id (khusus admin & ustaz)
router.put('/:id', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Hanya admin atau ustaz yang dapat mengedit setoran.' });
  }

  const {
    santri_id, jenis_setoran, surah_id, ayat_mulai, ayat_selesai, catatan, tanggal_setoran,
  } = req.body || {};

  if (!santri_id || !jenis_setoran || !surah_id || !ayat_mulai || !ayat_selesai) {
    return res.status(400).json({ error: 'Data setoran wajib dilengkapi.' });
  }

  if (!['ziyadah', 'murajaah'].includes(jenis_setoran)) {
    return res.status(400).json({ error: 'Jenis setoran tidak valid.' });
  }

  if (Number(ayat_selesai) < Number(ayat_mulai)) {
    return res.status(400).json({ error: 'Ayat selesai tidak boleh lebih kecil dari ayat mulai.' });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE setoran
       SET santri_id = ?,
           jenis_setoran = ?,
           surah_id = ?,
           ayat_mulai = ?,
           ayat_selesai = ?,
           catatan = ?,
           tanggal_setoran = COALESCE(?, tanggal_setoran)
       WHERE id = ?`,
      [
        santri_id,
        jenis_setoran,
        Number(surah_id),
        Number(ayat_mulai),
        Number(ayat_selesai),
        catatan || null,
        tanggal_setoran || null,
        req.params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Data setoran tidak ditemukan.' });
    }

    res.json({ message: 'Setoran berhasil diperbarui.' });
  } catch (err) {
    console.error('Update setoran error:', err);
    res.status(500).json({ error: 'Gagal memperbarui data setoran.' });
  }
});

// DELETE /api/setoran/:id (khusus admin & ustaz)
router.delete('/:id', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Akses ditolak.' });
  }

  const [result] = await pool.execute('DELETE FROM setoran WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Data setoran tidak ditemukan.' });
  }

  res.json({ message: 'Setoran berhasil dihapus.' });
});

module.exports = router;