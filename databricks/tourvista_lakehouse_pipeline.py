# Databricks notebook source
# MAGIC %md
# MAGIC # TourVista — Smart Tourism Lakehouse Pipeline (Bronze → Silver → Gold)
# MAGIC
# MAGIC This Databricks notebook ingests live tourism, destination, booking, and review datasets
# MAGIC from the **TourVista** MERN platform (`https://tourvista-web-production.up.railway.app`)
# MAGIC and builds Medallion Architecture Delta Lake tables for analytics & ML forecasting.

# COMMAND ----------

import json
import urllib.request
from pyspark.sql import functions as F

# Widgets for parameterized Lakeflow Jobs
dbutils.widgets.text("tourvista_base_url", "https://tourvista-web-production.up.railway.app", "TourVista App URL")
dbutils.widgets.text("admin_email", "admin@tourvista.com", "Admin Email")
dbutils.widgets.text("admin_password", "Admin@123", "Admin Password")
dbutils.widgets.text("catalog_schema", "main.tourvista", "Target Catalog.Schema")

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

bundle = fetch_json(f"{BASE_URL}/api/analytics/export-bundle", headers=auth_headers)
datasets = bundle["datasets"]
print("Exported counts:", bundle["counts"])

# COMMAND ----------

# MAGIC %md
# MAGIC ## 2. Create Schema & Write Bronze Delta Tables

# COMMAND ----------

spark.sql(f"CREATE SCHEMA IF NOT EXISTS {TARGET_SCHEMA}")

def write_bronze(records, table_name):
    if not records:
        print(f"Skipping {table_name}: empty dataset")
        return None
    rdd = spark.sparkContext.parallelize([json.dumps(r) for r in records])
    df = spark.read.json(rdd).withColumn("ingested_at", F.current_timestamp())
    full_name = f"{TARGET_SCHEMA}.{table_name}"
    df.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable(full_name)
    print(f"Wrote {df.count()} rows to {full_name}")
    return df

df_dest = write_bronze(datasets.get("destinations", []), "bronze_destinations")
df_records = write_bronze(datasets.get("tourismRecords", []), "bronze_tourism_records")
df_bookings = write_bronze(datasets.get("bookings", []), "bronze_bookings")
df_reviews = write_bronze(datasets.get("reviews", []), "bronze_reviews")

# COMMAND ----------

# MAGIC %md
# MAGIC ## 3. Build Silver & Gold Analytics Tables

# COMMAND ----------

if df_records is not None:
    silver_records = (
        df_records
        .withColumn("destination_name", F.col("destination.name"))
        .withColumn("country", F.col("destination.country"))
        .withColumn("region", F.col("destination.region"))
        .withColumn("category", F.col("destination.category"))
        .withColumn("totalVisitors", F.col("domesticVisitors") + F.col("internationalVisitors"))
        .select(
            "recordCode",
            "destination_name",
            "country",
            "region",
            "category",
            "year",
            "month",
            "domesticVisitors",
            "internationalVisitors",
            "totalVisitors",
            "avgStayDays",
            "tourismRevenueUSD",
            "satisfactionIndex",
            "peakSeason",
            "ingested_at",
        )
    )
    silver_records.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable(
        f"{TARGET_SCHEMA}.silver_tourism_telemetry"
    )

    gold_monthly = (
        silver_records
        .groupBy("year", "month", "region", "category")
        .agg(
            F.sum("totalVisitors").alias("total_visitors"),
            F.sum("tourismRevenueUSD").alias("total_revenue_usd"),
            F.round(F.avg("satisfactionIndex"), 2).alias("avg_satisfaction"),
            F.round(F.avg("avgStayDays"), 2).alias("avg_stay_days"),
        )
        .orderBy("year", "month", "total_visitors", ascending=[False, True, False])
    )
    gold_monthly.write.format("delta").mode("overwrite").option("overwriteSchema", "true").saveAsTable(
        f"{TARGET_SCHEMA}.gold_monthly_tourism_kpis"
    )
    display(gold_monthly)
