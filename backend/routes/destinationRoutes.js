const express = require('express');
const mongoose = require('mongoose');
const Destination = require('../models/Destination');
const Review = require('../models/Review');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function buildSlug(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * GET /api/destinations
 * Search, filter, and sort tourist destinations.
 */
router.get('/', async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      region = '',
      maxCost = '',
      featured = '',
      sort = 'popular',
    } = req.query;

    const filter = {};
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { country: regex },
        { tagline: regex },
        { description: regex },
        { category: regex },
      ];
    }
    if (category && category !== 'All') filter.category = category;
    if (region && region !== 'All') filter.region = region;
    if (featured === 'true') filter.featured = true;
    if (maxCost && !Number.isNaN(Number(maxCost))) {
      filter.averageCostPerDay = { $lte: Number(maxCost) };
    }

    const sortMap = {
      popular: { popularityScore: -1, rating: -1 },
      rating: { rating: -1, reviewCount: -1 },
      costAsc: { averageCostPerDay: 1 },
      costDesc: { averageCostPerDay: -1 },
      visitors: { visitorCountMonthly: -1 },
    };

    const destinations = await Destination.find(filter).sort(sortMap[sort] || sortMap.popular);
    return res.json({ destinations, total: destinations.length });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/destinations/:idOrSlug
 * Retrieve full destination details, guide, accommodations, transport, and reviews.
 */
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const query = mongoose.Types.ObjectId.isValid(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: idOrSlug.toLowerCase() };

    const destination = await Destination.findOne(query);
    if (!destination) {
      return res.status(404).json({ message: 'Destination not found.' });
    }

    const reviews = await Review.find({ destination: destination._id, status: 'Published' })
      .populate('user', 'name country')
      .sort({ createdAt: -1 });

    return res.json({ destination, reviews });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/destinations (Admin)
 */
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.name) {
      payload.slug = buildSlug(payload.name);
    }
    const created = await Destination.create(payload);
    return res.status(201).json({ destination: created });
  } catch (error) {
    return next(error);
  }
});

/**
 * PUT /api/destinations/:id (Admin)
 */
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.name && !payload.slug) {
      payload.slug = buildSlug(payload.name);
    }
    const updated = await Destination.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Destination not found.' });
    }
    return res.json({ destination: updated });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/destinations/:id (Admin)
 */
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const deleted = await Destination.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Destination not found.' });
    }
    return res.json({ message: 'Destination deleted successfully.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
