import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import listingRoutes from './routes/listings.js';
import bookingRoutes from './routes/bookings.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Create server/.env using .env.example.');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Roamly API' }));
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/bookings', bookingRoutes);

app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === 'MulterError') return res.status(400).json({ message: error.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 5 MB or smaller.' : 'There was a problem uploading your images.' });
  if (error.message?.includes('Only JPG')) return res.status(400).json({ message: error.message });
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid ID format.' });
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Roamly API running at http://localhost:${PORT}`)))
  .catch((error) => {
    console.error('Could not start the API:', error.message);
    process.exit(1);
  });
