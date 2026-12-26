import http from 'k6/http';
import exec from 'k6/execution';
import { BASE_URL } from '../config/config.js';
import { browse, checkout } from '../lib/journeys.js';

const BASE_USERS = 100;
const PEAK_USERS = 1000;

function stages(share) {
  const base = Math.round(BASE_USERS * share);
  const peak = Math.round(PEAK_USERS * share);
  return [
    { duration: '10s', target: base },
    { duration: '50s', target: base },
    { duration: '10s', target: peak },
    { duration: '1m', target: peak },
    { duration: '10s', target: base },
    { duration: '2m', target: base },
  ];
}

export const options = {
  scenarios: {
    browse: { executor: 'ramping-vus', exec: 'browseUsers', stages: stages(0.7) },
    checkout: { executor: 'ramping-vus', exec: 'checkoutUsers', stages: stages(0.3) },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    'http_req_duration{phase:baseline}': ['p(95)<500'],
    // No target for these two phases, listed so they show in the summary
    'http_req_duration{phase:peak}': ['p(95)>=0'],
    'http_req_duration{phase:recovery}': ['p(95)>=0'],
    // Must be back to normal 1 minute after the peak ends
    'http_req_duration{phase:recovered}': ['p(95)<500'],
  },
};

// The phase tag is set when an iteration starts
function tagPhase() {
  const seconds = exec.instance.currentTestRunDuration / 1000;
  let phase = 'recovered';
  if (seconds < 60) phase = 'baseline';
  else if (seconds < 140) phase = 'peak';
  else if (seconds < 200) phase = 'recovery';
  exec.vu.metrics.tags.phase = phase;
}

export function setup() {
  const products = http.get(`${BASE_URL}/products`).json('data');
  // Thor Hammer is limited to one per cart
  return products.filter((p) => p.in_stock !== false && p.name !== 'Thor Hammer').map((p) => p.id);
}

export function browseUsers() {
  tagPhase();
  browse();
}

export function checkoutUsers(productIds) {
  tagPhase();
  checkout(productIds);
}