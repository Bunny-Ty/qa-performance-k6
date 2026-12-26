export const BASE_URL = __ENV.BASE_URL || 'http://localhost:8091';

// Performance tests must only run against a local environment
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE_URL)) {
  throw new Error(`BASE_URL must be a local address, got: ${BASE_URL}`);
}

export const THINK_TIME = { min: 1, max: 3 };

export const SMOKE_THRESHOLDS = {
  http_req_duration: ['p(95)<500'],
  http_req_failed: ['rate==0'],
  checks: ['rate==1'],
};

export const LOAD_THRESHOLDS = {
  'http_req_duration{journey:browse}': ['p(95)<500'],
  'http_req_duration{journey:checkout}': ['p(95)<800'],
  http_req_failed: ['rate<0.01'],
  checks: ['rate>0.99'],
};