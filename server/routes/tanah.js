import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// GET all tanah
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tanah ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching tanah:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

// GET single tanah by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM tanah WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Data tanah tidak ditemukan' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching detail tanah:', error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server' });
  }
});

export default router;
