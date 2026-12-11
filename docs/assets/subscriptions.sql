-- SQLite. October = 0. Each customer pays once for 12 months.
WITH RECURSIVE
  subscriptions(id, price_eur) AS (
    VALUES (1, 120)
    UNION ALL
    SELECT id + 1, price_eur FROM subscriptions
    WHERE id < 1000
  ),
  months(m) AS (
    VALUES (0) UNION ALL
    SELECT m + 1 FROM months WHERE m < 11
  )
SELECT m AS month_index,
       SUM(CASE WHEN m = 0 THEN price_eur ELSE 0 END) AS cash_eur,
       SUM(price_eur) / 12.0 AS allocated_eur
FROM subscriptions CROSS JOIN months
GROUP BY m
ORDER BY m;
