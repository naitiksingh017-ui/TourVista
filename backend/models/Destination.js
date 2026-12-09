const mongoose = require('mongoose');

const accommodationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Hotel', 'Resort', 'Boutique Stay', 'Eco Lodge', 'Hostel', 'Villa'],
      default: 'Hotel',
    },
    pricePerNight: { type: Number, required: true, min: 0 },
    rating: { type: Number, min: 1, max: 5, default: 4.5 },
    amenities: { type: [String], default: [] },
    distanceFromCenter: { type: String, default: '1.5 km from center' },
  },
  { _id: true }
);

const transportOptionSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ['Flight', 'High-Speed Rail', 'Shuttle Bus', 'Private Transfer', 'Ferry', 'Car Rental'],
      required: true,
    },
    provider: { type: String, required: true, trim: true },
    estimatedCost: { type: Number, required: true, min: 0 },
    duration: { type: String, required: true },
    notes: { type: String, default: '' },
  },
  { _id: true }
);

const destinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    country: { type: String, required: true, trim: true },
    region: {
      type: String,
      enum: ['Asia', 'Europe', 'Americas', 'Africa', 'Oceania', 'Middle East'],
      required: true,
    },
    category: {
      type: String,
      enum: ['Heritage', 'Beach', 'Mountain', 'Adventure', 'City', 'Cultural', 'Wildlife'],
      required: true,
    },
    tagline: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    highlights: { type: [String], default: [] },
    bestTimeToVisit: { type: String, required: true },
    averageCostPerDay: { type: Number, required: true, min: 10 },
    currency: { type: String, default: 'USD' },
    rating: { type: Number, default: 4.6, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    visitorCountMonthly: { type: Number, default: 25000, min: 0 },
    popularityScore: { type: Number, default: 85, min: 0, max: 100 },
    featured: { type: Boolean, default: false },
    coordinates: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    images: { type: [String], default: [] },
    travelGuide: {
      overview: { type: String, default: '' },
      tips: { type: [String], default: [] },
      localCuisine: { type: [String], default: [] },
      packingList: { type: [String], default: [] },
      safetyNotes: { type: String, default: '' },
    },
    accommodations: { type: [accommodationSchema], default: [] },
    transportOptions: { type: [transportOptionSchema], default: [] },
    monthlyTrends: {
      type: [Number],
      default: [60, 65, 75, 85, 92, 88, 95, 97, 86, 82, 70, 78],
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', tagline: 'text', description: 'text' });

module.exports = mongoose.model('Destination', destinationSchema);
