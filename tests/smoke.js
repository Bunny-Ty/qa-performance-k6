import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { BASE_URL, SMOKE_THRESHOLDS } from '../config/config.js';
import { jsonParams, randomItem, think } from '../lib/helpers.js';

const searchTerms = new SharedArray('search terms', () =>
  JSON.parse(open('../data/search-terms.json')),
);

export const options = {
  vus: 1,
  duration: '1m',
  thresholds: SMOKE_THRESHOLDS,
};

function step(name, status, method, path, body) {
  const response = http.request(
    method,
    `${BASE_URL}${path}`,
    body ? JSON.stringify(body) : null,
    jsonParams({ name }),
  );
  const passed = check(response, {
    [`${name} returns ${status}`]: (r) => r.status === status,
  });
  if (!passed) {
    console.warn(`${name}: got ${response.status} ${String(response.body).slice(0, 200)}`);
  }
  think();
  return response;
}

function browse() {
  const list = step('list products', 200, 'GET', '/products');
  const product = randomItem(list.json('data').filter((p) => p.in_stock !== false && p.name !== 'Thor Hammer')); // limited to one per cart
  step('search products', 200, 'QUERY', '/products/search', { q: randomItem(searchTerms) });
  step('view product', 200, 'GET', `/products/${product.id}`);
  return product.id;
}

function checkout(productId) {
  const cartId = step('create cart', 201, 'POST', '/carts').json('id');
  const item = { product_id: productId, quantity: 1 };

  step('add item', 200, 'POST', `/carts/${cartId}`, item);
  step('view cart', 200, 'GET', `/carts/${cartId}`);
  step('update quantity', 200, 'PUT', `/carts/${cartId}/product/quantity`, {
    product_id: productId,
    quantity: 2,
  });
  step('remove item', 204, 'DELETE', `/carts/${cartId}/product/${productId}`);
  step('add item again', 200, 'POST', `/carts/${cartId}`, item);

  const address = step(
    'postcode lookup',
    200,
    'GET',
    '/postcode-lookup?country=US&postcode=90210&house_number=42',
  ).json();

  const payment = { payment_method: 'cash-on-delivery', payment_details: {} };
  step('payment check', 200, 'POST', '/payment/check', payment);
  step('guest invoice', 201, 'POST', '/invoices/guest', {
    ...payment,
    cart_id: cartId,
    guest_email: `perf-${__VU}-${__ITER}@example.com`,
    guest_first_name: 'Perf',
    guest_last_name: 'Tester',
    billing_street: `${address.street} ${address.house_number}`,
    billing_city: address.city,
    billing_state: address.state,
    billing_country: address.country,
    billing_postal_code: address.postcode,
  });
}

export default function () {
  checkout(browse());
}