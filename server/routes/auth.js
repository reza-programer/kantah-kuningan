import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

const router = express.Router();
const JWT_SECRET = 'simtah_super_secret_key_2026';

// Register
router.post('/register', async (req, res) => {
  const { nama, username, email, noTelp, password } = req.body;
  
  if (!nama || !username || !email || !password) {
    return res.status(400).json({ error: 'Data tidak lengkap' });
  }

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Username atau Email sudah terdaftar!' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const tanggalDaftar = new Date().toISOString().split('T')[0];

    const [result] = await pool.query(
      'INSERT INTO users (nama, username, email, noTelp, password_hash, role, status, tanggalDaftar) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [nama, username, email, noTelp || null, passwordHash, 'Masyarakat', 'Aktif', tanggalDaftar]
    );

    res.status(201).json({ message: 'Registrasi berhasil', userId: result.insertId });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Terjadi kesalahan pada server' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Username atau password salah!' });
    }

    const user = users[0];
    
    if (user.status !== 'Aktif') {
      return res.status(403).json({ error: 'Akun Anda tidak aktif' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Username atau password salah!' });
    }

    await pool.query('UPDATE users SET lastLogin = NOW() WHERE id = ?', [user.id]);
    const token = jwt.sign({ id: user.id, role: user.role, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
    const { password_hash, ...safeUser } = user;

    res.json({ token, user: safeUser });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Terjadi kesalahan pada server', detail: error.message, stack: error.stack });
  }
});

export default router;
