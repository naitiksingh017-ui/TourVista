const express = require('express');
const TourismRecord = require('../models/TourismRecord');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/tourism-records
 * Retrieve tourism data collection records with optional year/destination filtering.
 */
router.get('/', async (req, res, next) => {
  try {
    const { year, destinationId } = req.query;
    const filter = {};
    if (year && !Number.isNaN(Number(year))) filter.year = Number(year);
    if (destinationId) filter.destination = destinationId;

    const records = await TourismRecord.find(filter)
      .populate('destination', 'name country region category slug')
      .sort({ year: -1, month: -1 });

    return res.json({ records, total: records.length });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/tourism-records (Admin)
 */
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (!payload.recordCode) {
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      payload.recordCode = `TR-${payload.year || 2026}-${String(payload.month || 1).padStart(2, '0')}-${rand}`;
    }

    const created = await TourismRecord.create(payload);
    const populated = await TourismRecord.findById(created._id).populate(
      'destination',
      'name country region category slug'
    );
    return res.status(201).json({ record: populated });
  } catch (error) {
    return next(error);
  }
});

/**
 * PUT /api/tourism-records/:id (Admin)
 */
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const updated = await TourismRecord.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('destination', 'name country region category slug');

    if (!updated) {
      return res.status(404).json({ message: 'Tourism record not found.' });
    }
    return res.json({ record: updated });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/tourism-records/:id (Admin)
 */
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const deleted = await TourismRecord.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Tourism record not found.' });
    }
    return res.json({ message: 'Tourism record deleted.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
