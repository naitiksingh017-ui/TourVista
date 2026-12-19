# Databricks notebook source
# MAGIC %md
# MAGIC # TourVista — Smart Tourism Lakehouse Pipeline (Bronze → Silver → Gold)
# MAGIC
# MAGIC Serverless-compatible Databricks notebook that ingests live tourism, destination,
# MAGIC booking, and review datasets from **TourVista** (`https://tourvista-web-production.up.railway.app`)
# MAGIC and builds Medallion Architecture Unity Catalog Delta tables.

# COMMAND ----------

import json
import urllib.request
from pyspark.sql import functions as F

# Widgets for parameterized Lakeflow Jobs
dbutils.widgets.text("tourvista_base_url", "https://tourvista-web-production.up.railway.app", "TourVista App URL")
dbutils.widgets.text("admin_email", "admin@tourvista.com", "Admin Email")
dbutils.widgets.text("admin_password", "Admin@123", "Admin Password")
dbutils.widgets.text("catalog_schema", "workspace.tourvista", "Target Catalog.Schema")

BASE_URL = dbutils.widgets.get("tourvista_base_url").rstrip("/")
ADMIN_EMAIL = dbutils.widgets.get("admin_email")
ADMIN_PASSWORD = dbutils.widgets.get("admin_password")
TARGET_SCHEMA = dbutils.widgets.get("catalog_schema")

# COMMAND ----------

# MAGIC %md
# MAGIC ## 1. Authenticate & Pull Live TourVista Dataset Bundle

# COMMAND ----------

def fetch_json(url, method="GET", body=None, headers=None):
    req_headers = {"Content-Type": "application/json", **(headers or {})}
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))

auth_res = fetch_json(
    f"{BASE_URL}/api/auth/login",
    method="POST",
    body={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD},
)
token = auth_res["token"]
auth_headers = {"Authorization": f"Bearer {token}"}

# Pull live datasets from TourVista REST APIs
destinations = fetch_json(f"{BASE_URL}/api/destinations", headers=auth_headers).get("destinations", [])
tourism_records = fetch_json(f"{BASE_URL}/api/tourism-records", headers=auth_headers).get("records", [])
bookings = fetch_json(f"{BASE_URL}/api/bookings", headers=auth_headers).get("bookings", [])
reviews = fetch_json(f"{BASE_URL}/api/reviews", headers=auth_headers).get("reviews", [])

print(
    f"Pulled live TourVista data: {len(destinations)} destinations, "
    f"{len(tourism_records)} telemetry records, {len(bookings)} bookings, {len(reviews)} reviews"
)

# COMMAND ----------

# MAGIC %md
# MAGIC ## 2. Normalize & Write Bronze Unity Catalog Delta Tables (Serverless Spark Connect Safe)

# COMMAND ----------

spark.sql(f"CREATE SCHEMA IF NOT EXISTS {TARGET_SCHEMA}")

def write_bronze_rows(rows, table_name):
    if not rows:
        print(f"Skipping {table_name}: empty dataset")
        return None
    df = spark.createDataFrame(rows).withColumn("ingested_at", F.current_timestamp())
    full_name = f"{TARGET_SCHEMA}.{table_name}"
    df.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable(full_name)
    print(f"Wrote {df.count()} rows to {full_name}")
    return df

dest_rows = [
    {
        "id": str(d.get("_id", "")),
        "name": str(d.get("name", "")),
        "slug": str(d.get("slug", "")),
        "country": str(d.get("country", "")),
        "region": str(d.get("region", "")),
        "category": str(d.get("category", "")),
        "average_cost_per_day": float(d.get("averageCostPerDay", 0)),
        "rating": float(d.get("rating", 0)),
        "review_count": int(d.get("reviewCount", 0)),
        "visitor_count_monthly": int(d.get("visitorCountMonthly", 0)),
        "popularity_score": int(d.get("popularityScore", 0)),
        "best_time_to_visit": str(d.get("bestTimeToVisit", "")),
    }
    for d in destinations
]

record_rows = [
    {
        "record_code": str(r.get("recordCode", "")),
        "destination_name": str((r.get("destination") or {}).get("name", "Unknown")),
        "country": str((r.get("destination") or {}).get("country", "")),
        "region": str((r.get("destination") or {}).get("region", "")),
        "category": str((r.get("destination") or {}).get("category", "")),
        "year": int(r.get("year", 2026)),
        "month": int(r.get("month", 1)),
        "domestic_visitors": int(r.get("domesticVisitors", 0)),
        "international_visitors": int(r.get("internationalVisitors", 0)),
        "avg_stay_days": float(r.get("avgStayDays", 0.0)),
        "tourism_revenue_usd": float(r.get("tourismRevenueUSD", 0.0)),
        "satisfaction_index": float(r.get("satisfactionIndex", 0.0)),
        "peak_season": bool(r.get("peakSeason", False)),
    }
    for r in tourism_records
]

booking_rows = [
    {
        "booking_reference": str(b.get("bookingReference", "")),
        "traveler_name": str(b.get("travelerName", "")),
        "traveler_email": str(b.get("travelerEmail", "")),
        "destination_name": str((b.get("destination") or {}).get("name", "")),
        "package_tier": str(b.get("packageTier", "")),
        "estimated_total_usd": float(b.get("estimatedTotal", 0.0)),
        "status": str(b.get("status", "")),
        "check_in_date": str(b.get("checkInDate", ""))[:10],
        "check_out_date": str(b.get("checkOutDate", ""))[:10],
    }
    for b in bookings
]

review_rows = [
    {
        "destination_name": str((rv.get("destination") or {}).get("name", "")),
        "traveler_name": str((rv.get("user") or {}).get("name", "Traveler")),
        "rating": float(rv.get("rating", 5.0)),
        "title": str(rv.get("title", "")),
        "travel_type": str(rv.get("travelType", "")),
        "visit_date": str(rv.get("visitDate", "")),
        "status": str(rv.get("status", "")),
    }
    for rv in reviews
]

df_dest = write_bronze_rows(dest_rows, "bronze_destinations")
df_records = write_bronze_rows(record_rows, "bronze_tourism_records")
df_bookings = write_bronze_rows(booking_rows, "bronze_bookings")
df_reviews = write_bronze_rows(review_rows, "bronze_reviews")

# COMMAND ----------

# MAGIC %md
# MAGIC ## 3. Build Silver & Gold Analytics Delta Tables

# COMMAND ----------

if df_records is not None:
    silver_records = (
        df_records
        .withColumn("total_visitors", F.col("domestic_visitors") + F.col("international_visitors"))
    )
    silver_records.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable(
        f"{TARGET_SCHEMA}.silver_tourism_telemetry"
    )

    gold_monthly = (
        silver_records
        .groupBy("year", "month", "region", "category")
        .agg(
            F.sum("total_visitors").alias("total_visitors"),
            F.sum("tourism_revenue_usd").alias("total_revenue_usd"),
            F.round(F.avg("satisfaction_index"), 2).alias("avg_satisfaction"),
            F.round(F.avg("avg_stay_days"), 2).alias("avg_stay_days"),
        )
        .orderBy("year", "month", "total_visitors", ascending=[False, True, False])
    )
    gold_monthly.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable(
        f"{TARGET_SCHEMA}.gold_monthly_tourism_kpis"
    )
    display(gold_monthly)
