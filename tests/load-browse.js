import { LOAD_THRESHOLDS } from '../config/config.js';
import { browse } from '../lib/journeys.js';

export const options = {
  stages: [
    { duration: '2m', target: 14 },
    { duration: '5m', target: 14 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    'http_req_duration{journey:browse}': LOAD_THRESHOLDS['http_req_duration{journey:browse}'],
    http_req_failed: LOAD_THRESHOLDS.http_req_failed,
    checks: LOAD_THRESHOLDS.checks,
  },
};

export default function () {
  browse();
}