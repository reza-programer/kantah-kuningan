import express from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';

const router = express.Router();
const JWT_SECRET = 'simtah_super_secret_key_2026';

// Middleware verify token
function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(header.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token tidak valid' });
  }
}

// GET /api/chat/rooms — list semua room chat user ini
router.get('/rooms', auth, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'Masyarakat') {
      // masyarakat hanya lihat room milik sendiri
      [rows] = await pool.query(`
        SELECT r.id, r.created_at,
               u.nama AS masyarakat_nama, u.id AS masyarakat_id,
               (
                 SELECT pesan FROM chat_messages
                 WHERE room_id = r.id ORDER BY created_at DESC LIMIT 1
               ) AS last_message,
               (
                 SELECT created_at FROM chat_messages
                 WHERE room_id = r.id ORDER BY created_at DESC LIMIT 1
               ) AS last_time,
               (
                 SELECT COUNT(*) FROM chat_messages
                 WHERE room_id = r.id AND is_read = 0 AND sender_role != 'Masyarakat'
               ) AS unread_count
        FROM chat_rooms r
        JOIN users u ON u.id = r.masyarakat_id
        WHERE r.masyarakat_id = ?
        ORDER BY last_time DESC
      `, [req.user.id]);
    } else {
      // Admin/Petugas lihat semua room
      [rows] = await pool.query(`
        SELECT r.id, r.created_at,
               u.nama AS masyarakat_nama, u.id AS masyarakat_id,
               (
                 SELECT pesan FROM chat_messages
                 WHERE room_id = r.id ORDER BY created_at DESC LIMIT 1
               ) AS last_message,
               (
                 SELECT created_at FROM chat_messages
                 WHERE room_id = r.id ORDER BY created_at DESC LIMIT 1
               ) AS last_time,
               (
                 SELECT COUNT(*) FROM chat_messages
                 WHERE room_id = r.id AND is_read = 0 AND sender_role = 'Masyarakat'
               ) AS unread_count
        FROM chat_rooms r
        JOIN users u ON u.id = r.masyarakat_id
        ORDER BY last_time DESC
      `);
    }
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/chat/rooms — buat room baru (masyarakat)
router.post('/rooms', auth, async (req, res) => {
  try {
    // cek apakah sudah punya room
    const [existing] = await pool.query('SELECT id FROM chat_rooms WHERE masyarakat_id = ?', [req.user.id]);
    if (existing.length > 0) {
      return res.json({ id: existing[0].id });
    }
    const [result] = await pool.query('INSERT INTO chat_rooms (masyarakat_id) VALUES (?)', [req.user.id]);
    res.json({ id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/chat/rooms/:id/messages
router.get('/rooms/:id/messages', auth, async (req, res) => {
  try {
    const [msgs] = await pool.query(`
      SELECT m.id, m.pesan, m.sender_id, m.sender_role, m.created_at, m.is_read,
             u.nama AS sender_nama
      FROM chat_messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.room_id = ?
      ORDER BY m.created_at ASC
    `, [req.params.id]);
    res.json(msgs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/chat/rooms/:id/messages — kirim pesan
router.post('/rooms/:id/messages', auth, async (req, res) => {
  const { pesan } = req.body;
  if (!pesan || !pesan.trim()) return res.status(400).json({ error: 'Pesan kosong' });
  try {
    const [result] = await pool.query(
      'INSERT INTO chat_messages (room_id, sender_id, sender_role, pesan) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, req.user.role, pesan.trim()]
    );
    const [msg] = await pool.query(`
      SELECT m.id, m.pesan, m.sender_id, m.sender_role, m.created_at, m.is_read,
             u.nama AS sender_nama
      FROM chat_messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.id = ?
    `, [result.insertId]);
    res.json(msg[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/chat/rooms/:id/read — tandai dibaca
router.put('/rooms/:id/read', auth, async (req, res) => {
  try {
    const senderRole = req.user.role === 'Masyarakat' ? 'Masyarakat' : null;
    if (senderRole) {
      // masyarakat baca pesan dari admin
      await pool.query(
        'UPDATE chat_messages SET is_read = 1 WHERE room_id = ? AND sender_role != ?',
        [req.params.id, 'Masyarakat']
      );
    } else {
      // admin baca pesan dari masyarakat
      await pool.query(
        'UPDATE chat_messages SET is_read = 1 WHERE room_id = ? AND sender_role = ?',
        [req.params.id, 'Masyarakat']
      );
    }
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
