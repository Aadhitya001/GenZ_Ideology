const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { ensureConnected } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true
  })
);
app.use(
  express.json({
    limit: '1mb',
    verify: (req, res, buf) => {
      req.rawBody = buf.toString('utf8');
    }
  })
);

// Ensure DB connection (for serverless environments like Vercel)
app.use('/api', async (req, res, next) => {
  try {
    await ensureConnected();
    next();
  } catch (err) {
    console.error('Database connection error:', err.message);
    const isWhitelist = /whitelist|not authorized|timed out|could not connect/i.test(err.message || '');
    res.status(500).json({
      message: isWhitelist
        ? 'MongoDB Atlas blocked server IP. Add 0.0.0.0/0 under Atlas Network Access.'
        : 'Database unavailable. Check MONGO_URI.'
    });
  }
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'GenZ Ideology MERN API' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React client in production if present
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDistPath, 'index.html'));
    } else {
      res.status(404).json({ message: 'API route not found' });
    }
  });
}

// Global API Error Safety Middleware (prevents server crash on malformed input / CastErrors)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request payload.' });
  }
  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid record identifier.' });
  }
  console.error('Unhandled Express error:', err?.message || err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ message: 'Unexpected server error. Please try again.' });
});

if (!process.env.VERCEL) {
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Promise Rejection:', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
  });
}

if (require.main === module) {
  ensureConnected()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`GenZ Ideology Express server listening on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Database startup failure:', err.message);
      process.exit(1);
    });
}

module.exports = app;
