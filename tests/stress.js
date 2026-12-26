import http from 'k6/http';
import exec from 'k6/execution';
import { BASE_URL } from '../config/config.js';
import { browse, checkout } from '../lib/journeys.js';

const STEPS = [200, 400, 600, 800, 1000];   
const STEP_SECONDS = 120;

// Each step: 30 s ramp up, then 90 s hold
function stages(share) {
  const list = [];
  for (const users of STEPS) {
    const target = Math.round(users * share);
    list.push({ duration: '30s', target }, { duration: '90s', target });
  }
  list.push({ duration: '1m', target: 0 });
  return list;
}

// Per-step thresholds mark the breaking point and show each step in the summary
const thresholds = {
  http_req_failed: [{ threshold: 'rate<0.10', abortOnFail: true, delayAbortEval: '30s' }],
};
for (const users of STEPS) {
  thresholds[`http_req_duration{step:${users}}`] = ['p(95)<2000'];
  thresholds[`http_req_failed{step:${users}}`] = ['rate<0.05'];
}

export const options = {
  scenarios: {
    browse: { executor: 'ramping-vus', exec: 'browseUsers', stages: stages(0.7) },
    checkout: { executor: 'ramping-vus', exec: 'checkoutUsers', stages: stages(0.3) },
  },
  thresholds,
};

// The step tag is set when an iteration starts
function tagStep() {
  const index = Math.floor(exec.instance.currentTestRunDuration / 1000 / STEP_SECONDS);
  exec.vu.metrics.tags.step = String(STEPS[Math.min(index, STEPS.length - 1)]);
}

export function setup() {
  const products = http.get(`${BASE_URL}/products`).json('data');
  // Thor Hammer is limited to one per cart
  return products.filter((p) => p.in_stock !== false && p.name !== 'Thor Hammer').map((p) => p.id);
}

export function browseUsers() {
  tagStep();
  browse();
}

export function checkoutUsers(productIds) {
  tagStep();
  checkout(productIds);
}