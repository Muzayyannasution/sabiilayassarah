const express = require('express');
const { pool } = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/surah
router.get('/', verifyToken, async (req, res) => {
    const [surah] = await pool.query('SELECT * FROM surah ORDER BY id ASC');
    res.json({ surah });
});

module.exports = router;