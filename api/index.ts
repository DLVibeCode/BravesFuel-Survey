import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { Pool } from 'pg';
import { mockDb } from '../src/data/mockDb';

const app = express();

// Security & Anti-Bankruptcy Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disabled to allow Vite's inline scripts during dev/preview
}));
app.use(cors());
app.use(express.json({ limit: '10kb' })); // Prevent massive payload attacks

// Rate Limiting: Protect against DDoS and bot spam
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', apiLimiter);

// PostgreSQL Connection Pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL || 'postgresql://postgres:postgres@localhost:5432/postgres',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined
});

// Initialize Database Schema
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS surveys (
        id SERIAL PRIMARY KEY,
        payload TEXT,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    const { rows } = await pool.query('SELECT COUNT(*) as count FROM surveys');
    if (parseInt(rows[0].count) === 0) {
      console.log('Seeding database with initial intelligence...');
      for (const survey of mockDb) {
        await pool.query('INSERT INTO surveys (payload) VALUES ($1)', [JSON.stringify(survey)]);
      }
      console.log('Database seeded successfully.');
    }
  } catch (error) {
    console.error('DB Init Error:', error);
  }
};

initDb();

// API Route: Capture Survey Data
app.post('/api/surveys', async (req, res) => {
  try {
    await pool.query('INSERT INTO surveys (payload) VALUES ($1)', [JSON.stringify(req.body)]);
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to save survey:', error);
    res.status(500).json({ error: 'Failed to save survey' });
  }
});

// API Route: Fetch Analytics Data for Dashboard
app.get('/api/analytics', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT payload, "createdAt" FROM surveys ORDER BY "createdAt" DESC');
    const data = rows.map((row: any) => ({
      ...JSON.parse(row.payload),
      _createdAt: row.createdAt
    }));
    res.json(data);
  } catch (error) {
    console.error('Failed to fetch analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

export default app;
