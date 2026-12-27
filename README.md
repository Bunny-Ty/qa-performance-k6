# Toolshop Performance Tests (k6)

[![k6 tests](https://github.com/Bunny-Ty/qa-performance-k6/actions/workflows/k6-tests.yml/badge.svg)](https://github.com/Bunny-Ty/qa-performance-k6/actions/workflows/k6-tests.yml)

Performance tests for the [Toolshop](https://github.com/testsmith-io/practice-software-testing) demo API: smoke, load, stress and spike, written with k6.

- [Latest report](https://bunny-ty.github.io/qa-performance-k6/)
- [Test plan](docs/test-plan/test-plan.md)
- [Workload model](docs/test-plan/workload-model.md)
- [Findings](docs/findings/findings.md)

## Key results (local runs)

- Load tests met their thresholds: p95 of 12 ms for browsing and 50 ms for checkout, with no errors.
- Throughput stopped growing at about 300 requests per second in the stress test.
- After a spike from 100 to 1000 users, response times returned to normal with no failed requests.

These numbers come from a single machine running both k6 and the application. They do not represent production performance.

## Tests

| Script | Users | Duration | Runs in CI |
|---|---|---|---|
| `tests/smoke.js` | 1 | 1 min | Yes |
| `tests/load-browse.js` | 14 | 8 min | Yes |
| `tests/load-checkout.js` | 6 | 8 min | Yes |
| `tests/stress.js` | 200 to 1000 | 11 min | No |
| `tests/spike.js` | 100 to 1000 | 4 min 20 s | No |

`tests/sample.js` is a minimal script for checking the setup.

## Run locally

You need Docker and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (tested with v2.4.0).

Start Toolshop (Windows Command Prompt):

```
git clone https://github.com/testsmith-io/practice-software-testing.git
cd practice-software-testing
git checkout 296d0fb21366e36fa8feab0b1f1c6127ca1fe004
set SPRINT=sprint5
set DISABLE_LOGGING=true
docker compose -f docker-compose.prod.yml up -d mariadb laravel-api web
docker compose -f docker-compose.prod.yml exec -T laravel-api php artisan migrate:fresh --seed --force
```

Wait until the database is ready before seeding. On some machines the `web` image needs CPU emulation.

Then, from this repository:

```
run tests\smoke.js
```

`run.cmd` calls `k6 run --quiet`. On Linux or macOS use `k6 run --quiet tests/smoke.js`.

Reseed the database before each load, stress and spike run.

The scripts only accept a `localhost` or `127.0.0.1` address. Never run them against a public website.

## Project structure

```
config/   base URL, think time and thresholds
data/     search terms
lib/      shared helpers and user journeys
tests/    k6 scripts
tools/    report page builder and Docker CPU sampling
docs/     test plan, workload model and findings
```
