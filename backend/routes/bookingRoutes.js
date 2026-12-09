const express = require('express');
const Booking = require('../models/Booking');
const Destination = require('../models/Destination');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const TIER_MULTIPLIER = {
  Budget: 0.8,
  Standard: 1.0,
  Luxury: 1.65,
  Custom: 1.25,
};

function generateReference() {
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `TV-${new Date().getFullYear()}-${randomPart}`;
}

/**
 * POST /api/bookings
 * Submit a new travel & booking request.
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      destinationId,
      travelerName,
      travelerEmail,
      travelerPhone,
      checkInDate,
      checkOutDate,
      guests,
      packageTier = 'Standard',
      accommodationChoice,
      transportChoice,
      specialRequests,
    } = req.body;

    if (!destinationId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ message: 'Destination, check-in date, and check-out date are required.' });
    }

    const destination = await Destination.findById(destinationId);
    if (!destination) {
      return res.status(404).json({ message: 'Selected destination was not found.' });
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const nights = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date.' });
    }

    const adults = Math.max(1, Number(guests?.adults ?? 2));
    const children = Math.max(0, Number(guests?.children ?? 0));
    const guestFactor = adults + children * 0.5;
    const multiplier = TIER_MULTIPLIER[packageTier] || 1.0;
    const estimatedTotal = Math.round(destination.averageCostPerDay * nights * guestFactor * multiplier);

    const booking = await Booking.create({
      bookingReference: generateReference(),
      user: req.user._id,
      destination: destination._id,
      travelerName: travelerName || req.user.name,
      travelerEmail: travelerEmail || req.user.email,
      travelerPhone: travelerPhone || req.user.phone || '',
      checkInDate: start,
      checkOutDate: end,
      guests: { adults, children },
      packageTier,
      accommodationChoice: accommodationChoice || destination.accommodations?.[0]?.name || 'Curated Hotel Stay',
      transportChoice: transportChoice || destination.transportOptions?.[0]?.mode || 'Private Transfer',
      estimatedTotal,
      specialRequests: specialRequests || '',
      status: 'Pending',
    });

    const populated = await Booking.findById(booking._id).populate(
      'destination',
      'name slug country category images averageCostPerDay'
    );

    return res.status(201).json({ booking: populated });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/bookings/my
 * Retrieve the logged-in user's booking requests.
 */
router.get('/my', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('destination', 'name slug country region category images averageCostPerDay')
      .sort({ createdAt: -1 });
    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/bookings/:id/cancel
 * Allow a user to cancel their own pending or confirmed booking.
 */
router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (String(booking.user) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only cancel your own bookings.' });
    }
    if (booking.status === 'Completed' || booking.status === 'Cancelled') {
      return res.status(400).json({ message: `Cannot cancel a ${booking.status.toLowerCase()} booking.` });
    }

    booking.status = 'Cancelled';
    await booking.save();
    return res.json({ booking });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/bookings (Admin)
 */
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { status = '' } = req.query;
    const filter = status && status !== 'All' ? { status } : {};

    const bookings = await Booking.find(filter)
      .populate('user', 'name email country')
      .populate('destination', 'name slug country category')
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/bookings/:id/status (Admin)
 */
router.patch('/:id/status', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    if (status && !allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status value.' });
    }

    const updates = {};
    if (status) updates.status = status;
    if (adminNotes !== undefined) updates.adminNotes = adminNotes;

    const updated = await Booking.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('user', 'name email country')
      .populate('destination', 'name slug country category');

    if (!updated) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    return res.json({ booking: updated });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
