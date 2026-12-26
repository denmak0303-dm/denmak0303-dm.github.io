-- Fictional example. Run in a fresh SQLite session. No external data.
-- One parcel per order, local dates in Berlin, only completed deliveries.
-- IDs beginning OCT and NOV identify the two delivery cohorts.
CREATE TEMP TABLE deliveries (
  order_id TEXT PRIMARY KEY, delivered_on TEXT NOT NULL
);
CREATE TEMP TABLE promise_events (
  order_id TEXT NOT NULL REFERENCES deliveries(order_id),
  version INTEGER NOT NULL, promised_on TEXT NOT NULL,
  PRIMARY KEY (order_id, version)
);

WITH RECURSIVE seq(n) AS (
  VALUES(1) UNION ALL SELECT n+1 FROM seq WHERE n<1000
)
INSERT INTO deliveries
SELECT printf('OCT-%04d', n),
       CASE WHEN n<=880 THEN '2026-10-10' ELSE '2026-10-11' END FROM seq
UNION ALL
SELECT printf('NOV-%04d', n),
       CASE WHEN n<=860 THEN '2026-11-10'
            WHEN n<=940 THEN '2026-11-11' ELSE '2026-11-13' END FROM seq;

-- v1 is the immutable checkout promise. All revisions precede delivery.
INSERT INTO promise_events
SELECT order_id, 1, substr(delivered_on,1,7)||'-10' FROM deliveries;
INSERT INTO promise_events
SELECT order_id, 2, '2026-11-12' FROM deliveries
WHERE order_id BETWEEN 'NOV-0861' AND 'NOV-0940';

-- Inspect one parcel. The latest deadline is the last version, not MAX(date).
SELECT * FROM promise_events WHERE order_id='NOV-0901' ORDER BY version;

CREATE TEMP VIEW scored AS
WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY order_id ORDER BY version DESC
  ) AS recency
  FROM promise_events
)
SELECT d.order_id, d.delivered_on,
       p.promised_on AS checkout_on, r.promised_on AS latest_on,
       d.delivered_on <= p.promised_on AS kept_checkout,
       d.delivered_on <= r.promised_on AS met_latest
FROM deliveries d
LEFT JOIN ranked p ON p.order_id=d.order_id AND p.version=1
LEFT JOIN ranked r ON r.order_id=d.order_id AND r.recency=1;

-- 2000, 2000, 0. Stop if coverage or uniqueness fails.
SELECT count(*) AS rows_scored, count(DISTINCT order_id) AS distinct_orders,
       sum(checkout_on IS NULL OR latest_on IS NULL) AS missing
FROM scored;

-- Compare the two rules on identical order IDs.
SELECT substr(delivered_on,1,7) AS month, count(*) AS orders,
       sum(kept_checkout) AS checkout_count, sum(met_latest) AS latest_count,
       round(100.0*avg(kept_checkout),1) AS checkout_pct,
       round(100.0*avg(met_latest),1) AS latest_pct,
       sum(kept_checkout=0 AND met_latest=1) AS late_to_on_time,
       sum(kept_checkout=1 AND met_latest=0) AS on_time_to_late
FROM scored
GROUP BY month
HAVING count(*)=count(kept_checkout) AND count(*)=count(met_latest)
ORDER BY month;

-- Deliberate error for comparison. Each revision adds a row.
SELECT count(*) AS joined_rows,
       sum(delivered_on<=promised_on) AS rows_on_time,
       round(100.0*avg(delivered_on<=promised_on),1) AS misleading_pct
FROM deliveries JOIN promise_events USING(order_id)
WHERE delivered_on LIKE '2026-11-%';

-- Optional exercise after running the script. Uncomment the next two lines,
-- run them, then rerun the monthly SELECT above.
-- UPDATE promise_events SET promised_on = '2026-11-10'
-- WHERE order_id = 'NOV-0901' AND version = 2;
