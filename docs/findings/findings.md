# Performance Test Findings: Toolshop

## 1. Summary

- Both load tests met their thresholds with a wide margin.
- Throughput stopped growing at about 300 requests per second, between 600 and 800 virtual users. The laravel-api container used the most CPU.
- The stress test did not reach the defined breaking point (p95 above 2000 ms or error rate above 5%) with up to 1000 virtual users.
- After a spike from 100 to 1000 users, response times returned to normal. No requests failed.

## 2. Environment

Toolshop (sprint5) in local Docker containers on Windows 10 with 30 GB RAM and 8 CPUs available to Docker, tested with k6 v2.4.0 on the same machine. The cron container was stopped. The database was reseeded before the load, stress and spike runs.

## 3. Load tests

| Journey | Users | Duration | p95 | Limit | Error rate | Checks |
|---|---|---|---|---|---|---|
| Browse and search | 14 | 8 min | 11.86 ms | 500 ms | 0% | 2772 / 2772 |
| Cart and checkout | 6 | 8 min | 49.76 ms | 800 ms | 0% | 1176 / 1176 |

The two journeys were tested in separate runs, not at the same time.

## 4. Stress test

Both journeys together, 70% browse and 30% checkout, 2 minutes per step.

| Users | p95 | Requests per second | Error rate |
|---|---|---|---|
| 200 | 38 ms | about 90 | 0% |
| 400 | 50 ms | about 189 | 0% |
| 600 | 180 ms | about 281 | 0% |
| 800 | 895 ms | about 296 | 0% |
| 1000 | 1.58 s | not calculated | 0% |

Requests per second are estimated as requests per step divided by 120 seconds, including the 30 second ramp-up. The last step also includes the ramp-down.

A first run with 20 to 200 users showed no degradation, so the steps were raised.

## 5. Spike test

| Phase | p95 |
|---|---|
| Baseline, 100 users | 43.53 ms |
| Peak, 1000 users | 1.71 s |
| First minute after the peak | 42.96 ms |
| More than 1 minute after the peak | 26.85 ms |

32476 of 32476 checks passed. Requests are grouped by the time their iteration started, so values near a phase boundary can include requests from the next phase.

## 6. Findings

### F1. Throughput is limited in the API container

- Observation: from 600 to 800 users, throughput rose only from about 281 to 296 requests per second, while p95 rose from 180 ms to 895 ms.
- Evidence: during the stress test laravel-api used up to about 433% CPU, mariadb about 36% and web about 32%.
- Likely cause, not verified: PHP-FPM is configured with pm.max_children = 5, so only 5 requests are processed at the same time.
- Suggested next step: increase pm.max_children, repeat the stress test and compare.

### F2. Cron container uses CPU when there is no load

- Observation: the cron container used about 210% CPU with no test running. Two queue:work processes had used 11 and 9 minutes of CPU time and were still running.
- Impact: it takes CPU away from the application on the same machine, so it was stopped during tests.
- Cause: not investigated. The container runs under ARM emulation on this machine, which may be a factor.

## 7. Test data note

The first checkout load test failed with a 1.76% error rate. All failures came from updating the quantity of Thor Hammer, which is limited to one per cart. This is a business rule, not a defect. The product was removed from the test data and the run then passed.

## 8. CI results

GitHub Actions runs the smoke test and both load tests. In run 3 all thresholds passed, with p95 of 36 ms (smoke), 13 ms (browse and search) and 22 ms (cart and checkout). These values are not comparable with the local ones. Stress and spike tests run locally only.

## 9. Limitations

- k6 and the application share one machine.
- The web (nginx) container runs under ARM emulation locally, which may add response time.
- Each local result comes from a single run.
- User numbers and the traffic split are assumptions.
- Results do not represent production performance.
