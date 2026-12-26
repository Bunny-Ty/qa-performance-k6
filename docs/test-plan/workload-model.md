# Workload Model: Toolshop

## 1. Baseline

Single requests to GET /products on the local environment, no load:

| Run | Response time |
|---|---|
| 1 (first request after start) | 361 ms |
| 2 | 58 ms |
| 3 | 39 ms |

This is a small sample for one endpoint only. Thresholds will be reviewed after the first test runs.

## 2. User journeys

| Journey | Share | Steps |
|---|---|---|
| Browse and search | 70% | List products, search, view product details |
| Cart and checkout | 30% | Create cart, add item, view cart, update quantity, postcode lookup, payment check, create guest invoice |

Remove item is covered in the smoke test only.

Think time: random 1 to 3 seconds between steps.

The traffic split and user numbers are assumptions, as no production data is available.

## 3. Scenarios

| Test | Virtual users | Stages | Total duration |
|---|---|---|---|
| Smoke | 1 | Constant | 1 min |
| Load | 20 | Ramp up 2 min, hold 5 min, ramp down 1 min | 8 min |
| Stress | 200 to 1000 | 200, 400, 600, 800, 1000 users, 2 min per step, ramp down 1 min | 11 min |
| Spike | 100 to 1000 | 100 users 1 min, jump to 1000 in 10 s, hold 1 min, drop to 100 in 10 s, hold 2 min | 4 min 20 s |

## 4. Thresholds

| Test | p95 response time | Error rate | Checks |
|---|---|---|---|
| Smoke | < 500 ms | 0% | 100% |
| Load, browse and search | < 500 ms | < 1% | > 99% |
| Load, cart and checkout | < 800 ms | < 1% | > 99% |

Stress: no pass or fail target. The breaking point is the first step where p95 exceeds 2000 ms or the error rate exceeds 5%. The test is aborted if the error rate exceeds 10%.

Spike: error rate below 5% during the whole test, and p95 back under 500 ms within 1 minute after the peak ends.

Stress steps were raised from 20-200 to 200-1000 users because the first run up to 200 users showed no degradation (p95 32 ms, 0% errors).