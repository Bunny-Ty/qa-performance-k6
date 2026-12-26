import http from 'k6/http';
import { BASE_URL, LOAD_THRESHOLDS } from '../config/config.js';
import { checkout } from '../lib/journeys.js';

export const options = {
  stages: [
    { duration: '2m', target: 6 },
    { duration: '5m', target: 6 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    'http_req_duration{journey:checkout}': LOAD_THRESHOLDS['http_req_duration{journey:checkout}'],
    http_req_failed: LOAD_THRESHOLDS.http_req_failed,
    checks: LOAD_THRESHOLDS.checks,
  },
};

export function setup() {
  const products = http.get(`${BASE_URL}/products`).json('data');
  return products.filter((p) => p.in_stock !== false && p.name !== 'Thor Hammer').map((p) => p.id); // limited to one per cart
}

export default function (productIds) {
  checkout(productIds);
}