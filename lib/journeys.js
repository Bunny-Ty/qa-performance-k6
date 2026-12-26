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

export function checkout(productIds) {
  const cart = step('checkout', 'create cart', 201, 'POST', '/carts');
  if (cart.status !== 201) return;

  const cartId = cart.json('id');
  const productId = randomItem(productIds);

  step('checkout', 'add item', 200, 'POST', `/carts/${cartId}`, {
    product_id: productId,
    quantity: 1,
  });
  step('checkout', 'view cart', 200, 'GET', `/carts/${cartId}`);
  step('checkout', 'update quantity', 200, 'PUT', `/carts/${cartId}/product/quantity`, {
    product_id: productId,
    quantity: 2,
  });

  const lookup = step(
    'checkout',
    'postcode lookup',
    200,
    'GET',
    '/postcode-lookup?country=US&postcode=90210&house_number=42',
  );
  if (lookup.status !== 200) return;
  const address = lookup.json();

  const payment = { payment_method: 'cash-on-delivery', payment_details: {} };
  step('checkout', 'payment check', 200, 'POST', '/payment/check', payment);
  step('checkout', 'guest invoice', 201, 'POST', '/invoices/guest', {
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