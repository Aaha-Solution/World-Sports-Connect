import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from './config/db.js';
import './models/User.js';
import './models/Player.js';
import './models/PlayerCampaignHistory.js';
import './models/PlayerMedia.js';
import './models/MedicalCampaign.js';
import './models/SportsCampaign.js';
import userRoutes from './routes/userRoutes.js';
import playerRoutes from './routes/playerRoutes.js';
import medicalRoutes from './routes/medicalRoutes.js';
import sportsRoutes from './routes/sportsRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: process.env.DB_NAME || 'fifaSelection' });
});

app.use('/api/users', userRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/medical', medicalRoutes);
app.use('/api/sports', sportsRoutes);
app.use('/api/media', mediaRoutes);

connectDatabase()
  .then(() => {
    console.log(`Connected to MySQL database: ${process.env.DB_NAME || 'fifaSelection'}`);
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to connect to MySQL:', error.message);
    process.exit(1);
  });
