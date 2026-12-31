const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { pool } = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/users?role=ortu
router.get('/', verifyToken, async (req, res) => {
  if (!['admin', 'ustaz'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Akses ditolak.' });
  }

  const { role } = req.query;
  let query = 'SELECT id, nama, email, role, nomor_telepon, created_at FROM users';
  const params = [];

  if (role) {
    query += ' WHERE role = ?';
    params.push(role);
  }

  query += ' ORDER BY created_at DESC';
  const [users] = await pool.execute(query, params);
  res.json({ users });
});

// POST /api/users (khusus admin membuat akun baru)
router.post('/', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin yang dapat menambah pengguna.' });
  }

  const { nama, email, password, role, nomor_telepon } = req.body;
  if (!nama || !email || !password || !role) {
    return res.status(400).json({ error: 'Nama, email, kata sandi, dan role wajib diisi.' });
  }

  const [existingRows] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (existingRows.length > 0) {
    return res.status(409).json({ error: 'Email sudah terdaftar.' });
  }

  const id = crypto.randomUUID();
  const hash = await bcrypt.hash(password, 10);

  await pool.execute(
    'INSERT INTO users (id, nama, email, password_hash, role, nomor_telepon) VALUES (?, ?, ?, ?, ?, ?)',
    [id, nama, email, hash, role, nomor_telepon || null]
  );

  res.status(201).json({
    message: 'Pengguna berhasil ditambahkan.',
    user: { id, nama, email, role, nomor_telepon: nomor_telepon || null },
  });
});

// DELETE /api/users/:id (khusus admin)
router.delete('/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Hanya admin yang dapat menghapus pengguna.' });
  }

  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'Tidak dapat menghapus akun sendiri.' });
  }

  const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: 'Pengguna tidak ditemukan.' });
  }

  res.json({ message: 'Pengguna berhasil dihapus.' });
});

module.exports = router;