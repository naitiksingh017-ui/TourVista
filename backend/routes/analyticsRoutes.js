const express = require('express');
const Destination = require('../models/Destination');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const TourismRecord = require('../models/TourismRecord');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * GET /api/analytics/overview
 * Public tourism trends and aggregated analytics for visualization dashboards.
 */
router.get('/overview', async (req, res, next) => {
  try {
    const { year = '', category = '' } = req.query;

    const recordMatch = {};
    if (year && year !== 'All' && !Number.isNaN(Number(year))) {
      recordMatch.year = Number(year);
    }

    const [
      destinations,
      totalBookings,
      totalReviews,
      totalVisitorsAccounts,
      bookingStatusAgg,
      records,
    ] = await Promise.all([
      Destination.find(category && category !== 'All' ? { category } : {}).sort({ popularityScore: -1 }),
      Booking.countDocuments(),
      Review.countDocuments({ status: 'Published' }),
      User.countDocuments({ role: 'user' }),
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$estimatedTotal' } } },
      ]),
      TourismRecord.find(recordMatch).populate('destination', 'name category region slug averageCostPerDay rating'),
    ]);

    const filteredRecords = category && category !== 'All'
      ? records.filter((r) => r.destination && r.destination.category === category)
      : records;

    // 1. Monthly visitor & revenue series
    const monthlyBuckets = Array.from({ length: 12 }, (_, idx) => ({
      monthNum: idx + 1,
      month: MONTH_LABELS[idx],
      domesticVisitors: 0,
      internationalVisitors: 0,
      totalVisitors: 0,
      revenueUSD: 0,
      satisfactionSum: 0,
      count: 0,
    }));

    let totalDomestic = 0;
    let totalInternational = 0;
    let totalRevenueUSD = 0;
    let satisfactionSum = 0;
    let stayDaysSum = 0;

    for (const rec of filteredRecords) {
      const mIdx = Math.max(0, Math.min(11, rec.month - 1));
      const b = monthlyBuckets[mIdx];
      b.domesticVisitors += rec.domesticVisitors;
      b.internationalVisitors += rec.internationalVisitors;
      b.totalVisitors += rec.domesticVisitors + rec.internationalVisitors;
      b.revenueUSD += rec.tourismRevenueUSD;
      b.satisfactionSum += rec.satisfactionIndex;
      b.count += 1;

      totalDomestic += rec.domesticVisitors;
      totalInternational += rec.internationalVisitors;
      totalRevenueUSD += rec.tourismRevenueUSD;
      satisfactionSum += rec.satisfactionIndex;
      stayDaysSum += rec.avgStayDays;
    }

    const monthlyTrends = monthlyBuckets.map((b) => ({
      month: b.month,
      domesticVisitors: b.domesticVisitors,
      internationalVisitors: b.internationalVisitors,
      totalVisitors: b.totalVisitors,
      revenueK: Math.round(b.revenueUSD / 1000),
      avgSatisfaction: b.count > 0 ? Number((b.satisfactionSum / b.count).toFixed(1)) : 0,
    }));

    // 2. Category distribution across destinations & recorded visits
    const categoryMap = new Map();
    for (const dest of destinations) {
      if (!categoryMap.has(dest.category)) {
        categoryMap.set(dest.category, {
          category: dest.category,
          destinationsCount: 0,
          monthlyVisitors: 0,
          avgCost: 0,
          ratingSum: 0,
        });
      }
      const entry = categoryMap.get(dest.category);
      entry.destinationsCount += 1;
      entry.monthlyVisitors += dest.visitorCountMonthly;
      entry.avgCost += dest.averageCostPerDay;
      entry.ratingSum += dest.rating;
    }

    const categoryBreakdown = Array.from(categoryMap.values()).map((c) => ({
      category: c.category,
      destinationsCount: c.destinationsCount,
      monthlyVisitors: c.monthlyVisitors,
      avgCostPerDay: Math.round(c.avgCost / c.destinationsCount),
      avgRating: Number((c.ratingSum / c.destinationsCount).toFixed(2)),
    }));

    // 3. Regional performance
    const regionMap = new Map();
    for (const dest of destinations) {
      if (!regionMap.has(dest.region)) {
        regionMap.set(dest.region, {
          region: dest.region,
          destinations: 0,
          monthlyVisitors: 0,
          popularitySum: 0,
        });
      }
      const r = regionMap.get(dest.region);
      r.destinations += 1;
      r.monthlyVisitors += dest.visitorCountMonthly;
      r.popularitySum += dest.popularityScore;
    }

    const regionalPerformance = Array.from(regionMap.values()).map((r) => ({
      region: r.region,
      destinations: r.destinations,
      monthlyVisitors: r.monthlyVisitors,
      avgPopularity: Math.round(r.popularitySum / r.destinations),
    }));

    // 4. Top destinations leaderboard
    const topDestinations = destinations.slice(0, 6).map((d) => ({
      id: d._id,
      name: d.name,
      slug: d.slug,
      country: d.country,
      category: d.category,
      popularityScore: d.popularityScore,
      visitorCountMonthly: d.visitorCountMonthly,
      rating: d.rating,
      averageCostPerDay: d.averageCostPerDay,
    }));

    const availableYears = [...new Set(records.map((r) => r.year))].sort((a, b) => b - a);

    return res.json({
      kpis: {
        totalDestinations: destinations.length,
        totalRecordedVisitors: totalDomestic + totalInternational,
        totalDomesticVisitors: totalDomestic,
        totalInternationalVisitors: totalInternational,
        totalTourismRevenueUSD: totalRevenueUSD,
        avgSatisfactionIndex:
          filteredRecords.length > 0 ? Number((satisfactionSum / filteredRecords.length).toFixed(1)) : 91.2,
        avgStayDays:
          filteredRecords.length > 0 ? Number((stayDaysSum / filteredRecords.length).toFixed(1)) : 5.4,
        totalBookings,
        totalReviews,
        registeredTravelers: totalVisitorsAccounts,
        recordsAnalyzed: filteredRecords.length,
      },
      availableYears,
      monthlyTrends,
      categoryBreakdown,
      regionalPerformance,
      topDestinations,
      bookingStatuses: bookingStatusAgg.map((b) => ({
        status: b._id,
        count: b.count,
        revenue: b.revenue,
      })),
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/analytics/export (Admin)
 * Download tourism collection records as CSV for reporting.
 */
router.get('/export', protect, adminOnly, async (req, res, next) => {
  try {
    const records = await TourismRecord.find()
      .populate('destination', 'name country region category')
      .sort({ year: -1, month: -1 });

    const header = [
      'RecordCode',
      'Destination',
      'Country',
      'Region',
      'Category',
      'Year',
      'Month',
      'DomesticVisitors',
      'InternationalVisitors',
      'AvgStayDays',
      'RevenueUSD',
      'SatisfactionIndex',
      'PeakSeason',
    ].join(',');

    const rows = records.map((r) =>
      [
        r.recordCode,
        `"${(r.destination?.name || 'Unknown').replace(/"/g, '""')}"`,
        `"${(r.destination?.country || '').replace(/"/g, '""')}"`,
        r.destination?.region || '',
        r.destination?.category || '',
        r.year,
        r.month,
        r.domesticVisitors,
        r.internationalVisitors,
        r.avgStayDays,
        r.tourismRevenueUSD,
        r.satisfactionIndex,
        r.peakSeason ? 'Yes' : 'No',
      ].join(',')
    );

    const csv = [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="tourvista-tourism-records.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/analytics/export-bundle (Admin)
 * Download full Databricks / Google Drive compatible JSON dataset bundle.
 */
router.get('/export-bundle', protect, adminOnly, async (_req, res, next) => {
  try {
    const [destinations, bookings, reviews, tourismRecords, visitors] = await Promise.all([
      Destination.find().lean(),
      Booking.find().populate('destination', 'name slug country').lean(),
      Review.find().populate('destination', 'name slug').populate('user', 'name country').lean(),
      TourismRecord.find().populate('destination', 'name country region category').lean(),
      User.find().select('-password').lean(),
    ]);

    const bundle = {
      exportedAt: new Date().toISOString(),
      source: 'TourVista Smart Tourism & Travel Management System',
      counts: {
        destinations: destinations.length,
        bookings: bookings.length,
        reviews: reviews.length,
        tourismRecords: tourismRecords.length,
        visitors: visitors.length,
      },
      datasets: {
        destinations,
        bookings,
        reviews,
        tourismRecords,
        visitors,
      },
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="tourvista-databricks-bundle.json"');
    return res.status(200).send(JSON.stringify(bundle, null, 2));
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
