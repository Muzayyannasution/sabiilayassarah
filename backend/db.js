const fs = require('fs');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
require('dotenv').config();

let sslConfig;
if (process.env.DB_SSL === 'true') {
  sslConfig = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  if (process.env.DB_CA_CERT) {
    sslConfig.ca = process.env.DB_CA_CERT.replace(/\\n/g, '\n');
  } else if (process.env.DB_CA_PATH) {
    sslConfig.ca = fs.readFileSync(process.env.DB_CA_PATH, 'utf8');
  }
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sabiilayassarah',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(sslConfig ? { ssl: sslConfig } : {}),
});

async function initDB() {
  // 1. Buat tabel jika belum ada
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(36) PRIMARY KEY,
      nama VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('admin', 'ustaz', 'ortu') NOT NULL,
      nomor_telepon VARCHAR(30) NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS santri (
      id VARCHAR(36) PRIMARY KEY,
      nama VARCHAR(100) NOT NULL,
      nama_ortu VARCHAR(100) NULL,
      nomor_telepon VARCHAR(30) NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS surah (
      id INT PRIMARY KEY,
      nama_surah VARCHAR(100) NOT NULL UNIQUE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS setoran (
      id VARCHAR(36) PRIMARY KEY,
      santri_id VARCHAR(36) NOT NULL,
      ustaz_id VARCHAR(36) NOT NULL,
      jenis_setoran ENUM('ziyadah', 'murajaah') NOT NULL,
      surah_id INT NOT NULL,
      ayat_mulai INT NOT NULL,
      ayat_selesai INT NOT NULL,
      catatan TEXT NULL,
      tanggal_setoran DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (santri_id) REFERENCES santri(id) ON DELETE CASCADE,
      FOREIGN KEY (ustaz_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (surah_id) REFERENCES surah(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS hafalan_awal (
      id VARCHAR(36) PRIMARY KEY,
      santri_id VARCHAR(36) NOT NULL,
      tipe ENUM('juz', 'surah') NOT NULL,
      juz TINYINT UNSIGNED NULL,
      surah_id INT NULL,
      ayat_mulai INT NULL,
      ayat_selesai INT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_hafalan_awal_santri (santri_id),
      FOREIGN KEY (santri_id) REFERENCES santri(id) ON DELETE CASCADE
    )
  `);

  // 2. Seed akun admin default jika belum ada
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@sabiilayassarah.com';
  const adminName = process.env.ADMIN_NAME || 'Admin Sabiilayassarah';
  const adminPassword = process.env.ADMIN_PASSWORD;

  const [adminRows] = await pool.execute(
    'SELECT id FROM users WHERE email = ?',
    [adminEmail]
  );
  if (adminRows.length === 0) {
    if (!adminPassword) {
      console.warn('Peringatan: ADMIN_PASSWORD belum diisi di env, seed akun admin dilewati.');
    } else {
      const hash = await bcrypt.hash(adminPassword, 10);
      await pool.execute(
        'INSERT INTO users (id, nama, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [crypto.randomUUID(), adminName, adminEmail, hash, 'admin']
      );
      console.log('Seed akun admin berhasil ditambahkan.');
    }
  }

  // 3. Seed 114 surah (Al-Fatihah - An-Nas) jika tabel kosong
  const [surahCountRows] = await pool.query('SELECT COUNT(*) AS total FROM surah');
  if (surahCountRows[0].total === 0) {
    const daftarSurah = [
      [1, 'Al-Fatihah'], [2, 'Al-Baqarah'], [3, "Ali 'Imran"], [4, 'An-Nisa'],
      [5, "Al-Ma'idah"], [6, "Al-An'am"], [7, "Al-A'raf"], [8, 'Al-Anfal'],
      [9, 'At-Taubah'], [10, 'Yunus'], [11, 'Hud'], [12, 'Yusuf'],
      [13, "Ar-Ra'd"], [14, 'Ibrahim'], [15, 'Al-Hijr'], [16, 'An-Nahl'],
      [17, 'Al-Isra'], [18, 'Al-Kahf'], [19, 'Maryam'], [20, 'Taha'],
      [21, 'Al-Anbiya'], [22, 'Al-Hajj'], [23, "Al-Mu'minun"], [24, 'An-Nur'],
      [25, 'Al-Furqan'], [26, "Asy-Syu'ara"], [27, 'An-Naml'], [28, 'Al-Qasas'],
      [29, 'Al-Ankabut'], [30, 'Ar-Rum'], [31, 'Luqman'], [32, 'As-Sajdah'],
      [33, 'Al-Ahzab'], [34, 'Saba'], [35, 'Fatir'], [36, 'Yasin'],
      [37, 'As-Saffat'], [38, 'Sad'], [39, 'Az-Zumar'], [40, 'Ghafir'],
      [41, 'Fussilat'], [42, 'Asy-Syura'], [43, 'Az-Zukhruf'], [44, 'Ad-Dukhan'],
      [45, 'Al-Jasiyah'], [46, 'Al-Ahqaf'], [47, 'Muhammad'], [48, 'Al-Fath'],
      [49, 'Al-Hujurat'], [50, 'Qaf'], [51, 'Az-Zariyat'], [52, 'At-Tur'],
      [53, 'An-Najm'], [54, 'Al-Qamar'], [55, 'Ar-Rahman'], [56, "Al-Waqi'ah"],
      [57, 'Al-Hadid'], [58, 'Al-Mujadilah'], [59, 'Al-Hasyr'], [60, 'Al-Mumtahanah'],
      [61, 'As-Saff'], [62, "Al-Jumu'ah"], [63, 'Al-Munafiqun'], [64, 'At-Tagabun'],
      [65, 'At-Talaq'], [66, 'At-Tahrim'], [67, 'Al-Mulk'], [68, 'Al-Qalam'],
      [69, 'Al-Haqqah'], [70, "Al-Ma'arij"], [71, 'Nuh'], [72, 'Al-Jinn'],
      [73, 'Al-Muzzammil'], [74, 'Al-Muddassir'], [75, 'Al-Qiyamah'], [76, 'Al-Insan'],
      [77, 'Al-Mursalat'], [78, 'An-Naba'], [79, "An-Nazi'at"], [80, 'Abasa'],
      [81, 'At-Takwir'], [82, 'Al-Infitar'], [83, 'Al-Mutaffifin'], [84, 'Al-Insyiqaq'],
      [85, 'Al-Buruj'], [86, 'At-Tariq'], [87, "Al-A'la"], [88, 'Al-Gasyiyah'],
      [89, 'Al-Fajr'], [90, 'Al-Balad'], [91, 'Asy-Syams'], [92, 'Al-Lail'],
      [93, 'Ad-Duha'], [94, 'Asy-Syarh'], [95, 'At-Tin'], [96, "Al-'Alaq"],
      [97, 'Al-Qadr'], [98, 'Al-Bayyinah'], [99, 'Az-Zalzalah'], [100, "Al-'Adiyat"],
      [101, "Al-Qari'ah"], [102, 'At-Takasur'], [103, "Al-'Asr"], [104, 'Al-Humazah'],
      [105, 'Al-Fil'], [106, 'Quraisy'], [107, "Al-Ma'un"], [108, 'Al-Kausar'],
      [109, 'Al-Kafirun'], [110, 'An-Nasr'], [111, 'Al-Lahab'], [112, 'Al-Ikhlas'],
      [113, 'Al-Falaq'], [114, 'An-Nas'],
    ];

    await pool.query('INSERT INTO surah (id, nama_surah) VALUES ?', [daftarSurah]);
    console.log('Seed 114 surah berhasil ditambahkan.');
  }

  console.log('Koneksi MySQL & inisialisasi tabel siap.');
}

module.exports = { pool, initDB };