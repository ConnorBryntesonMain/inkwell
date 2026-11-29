# Stress Test Results

## Run — Lecture 21

- Date: 2026-11-29
- Target: inkwell-staging (Render free plan), https://inkwell-staging-r33o.onrender.com
- Script: `load-tests/feed-stress.k6.js` (ramp 20 → 100 → 300 → 0 virtual users, 30 s per stage)
- Endpoint: `GET /api/posts`

## Results (whole run)

| Measurement | Value |
|---|---|
| Requests | 7,436 (about 61 per second) |
| Failed requests | 0 (0.00%) |
| Checks passed | 7,436 of 7,436 |
| Median latency | 394 ms |
| p90 latency | 1.71 s |
| p95 latency | 1.99 s |
| Maximum latency | 2.76 s |
| Maximum virtual users | 300 |

## Breaking point

- No errors appeared at any stage, up to 300 virtual users.
- Latency was the limit, not errors: p95 latency (1.99 s) was about four
  times the load test's 500 ms target.
- Throughput stopped increasing at about 61 requests per second, although
  300 virtual users with 1 s of think time could send up to about 300 per
  second. Requests waited in a queue, so the service was saturated before
  it began to fail.
- Likely bottleneck: the free instance's CPU, or the database connection
  pool. The per-stage point where p95 first exceeded 500 ms was not
  recorded in this run.

## Notes

- The first stage includes Render's cold start (about one minute), so some
  early requests may be slow.
- This run counts against the free plan's monthly bandwidth. Run it only
  when needed, and never against production.
