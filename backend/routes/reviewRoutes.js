const express = require('express');
const Review = require('../models/Review');
const Destination = require('../models/Destination');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

/**
 * Recalculate and store average rating and published review count on Destination.
 */
async function syncDestinationRating(destinationId) {
  const stats = await Review.aggregate([
    { $match: { destination: destinationId, status: 'Published' } },
    {
      $group: {
        _id: '$destination',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Destination.findByIdAndUpdate(destinationId, {
      rating: Number(stats[0].avgRating.toFixed(2)),
      reviewCount: stats[0].count,
    });
  } else {
    await Destination.findByIdAndUpdate(destinationId, {
      rating: 4.5,
      reviewCount: 0,
    });
  }
}

/**
 * GET /api/reviews/destination/:destinationId
 */
router.get('/destination/:destinationId', async (req, res, next) => {
  try {
    const reviews = await Review.find({
      destination: req.params.destinationId,
      status: 'Published',
    })
      .populate('user', 'name country')
      .sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/reviews
 * Submit visitor feedback and rating for a destination.
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const { destinationId, rating, title, comment, visitDate, travelType } = req.body;
    if (!destinationId || !rating || !title || !comment) {
      return res.status(400).json({ message: 'Destination, rating, title, and feedback comment are required.' });
    }

    const destination = await Destination.findById(destinationId);
    if (!destination) {
      return res.status(404).json({ message: 'Destination not found.' });
    }

    const review = await Review.create({
      user: req.user._id,
      destination: destination._id,
      rating: Number(rating),
      title: String(title).trim(),
      comment: String(comment).trim(),
      visitDate: visitDate || new Date().toISOString().slice(0, 7),
      travelType: travelType || 'Couple',
    });

    await syncDestinationRating(destination._id);
    const populated = await Review.findById(review._id).populate('user', 'name country');

    return res.status(201).json({ review: populated });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/reviews (Admin)
 */
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email country')
      .populate('destination', 'name slug country')
      .sort({ createdAt: -1 });
    return res.json({ reviews });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/reviews/:id/status (Admin)
 */
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Published', 'Flagged', 'Hidden'].includes(status)) {
      return res.status(400).json({ message: 'Invalid review status.' });
    }
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate('user', 'name email country')
      .populate('destination', 'name slug country');

    if (!updated) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    await syncDestinationRating(updated.destination._id);
    return res.json({ review: updated });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/reviews/:id
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }
    if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review.' });
    }
    const destinationId = review.destination;
    await review.deleteOne();
    await syncDestinationRating(destinationId);
    return res.json({ message: 'Review deleted.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
