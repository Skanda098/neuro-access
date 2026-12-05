import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import profileRoutes from './routes/profileRoutes.js';
import adapterRoutes from './routes/adapterRoutes.js';

dotenv.config();
connectDB();

const app = express();

app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: Boolean(process.env.ALLOWED_ORIGIN)
  })
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'NeuroAccess API',
    dbConnected: mongoose.connection.readyState === 1,
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'YOUR_ACTUAL_GEMINI_API_KEY_HERE'
    )
  });
});

app.use('/api/profile', profileRoutes);
app.use('/api/adapter', adapterRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
