const express = require('express');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/users (Admin)
 * Return visitor directory enriched with booking and review counts.
 */
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const [users, bookingCounts, reviewCounts] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }),
      Booking.aggregate([
        { $group: { _id: '$user', totalBookings: { $sum: 1 }, totalSpent: { $sum: '$estimatedTotal' } } },
      ]),
      Review.aggregate([
        { $group: { _id: '$user', totalReviews: { $sum: 1 } } },
      ]),
    ]);

    const bookingMap = new Map(bookingCounts.map((b) => [String(b._id), b]));
    const reviewMap = new Map(reviewCounts.map((r) => [String(r._id), r]));

    const visitors = users.map((u) => {
      const bStat = bookingMap.get(String(u._id)) || { totalBookings: 0, totalSpent: 0 };
      const rStat = reviewMap.get(String(u._id)) || { totalReviews: 0 };
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone,
        country: u.country,
        travelPreferences: u.travelPreferences,
        isActive: u.isActive,
        createdAt: u.createdAt,
        totalBookings: bStat.totalBookings,
        totalSpent: bStat.totalSpent,
        totalReviews: rStat.totalReviews,
      };
    });

    return res.json({ visitors });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/users/:id/status (Admin)
 */
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Visitor account not found.' });
    }
    if (String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
    }
    user.isActive = Boolean(isActive);
    await user.save();
    return res.json({ id: user._id, isActive: user.isActive });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
