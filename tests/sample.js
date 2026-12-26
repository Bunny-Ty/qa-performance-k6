import http from 'k6/http';
import { SharedArray } from 'k6/data';
import { BASE_URL, SMOKE_THRESHOLDS } from '../config/config.js';
import { checkStatus, jsonParams, randomItem, think } from '../lib/helpers.js';

const searchTerms = new SharedArray('search terms', () =>
  JSON.parse(open('../data/search-terms.json')),
);

export const options = {
  thresholds: SMOKE_THRESHOLDS,
};

export default function () {
  checkStatus(http.get(`${BASE_URL}/status`, jsonParams()), 200, 'status');
  think();
  checkStatus(http.get(`${BASE_URL}/products`, jsonParams()), 200, 'product list');
  console.log(`Random search term: ${randomItem(searchTerms)}`);
}