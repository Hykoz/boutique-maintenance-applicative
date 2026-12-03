// Ticket #7 : annuler une commande doit remettre le stock.
// L'API doit tourner (docker compose up). Produits choisis avec un gros stock
// pour éviter le bug voisin du ticket #1 (dernier exemplaire refusé).
const { test } = require("node:test");
const assert = require("node:assert");

const API = process.env.API_URL || "http://localhost:3000/api";

async function call(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  return { status: res.status, body: await res.json() };
}

async function login(email = "alice@boutique.test", password = "alice123") {
  const { body } = await call("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return body.token;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function stockOf(id) {
  const { body } = await call(`/products/${id}`);
  return body.stock;
}

async function order(token, items) {
  return call("/orders", {
    method: "POST",
    headers: auth(token),
    body: JSON.stringify({ items }),
  });
}

function cancel(token, id) {
  return call(`/orders/${id}/cancel`, {
    method: "POST",
    headers: token ? auth(token) : {},
  });
}

// Produits à stock confortable (Clé USB 64 Go, Hub USB, Lampe LED).
const P1 = 13;
const P2 = 9;
const P3 = 16;

async function assertStockSuffisant(ids, min) {
  for (const id of ids) {
    const s = await stockOf(id);
    assert.ok(s >= min, `précondition : produit ${id} a un stock ${s} < ${min}`);
  }
}

test("#7 annuler une commande remet le stock à sa valeur de départ", async () => {
  await assertStockSuffisant([P1], 3);
  const token = await login();
  const avant = await stockOf(P1);

  const created = await order(token, [{ productId: P1, quantity: 2 }]);
  assert.strictEqual(created.status, 201);
  assert.strictEqual(await stockOf(P1), avant - 2);

  const res = await cancel(token, created.body.id);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.status, "annulee");
  assert.strictEqual(await stockOf(P1), avant);
});

test("#7 annuler une commande à plusieurs produits remet chaque stock", async () => {
  await assertStockSuffisant([P1, P2, P3], 4);
  const token = await login();
  const avant = [await stockOf(P1), await stockOf(P2), await stockOf(P3)];

  const created = await order(token, [
    { productId: P1, quantity: 2 },
    { productId: P2, quantity: 1 },
    { productId: P3, quantity: 3 },
  ]);
  assert.strictEqual(created.status, 201);

  const res = await cancel(token, created.body.id);
  assert.strictEqual(res.status, 200);
  assert.strictEqual(await stockOf(P1), avant[0]);
  assert.strictEqual(await stockOf(P2), avant[1]);
  assert.strictEqual(await stockOf(P3), avant[2]);
});

test("#7 annuler deux fois renvoie 404 sans double restitution", async () => {
  await assertStockSuffisant([P1], 3);
  const token = await login();
  const avant = await stockOf(P1);

  const created = await order(token, [{ productId: P1, quantity: 2 }]);
  assert.strictEqual(created.status, 201);
  const first = await cancel(token, created.body.id);
  assert.strictEqual(first.status, 200);
  const apresPremiere = await stockOf(P1);

  const second = await cancel(token, created.body.id);
  assert.strictEqual(second.status, 404);
  assert.strictEqual(await stockOf(P1), apresPremiere);
  assert.strictEqual(apresPremiere, avant, "le stock doit être revenu après la 1re annulation");
});

test("#7 annuler la commande d'un autre utilisateur renvoie 404, stock inchangé", async () => {
  await assertStockSuffisant([P1], 3);
  const alice = await login();
  const bob = await login("bob@boutique.test", "bob123");
  assert.ok(bob, "connexion de bob impossible");

  const created = await order(alice, [{ productId: P1, quantity: 2 }]);
  assert.strictEqual(created.status, 201);
  const apresCommande = await stockOf(P1);

  const res = await cancel(bob, created.body.id);
  assert.strictEqual(res.status, 404);
  assert.strictEqual(await stockOf(P1), apresCommande);

  // nettoyage : alice annule sa propre commande
  await cancel(alice, created.body.id);
});

test("#7 annuler sans connexion renvoie 401", async () => {
  const { status } = await cancel(null, 1);
  assert.strictEqual(status, 401);
});
