# Performance Test Plan: Toolshop

Status: Draft

## 1. Objective

Measure how the Toolshop API behaves under expected load, increasing load and sudden traffic peaks, using k6.

## 2. System under test

- Application: testsmith-io/practice-software-testing (sprint5)
- Environment: local Docker containers only
- API base URL: http://localhost:8091
- The public Toolshop website is never tested.

## 3. Scope

In scope:

- Product browsing: product list and product details
- Product search
- Cart: create, add item, view, update quantity, remove item
- Checkout: postcode lookup, payment check, invoice creation

Out of scope:

- Browser rendering and front-end performance
- Admin functions and reports
- Security testing
- Third-party services

## 4. Test types

| Type | Purpose |
|---|---|
| Smoke | Confirm that scripts and environment work with minimal load |
| Load | Measure behaviour under expected load |
| Stress | Increase load to find the breaking point |
| Spike | Apply a sudden peak and check recovery |

The workload model and thresholds will be defined separately before the load tests are written.

## 5. Metrics

- Response time: average, p90, p95, p99, max (http_req_duration)
- Error rate (http_req_failed)
- Throughput: requests per second (http_reqs)
- Check pass rate (checks)
- Container CPU and memory usage (docker stats)

## 6. Test data

- Fake data only
- Test accounts are created at run time with example.com email addresses
- Orders reduce product stock, so the database is reseeded before each load, stress and spike run

## 7. Tools and environment

- k6 v2.4.0
- Docker Desktop on Windows 10, 30 GB RAM
- GitHub Actions for automated runs, GitHub Pages for reports

## 8. Entry and exit criteria

Entry:

- All containers except cron are running and GET /status returns 200
- Test data has been reseeded
- The smoke test passes

Exit:

- All planned test types have been run
- Results and findings are documented

## 9. Risks and limitations

- k6 and the application share one machine and compete for CPU and memory
- Results are only comparable between runs on the same environment
- Results do not represent production performance
- GitHub Actions runners may give different results from the local machine
- The cron container is stopped during tests because its queue workers used about 2 CPU cores at idle, and the web (nginx) container runs under ARM emulation, which may add response time

## 10. Deliverables

- Performance test plan and workload model
- k6 scripts
- HTML reports
- Findings report