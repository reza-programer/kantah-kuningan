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

// GET all notifikasi for user
router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notifikasi WHERE userId = ? ORDER BY waktu DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching notifikasi:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// PUT mark notification as read
router.put('/:id/read', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE notifikasi SET dibaca = 1 WHERE id = ? AND userId = ?', [id, req.user.id]);
    res.json({ message: 'Notifikasi dibaca' });
  } catch (error) {
    console.error('Error updating notifikasi:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// PUT mark all as read
router.put('/read-all', authenticate, async (req, res) => {
  try {
    await pool.query('UPDATE notifikasi SET dibaca = 1 WHERE userId = ? AND dibaca = 0', [req.user.id]);
    res.json({ message: 'Semua notifikasi ditandai sudah dibaca' });
  } catch (error) {
    console.error('Error updating all notifikasi:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

export default router;
