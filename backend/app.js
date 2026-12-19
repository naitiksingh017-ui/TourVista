require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { connectDatabase } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./seed/seedData');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const tourismRecordRoutes = require('./routes/tourismRecordRoutes');
const userRoutes = require('./routes/userRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const databricksRoutes = require('./routes/databricksRoutes');

let readyPromise = null;

/**
 * Ensure database connectivity and initial seed data once per process/cold start.
 */
async function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDatabase();
      await seedDatabaseIfEmpty();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'TourVista Smart Tourism API',
    timestamp: new Date().toISOString(),
  });
});

// Lazy DB/seed initialization middleware for serverless (Vercel) & standard server
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureReady();
    return next();
  } catch (err) {
    return next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/tourism-records', tourismRecordRoutes);
app.use('/api/users', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/databricks', databricksRoutes);

// Serve built React frontend in standalone Node production mode
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
if (!process.env.VERCEL && fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app, ensureReady };
