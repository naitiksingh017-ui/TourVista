const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    travelerName: { type: String, required: true, trim: true },
    travelerEmail: { type: String, required: true, trim: true },
    travelerPhone: { type: String, trim: true, default: '' },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    guests: {
      adults: { type: Number, required: true, min: 1, max: 20, default: 2 },
      children: { type: Number, min: 0, max: 15, default: 0 },
    },
    packageTier: {
      type: String,
      enum: ['Budget', 'Standard', 'Luxury', 'Custom'],
      default: 'Standard',
    },
    accommodationChoice: { type: String, default: 'Standard Partner Stay' },
    transportChoice: { type: String, default: 'Airport Shuttle & Local Pass' },
    estimatedTotal: { type: Number, required: true, min: 0 },
    specialRequests: { type: String, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    adminNotes: { type: String, maxlength: 400, default: '' },
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
