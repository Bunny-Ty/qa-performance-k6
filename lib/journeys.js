import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { BASE_URL } from '../config/config.js';
import { jsonParams, randomItem, think } from './helpers.js';

const searchTerms = new SharedArray('search terms', () =>
  JSON.parse(open('../data/search-terms.json')),
);

export function step(journey, name, status, method, path, body) {
  const response = http.request(
    method,
    `${BASE_URL}${path}`,
    body ? JSON.stringify(body) : null,
    jsonParams({ name, journey }),
  );
  check(response, {
    [`${name} returns ${status}`]: (r) => r.status === status,
  });
  think();
  return response;
}

export function browse() {
  const list = step('browse', 'list products', 200, 'GET', '/products');
  if (list.status !== 200) return;

  const product = randomItem(list.json('data'));
  step('browse', 'search products', 200, 'QUERY', '/products/search', {
    q: randomItem(searchTerms),
  });
  step('browse', 'view product', 200, 'GET', `/products/${product.id}`);
}