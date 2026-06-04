import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  port: 3307,
  database: 'simtah_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function initDB() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      port: 3307
    });
    
    // Create DB if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`simtah_db\`;`);
    await connection.end();

    // Now connect to the pool and create tables
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(100) NOT NULL,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL,
        noTelp VARCHAR(20),
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('Admin', 'Petugas', 'Masyarakat') DEFAULT 'Masyarakat',
        status ENUM('Aktif', 'Nonaktif') DEFAULT 'Aktif',
        avatar VARCHAR(255),
        wilayah VARCHAR(100) DEFAULT '-',
        tanggalDaftar DATE,
        lastLogin DATETIME
      );
    `;

    const createPengajuanTable = `
      CREATE TABLE IF NOT EXISTS pengajuan (
        id INT AUTO_INCREMENT PRIMARY KEY,
        noRegistrasi VARCHAR(50) NOT NULL UNIQUE,
        userId INT NOT NULL,
        jenisPelayanan VARCHAR(100) NOT NULL,
        lokasiTanah TEXT NOT NULL,
        luasTanah VARCHAR(50),
        statusTerakhir VARCHAR(50) DEFAULT 'Diproses',
        progres INT DEFAULT 20,
        timeline JSON,
        dokumen JSON,
        catatan TEXT,
        petugasId INT,
        tanggalPengajuan DATE,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (petugasId) REFERENCES users(id) ON DELETE SET NULL
      );
    `;

    const createNotifikasiTable = `
      CREATE TABLE IF NOT EXISTS notifikasi (
        id INT AUTO_INCREMENT PRIMARY KEY,
        judul VARCHAR(255) NOT NULL,
        pesan TEXT NOT NULL,
        tipe VARCHAR(50) DEFAULT 'info',
        waktu DATETIME NOT NULL,
        dibaca BOOLEAN DEFAULT FALSE,
        userId INT,
        link VARCHAR(255),
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      );
    `;

    const createTanahTable = `
      CREATE TABLE IF NOT EXISTS tanah (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nib VARCHAR(50) NOT NULL UNIQUE,
        noSertifikat VARCHAR(50) NOT NULL,
        jenisSertifikat VARCHAR(50),
        namaPemilik VARCHAR(100),
        nik VARCHAR(50),
        alamatPemilik TEXT,
        lokasiDesa VARCHAR(100),
        lokasiKecamatan VARCHAR(100),
        lokasiKabupaten VARCHAR(100),
        luas INT,
        satuan VARCHAR(10),
        statusHukum VARCHAR(50),
        penggunaan VARCHAR(50),
        koordinat JSON,
        bentuk JSON,
        tanggalTerbit DATE,
        tanggalBerakhir DATE,
        hargaNJOP DECIMAL(15, 2),
        keteranganLain TEXT,
        riwayat JSON
      );
    `;

    const createChatRoomsTable = `
      CREATE TABLE IF NOT EXISTS chat_rooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        masyarakat_id INT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (masyarakat_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `;

    const createChatMessagesTable = `
      CREATE TABLE IF NOT EXISTS chat_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        room_id INT NOT NULL,
        sender_id INT NOT NULL,
        sender_role ENUM('Admin', 'Petugas', 'Masyarakat') NOT NULL,
        pesan TEXT NOT NULL,
        is_read TINYINT(1) DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (room_id) REFERENCES chat_rooms(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `;

    await pool.query(createUsersTable);
    await pool.query(createPengajuanTable);
    await pool.query(createNotifikasiTable);
    await pool.query(createTanahTable);
    await pool.query(createChatRoomsTable);
    await pool.query(createChatMessagesTable);
    
    // Seed initial admin, petugas, and masyarakat if empty
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM users');
    if (rows[0].count === 0) {
      const bcrypt = await import('bcryptjs');
      const salt = await bcrypt.default.genSalt(10);
      const pass = await bcrypt.default.hash('password123', salt);
      const adminPass = await bcrypt.default.hash('admin123', salt);
      const petugasPass = await bcrypt.default.hash('petugas123', salt);
      
      await pool.query(`
        INSERT INTO users (id, nama, username, email, noTelp, password_hash, role, status) VALUES 
        (1, 'Administrator', 'admin', 'admin@simtah.go.id', '08111111111', ?, 'Admin', 'Aktif'),
        (2, 'Budi Santoso', 'budi.santoso', 'budi@simtah.go.id', '08222222222', ?, 'Petugas', 'Aktif'),
        (3, 'Asep Sunandar', 'asep', 'asep@gmail.com', '08333333333', ?, 'Masyarakat', 'Aktif')
      `, [adminPass, petugasPass, pass]);
      
      console.log("Seeded initial users!");

      // Seed Pengajuan
      const timelineJSON = JSON.stringify([
        { tahap: 'Berkas Diterima', status: 'done', tanggal: '2025-01-05', keterangan: 'Berkas pengajuan telah diterima oleh petugas loket' },
        { tahap: 'Verifikasi Berkas', status: 'done', tanggal: '2025-01-08', keterangan: 'Berkas telah diverifikasi dan dinyatakan lengkap' },
        { tahap: 'Survey Lapangan', status: 'done', tanggal: '2025-01-15', keterangan: 'Survey dan pengukuran bidang tanah telah selesai' },
        { tahap: 'Penerbitan Sertifikat', status: 'done', tanggal: '2025-01-28', keterangan: 'Sertifikat sedang dalam proses penerbitan' },
        { tahap: 'Selesai', status: 'done', tanggal: '2025-02-03', keterangan: 'Sertifikat telah selesai dan siap diambil' }
      ]);
      const dokumenJSON = JSON.stringify([
        { nama: 'KTP_Asep.pdf', tipe: 'KTP', status: 'Disetujui', ukuran: '1.2 MB' },
        { nama: 'KK_Asep.pdf', tipe: 'KK', status: 'Disetujui', ukuran: '0.8 MB' }
      ]);
      
      await pool.query(`
        INSERT INTO pengajuan (noRegistrasi, userId, jenisPelayanan, lokasiTanah, luasTanah, statusTerakhir, progres, timeline, dokumen, catatan, petugasId, tanggalPengajuan) VALUES 
        ('BPN-KNG-2025-001', 3, 'Pendaftaran Tanah Pertama Kali (PTSL)', 'Desa Cigugur, Kec. Cigugur', '250 m²', 'Selesai', 100, ?, ?, 'Pengajuan berjalan lancar tanpa kendala', 2, '2025-01-05')
      `, [timelineJSON, dokumenJSON]);

      // Seed Notifikasi
      await pool.query(`
        INSERT INTO notifikasi (judul, pesan, tipe, waktu, dibaca, userId, link) VALUES 
        ('Pengajuan Selesai', 'Pengajuan BPN-KNG-2025-001 Anda telah selesai diproses. Sertifikat siap diambil.', 'success', '2025-02-03 10:30:00', false, 3, '/pengajuan/tracking'),
        ('Pengajuan Baru Masuk', 'Ada pengajuan baru (BPN-KNG-2025-001). Segera proses verifikasi.', 'info', '2025-01-05 08:45:00', false, 2, '/pengajuan/daftar')
      `);
      // Seed Tanah
      const koordinatJSON = JSON.stringify([-6.9875, 108.4621]);
      const bentukJSON = JSON.stringify([[-6.9870, 108.4618], [-6.9870, 108.4624], [-6.9880, 108.4624], [-6.9880, 108.4618]]);
      const riwayatJSON = JSON.stringify([{ tanggal: '2021-03-15', kejadian: 'Penerbitan Sertifikat Pertama', pelaku: 'Kantah Kuningan' }]);
      
      await pool.query(`
        INSERT INTO tanah (nib, noSertifikat, jenisSertifikat, namaPemilik, nik, alamatPemilik, lokasiDesa, lokasiKecamatan, lokasiKabupaten, luas, satuan, statusHukum, penggunaan, koordinat, bentuk, tanggalTerbit, hargaNJOP, keteranganLain, riwayat)
        VALUES ('NIB.3208.2021.00001', 'SHM-3208-000001', 'Sertifikat Hak Milik (SHM)', 'Asep Sunandar', '3208011205890001', 'Jl. Siliwangi No. 12, Cigugur, Kuningan', 'Desa Cigugur', 'Kec. Cigugur', 'Kab. Kuningan', 250, 'm²', 'Bersih', 'Perumahan', ?, ?, '2021-03-15', 850000, 'Tidak ada sengketa', ?)
      `, [koordinatJSON, bentukJSON, riwayatJSON]);

      console.log("Seeded initial pengajuan, notifikasi, and tanah!");
    }

    console.log("Database & tables initialized successfully!");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
}
