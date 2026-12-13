const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dataStore = require('../config/dataStore');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    const settings = await dataStore.getSettings();
    if (!settings) {
      return res.status(500).json({ message: 'Admin configuration not initialized.' });
    }

    const userMatches = username.trim() === settings.adminUser;
    const passMatches = await bcrypt.compare(password, settings.adminPassHash);

    if (!userMatches || !passMatches) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const secret = process.env.JWT_SECRET || 'genz_ideology_dev_secret';
    const token = jwt.sign(
      { role: 'admin', username: settings.adminUser },
      secret,
      { expiresIn: '12h' }
    );

    return res.json({
      token,
      admin: { username: settings.adminUser }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
});

// GET /api/auth/me
router.get('/me', protectAdmin, (req, res) => {
  res.json({ authenticated: true, admin: { username: req.admin.username } });
});

module.exports = router;
