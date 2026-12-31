require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDB } = require('./db');

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const surahRoutes = require('./routes/surah');
const setoranRoutes = require('./routes/setoran');
const exportRoutes = require('./routes/export');
const santriRoutes = require('./routes/santri');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',')
        .map((url) => url.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : []),
  'http://localhost:5173',
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS.'));
    },
    credentials: true,
  })
);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok', pesan: 'API Sabiilayassarah berjalan.' });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok', pesan: 'Backend Express Sabiilayassarah aktif!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/surah', surahRoutes);
app.use('/api/setoran', setoranRoutes);
app.use('/api/santri', santriRoutes);
app.use('/api/export', exportRoutes);

// Handler error umum agar respons tetap JSON
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  if (err.message === 'Origin tidak diizinkan oleh CORS.') {
    return res.status(403).json({ error: err.message });
  }
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

initDB()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server berjalan di port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Gagal koneksi ke MySQL:', err.message);
    process.exit(1);
  });