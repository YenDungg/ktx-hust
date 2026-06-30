require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const db = require('./config/database');

const app = express();
const bodyLimit = process.env.REQUEST_BODY_LIMIT || '15mb';

async function seedDemoDataIfRequested() {
  if (process.env.AUTO_SEED_DEMO !== 'true') return;

  const count = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (count > 0) return;

  const { seed } = require('./database/seed');
  await seed();
}

function bootDatabase() {
  if (!bootPromise) {
    bootPromise = db.initDatabase().then(seedDemoDataIfRequested);
  }
  return bootPromise;
}

async function ensureDatabaseReady(req, res, next) {
  try {
    await bootDatabase();
    next();
  } catch (err) {
    next(err);
  }
}

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json({ limit: bodyLimit }));
app.use(express.urlencoded({ extended: true, limit: bodyLimit }));

// ======================================================
// ROUTES
// ======================================================
app.use('/api', routes);

// Route kiểm tra server đang chạy
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server KTX is running', time: new Date().toISOString() });
});

app.use('/api', ensureDatabaseReady, routes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} does not exist.` });
});

app.use(errorHandler);

module.exports = app;
