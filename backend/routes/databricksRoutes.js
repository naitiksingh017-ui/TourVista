const express = require('express');
const fs = require('fs');
const path = require('path');
const Destination = require('../models/Destination');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const TourismRecord = require('../models/TourismRecord');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

function getDatabricksConfig() {
  const host = (process.env.DATABRICKS_HOST || '').trim().replace(/\/+$/, '');
  const token = (process.env.DATABRICKS_TOKEN || '').trim();
  const warehouseId = (process.env.DATABRICKS_WAREHOUSE_ID || '').trim();
  const catalog = (process.env.DATABRICKS_CATALOG || 'workspace').trim();
  const schema = (process.env.DATABRICKS_SCHEMA || 'tourvista').trim();
  return {
    host,
    token,
    warehouseId,
    catalog,
    schema,
    configured: Boolean(host && token && warehouseId),
  };
}

function sqlString(value) {
  return `'${String(value ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

async function executeDatabricksSql(cfg, statement) {
  const resp = await fetch(`${cfg.host}/api/2.0/sql/statements`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      warehouse_id: cfg.warehouseId,
      statement,
      wait_timeout: '30s',
    }),
  });

  const payload = await resp.json();
  if (!resp.ok || payload?.status?.state === 'FAILED') {
    const errMsg =
      payload?.status?.error?.message ||
      payload?.message ||
      `Databricks SQL API failed with HTTP ${resp.status}`;
    throw new Error(errMsg);
  }
  return payload;
}

/**
 * GET /api/databricks/status (Admin)
 * Report Databricks workspace integration readiness without exposing secrets.
 */
router.get('/status', protect, adminOnly, async (_req, res) => {
  const cfg = getDatabricksConfig();
  return res.json({
    configured: cfg.configured,
    host: cfg.host || null,
    warehouseId: cfg.warehouseId || null,
    targetNamespace: `${cfg.catalog}.${cfg.schema}`,
    hasToken: Boolean(cfg.token),
    pipelineFile: 'databricks/tourvista_lakehouse_pipeline.py',
  });
});

/**
 * GET /api/databricks/notebook (Admin)
 * Download the PySpark Databricks Lakehouse ingestion notebook.
 */
router.get('/notebook', protect, adminOnly, async (_req, res, next) => {
  try {
    const notebookPath = path.join(__dirname, '..', '..', 'databricks', 'tourvista_lakehouse_pipeline.py');
    const content = fs.readFileSync(notebookPath, 'utf8');
    res.setHeader('Content-Type', 'text/x-python');
    res.setHeader('Content-Disposition', 'attachment; filename="tourvista_lakehouse_pipeline.py"');
    return res.status(200).send(content);
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/databricks/test (Admin)
 * Verify live connectivity to the configured Databricks SQL Warehouse.
 */
router.post('/test', protect, adminOnly, async (_req, res, next) => {
  try {
    const cfg = getDatabricksConfig();
    if (!cfg.configured) {
      return res.status(400).json({
        message:
          'Databricks is not configured yet. Set DATABRICKS_HOST, DATABRICKS_TOKEN, and DATABRICKS_WAREHOUSE_ID in your server environment.',
      });
    }
    const result = await executeDatabricksSql(cfg, 'SELECT current_user() AS user, current_timestamp() AS ts');
    return res.json({
      connected: true,
      state: result?.status?.state || 'SUCCEEDED',
      data: result?.result?.data_array || [],
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/databricks/sync (Admin)
 * Sync live MongoDB collections (destinations, tourism records, bookings, reviews)
 * into Databricks Unity Catalog Delta tables via the SQL Statement Execution API.
 */
router.post('/sync', protect, adminOnly, async (_req, res, next) => {
  try {
    const cfg = getDatabricksConfig();
    if (!cfg.configured) {
      return res.status(400).json({
        message:
          'Databricks credentials missing. Add DATABRICKS_HOST, DATABRICKS_TOKEN, and DATABRICKS_WAREHOUSE_ID to sync live tables.',
      });
    }

    const ns = `\`${cfg.catalog}\`.\`${cfg.schema}\``;
    const [destinations, records, bookings, reviews] = await Promise.all([
      Destination.find().lean(),
      TourismRecord.find().populate('destination', 'name country region category').lean(),
      Booking.find().populate('destination', 'name country').lean(),
      Review.find().populate('destination', 'name').populate('user', 'name').lean(),
    ]);

    await executeDatabricksSql(cfg, `CREATE SCHEMA IF NOT EXISTS ${ns}`);

    // 1. Sync Destinations
    await executeDatabricksSql(
      cfg,
      `CREATE OR REPLACE TABLE ${ns}.bronze_destinations (
        id STRING, name STRING, slug STRING, country STRING, region STRING,
        category STRING, average_cost_per_day DOUBLE, rating DOUBLE,
        review_count INT, visitor_count_monthly INT, popularity_score INT, synced_at TIMESTAMP
      )`
    );
    if (destinations.length > 0) {
      const destValues = destinations
        .map(
          (d) =>
            `(${sqlString(d._id)}, ${sqlString(d.name)}, ${sqlString(d.slug)}, ${sqlString(d.country)}, ${sqlString(d.region)}, ${sqlString(d.category)}, ${Number(d.averageCostPerDay || 0)}, ${Number(d.rating || 0)}, ${Number(d.reviewCount || 0)}, ${Number(d.visitorCountMonthly || 0)}, ${Number(d.popularityScore || 0)}, current_timestamp())`
        )
        .join(',\n');
      await executeDatabricksSql(cfg, `INSERT INTO ${ns}.bronze_destinations VALUES ${destValues}`);
    }

    // 2. Sync Tourism Telemetry Records
    await executeDatabricksSql(
      cfg,
      `CREATE OR REPLACE TABLE ${ns}.bronze_tourism_records (
        record_code STRING, destination_name STRING, country STRING, region STRING,
        category STRING, year INT, month INT, domestic_visitors INT,
        international_visitors INT, avg_stay_days DOUBLE, revenue_usd DOUBLE,
        satisfaction_index DOUBLE, peak_season BOOLEAN, synced_at TIMESTAMP
      )`
    );
    if (records.length > 0) {
      const recValues = records
        .map(
          (r) =>
            `(${sqlString(r.recordCode)}, ${sqlString(r.destination?.name || 'Unknown')}, ${sqlString(r.destination?.country || '')}, ${sqlString(r.destination?.region || '')}, ${sqlString(r.destination?.category || '')}, ${Number(r.year)}, ${Number(r.month)}, ${Number(r.domesticVisitors)}, ${Number(r.internationalVisitors)}, ${Number(r.avgStayDays)}, ${Number(r.tourismRevenueUSD)}, ${Number(r.satisfactionIndex)}, ${Boolean(r.peakSeason)}, current_timestamp())`
        )
        .join(',\n');
      await executeDatabricksSql(cfg, `INSERT INTO ${ns}.bronze_tourism_records VALUES ${recValues}`);
    }

    // 3. Sync Bookings
    await executeDatabricksSql(
      cfg,
      `CREATE OR REPLACE TABLE ${ns}.bronze_bookings (
        booking_reference STRING, traveler_name STRING, traveler_email STRING,
        destination_name STRING, package_tier STRING, estimated_total DOUBLE,
        status STRING, check_in DATE, check_out DATE, synced_at TIMESTAMP
      )`
    );
    if (bookings.length > 0) {
      const bookValues = bookings
        .map(
          (b) =>
            `(${sqlString(b.bookingReference)}, ${sqlString(b.travelerName)}, ${sqlString(b.travelerEmail)}, ${sqlString(b.destination?.name || '')}, ${sqlString(b.packageTier)}, ${Number(b.estimatedTotal || 0)}, ${sqlString(b.status)}, DATE ${sqlString(new Date(b.checkInDate).toISOString().slice(0, 10))}, DATE ${sqlString(new Date(b.checkOutDate).toISOString().slice(0, 10))}, current_timestamp())`
        )
        .join(',\n');
      await executeDatabricksSql(cfg, `INSERT INTO ${ns}.bronze_bookings VALUES ${bookValues}`);
    }

    // 4. Sync Reviews
    await executeDatabricksSql(
      cfg,
      `CREATE OR REPLACE TABLE ${ns}.bronze_reviews (
        destination_name STRING, traveler_name STRING, rating DOUBLE,
        title STRING, travel_type STRING, visit_date STRING, status STRING, synced_at TIMESTAMP
      )`
    );
    if (reviews.length > 0) {
      const revValues = reviews
        .map(
          (rv) =>
            `(${sqlString(rv.destination?.name || '')}, ${sqlString(rv.user?.name || 'Traveler')}, ${Number(rv.rating || 5)}, ${sqlString(rv.title)}, ${sqlString(rv.travelType)}, ${sqlString(rv.visitDate)}, ${sqlString(rv.status)}, current_timestamp())`
        )
        .join(',\n');
      await executeDatabricksSql(cfg, `INSERT INTO ${ns}.bronze_reviews VALUES ${revValues}`);
    }

    return res.json({
      synced: true,
      namespace: `${cfg.catalog}.${cfg.schema}`,
      tables: {
        bronze_destinations: destinations.length,
        bronze_tourism_records: records.length,
        bronze_bookings: bookings.length,
        bronze_reviews: reviews.length,
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
