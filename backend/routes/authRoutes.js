const express = require('express');
const User = require('../models/User');
const { signToken, protect } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    country: user.country,
    travelPreferences: user.travelPreferences,
    bio: user.bio,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 * Register a new traveler account and return JWT + user profile.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, country, travelPreferences } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      role: 'user',
      phone: phone || '',
      country: country || 'United States',
      travelPreferences: Array.isArray(travelPreferences) ? travelPreferences : [],
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/auth/login
 * Authenticate an existing traveler or administrator.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated.' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/auth/me
 */
router.get('/me', protect, async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

/**
 * PUT /api/auth/profile
 */
router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, phone, country, travelPreferences, bio } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (country !== undefined) updates.country = String(country).trim();
    if (bio !== undefined) updates.bio = String(bio).trim();
    if (Array.isArray(travelPreferences)) updates.travelPreferences = travelPreferences;

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.json({ user: sanitizeUser(updated) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
