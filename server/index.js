import express from 'express';
import cors from 'cors';
import { initDB } from './db.js';
import authRoutes from './routes/auth.js';
import pengajuanRoutes from './routes/pengajuan.js';
import notifikasiRoutes from './routes/notifikasi.js';
import tanahRoutes from './routes/tanah.js';
import chatRoutes from './routes/chat.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pengajuan', pengajuanRoutes);
app.use('/api/notifikasi', notifikasiRoutes);
app.use('/api/tanah', tanahRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'SIMTAH API is running' });
});

// Start server
async function startServer() {
  await initDB();
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();
