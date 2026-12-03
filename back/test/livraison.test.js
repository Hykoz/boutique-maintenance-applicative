// Ticket #14 : livraison offerte dès 50 € (après code promo).
// Prix en base : 8 Câble USB-C 9.90 | 13 Clé USB 12.10 | 10 Tapis 14.10 | 2 Souris 24.10 | 11 Support 29.90
const { test } = require('node:test');
const assert = require('node:assert');

const API = process.env.API_URL || 'http://localhost:3000/api';

async function call(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  return { status: res.status, body: await res.json() };
}

async function login() {
  const { body } = await call('/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'alice@boutique.test', password: 'alice123' }),
  });
  return body.token;
}

const near = (a, b) => Math.abs(Number(a) - Number(b)) < 0.001;
const cartTotal = (items, promoCode) =>
  call('/cart/total', { method: 'POST', body: JSON.stringify({ items, promoCode }) });

test('#14 sous 50 € après remise : livraison 4,90 €', async () => {
  const { status, body } = await cartTotal([{ productId: 2, quantity: 2 }]); // 48.20
  assert.strictEqual(status, 200);
  assert.ok(near(body.shipping, 4.9), `shipping=${body.shipping}`);
  assert.ok(near(body.total, body.subtotal - body.discount + 4.9), `total=${body.total}`);
});

test('#14 juste au-dessus du seuil (50,20 €, 50 € exact impossible en base) : livraison offerte', async () => {
  const { body } = await cartTotal([
    { productId: 8, quantity: 1 },
    { productId: 13, quantity: 1 },
    { productId: 10, quantity: 2 },
  ]); // 50.20
  assert.ok(near(body.subtotal, 50.2), `subtotal=${body.subtotal}`);
  assert.ok(near(body.shipping, 0), `shipping=${body.shipping}`);
  assert.ok(near(body.total, body.subtotal - body.discount), `total=${body.total}`);
});

test('#14 sous-total ≥ 50 € mais < 50 € après BIENVENUE10 : livraison 4,90 €', async () => {
  const { body } = await cartTotal(
    [{ productId: 2, quantity: 1 }, { productId: 11, quantity: 1 }], // 54.00 -> 48.60
    'BIENVENUE10'
  );
  assert.ok(near(body.subtotal, 54), `subtotal=${body.subtotal}`);
  assert.ok(near(body.discount, 5.4), `discount=${body.discount}`);
  assert.ok(near(body.shipping, 4.9), `shipping=${body.shipping}`);
  assert.ok(near(body.total, 54 - 5.4 + 4.9), `total=${body.total}`);
});

test('#14 montant ≥ 50 € après remise (avec code promo) : livraison offerte', async () => {
  const { body } = await cartTotal([{ productId: 5, quantity: 1 }], 'BIENVENUE10'); // 59.90 -> 53.91
  assert.ok(near(body.shipping, 0), `shipping=${body.shipping}`);
  assert.ok(near(body.total, body.subtotal - body.discount), `total=${body.total}`);
});

test('#14 gros panier sans code promo : livraison offerte', async () => {
  const { body } = await cartTotal([{ productId: 3, quantity: 1 }]); // 139.90
  assert.ok(near(body.shipping, 0), `shipping=${body.shipping}`);
  assert.ok(near(body.total, body.subtotal), `total=${body.total}`);
});

test('#14 POST /orders ≥ 50 € : total enregistré sans livraison, identique à /cart/total', async () => {
  const items = [{ productId: 8, quantity: 6 }]; // 59.40, stock 100
  const expected = await cartTotal(items);
  assert.ok(near(expected.body.shipping, 0), `cart shipping=${expected.body.shipping}`);
  const token = await login();
  const { status, body } = await call('/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ items }),
  });
  assert.ok(status === 200 || status === 201, `status=${status}`);
  assert.ok(near(body.total, 59.4), `order total=${body.total}`);
  assert.ok(near(body.total, expected.body.total), `order=${body.total} cart=${expected.body.total}`);
});
