import express from 'express';
import { pool } from '../db.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = 'simtah_super_secret_key_2026';

// Middleware to authenticate JWT
const authenticate = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ message: 'Akses ditolak. Token tidak ada.' });
  
  const token = authHeader.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ message: 'Token tidak valid.' });
  }
};

// GET all pengajuan (filter by user role)
router.get('/', authenticate, async (req, res) => {
  try {
    let query = `
      SELECT p.*, u.nama as namaPemohon, u.email as emailPemohon, p.nik, p.noTelp, p.alamat,
      (SELECT nama FROM users WHERE id = p.petugasId) as petugas
      FROM pengajuan p
      JOIN users u ON p.userId = u.id
      ORDER BY p.id DESC
    `;
    let params = [];

    // If Masyarakat, only show their own pengajuan
    if (req.user.role === 'Masyarakat') {
      query = `
        SELECT p.*, u.nama as namaPemohon, u.email as emailPemohon, p.nik, p.noTelp, p.alamat,
        (SELECT nama FROM users WHERE id = p.petugasId) as petugas
        FROM pengajuan p
        JOIN users u ON p.userId = u.id
        WHERE p.userId = ?
        ORDER BY p.id DESC
      `;
      params = [req.user.id];
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching pengajuan:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// POST new pengajuan
router.post('/', authenticate, async (req, res) => {
  try {
    const { jenisPelayanan, lokasiTanah, luasTanah, dokumen, nik, noTelp, alamat } = req.body;
    
    // Generate noRegistrasi
    const year = new Date().getFullYear();
    const [countRows] = await pool.query('SELECT COUNT(*) as count FROM pengajuan');
    const noReg = `BPN-KNG-${year}-${String(countRows[0].count + 1).padStart(3, '0')}`;
    
    const timeline = [
      { tahap: 'Berkas Diterima', status: 'done', tanggal: new Date().toISOString().split('T')[0], keterangan: 'Berkas pengajuan telah diterima' },
      { tahap: 'Verifikasi Berkas', status: 'pending', tanggal: null, keterangan: '' },
      { tahap: 'Survey Lapangan', status: 'pending', tanggal: null, keterangan: '' },
      { tahap: 'Penerbitan Sertifikat', status: 'pending', tanggal: null, keterangan: '' },
      { tahap: 'Selesai', status: 'pending', tanggal: null, keterangan: '' },
    ];
    
    const [result] = await pool.query(`
      INSERT INTO pengajuan (noRegistrasi, userId, jenisPelayanan, lokasiTanah, luasTanah, timeline, dokumen, tanggalPengajuan, nik, noTelp, alamat)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [noReg, req.user.id, jenisPelayanan, lokasiTanah, luasTanah, JSON.stringify(timeline), JSON.stringify(dokumen || []), new Date().toISOString().split('T')[0], nik, noTelp, alamat]);
    
    res.status(201).json({ message: 'Pengajuan berhasil dibuat', noRegistrasi: noReg, id: result.insertId });
  } catch (error) {
    console.error('Error creating pengajuan:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// PUT update status
router.put('/:id/status', authenticate, async (req, res) => {
  if (req.user.role === 'Masyarakat') {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }
  
  try {
    const { id } = req.params;
    const { statusTerakhir, progres, timeline, catatan, petugasId } = req.body;
    
    let updateQuery = 'UPDATE pengajuan SET ';
    const params = [];
    
    if (statusTerakhir) { updateQuery += 'statusTerakhir = ?, '; params.push(statusTerakhir); }
    if (progres !== undefined) { updateQuery += 'progres = ?, '; params.push(progres); }
    if (timeline) { updateQuery += 'timeline = ?, '; params.push(JSON.stringify(timeline)); }
    if (catatan) { updateQuery += 'catatan = ?, '; params.push(catatan); }
    if (petugasId) { updateQuery += 'petugasId = ?, '; params.push(petugasId); }
    
    updateQuery = updateQuery.slice(0, -2); // remove last comma
    updateQuery += ' WHERE id = ?';
    params.push(id);
    
    await pool.query(updateQuery, params);
    res.json({ message: 'Status pengajuan berhasil diupdate' });
  } catch (error) {
    console.error('Error updating pengajuan:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

export default router;
