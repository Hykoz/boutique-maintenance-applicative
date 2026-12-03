// Ticket #6 : la date des commandes est décalée d'un mois (affichage JJ/MM/AAAA).
const { test } = require("node:test");
const assert = require("node:assert");
const vm = require("node:vm");

const API = process.env.API_URL || "http://localhost:3000/api";
const FRONT = process.env.FRONT_URL || "http://localhost:8080";

async function call(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  return { status: res.status, body: await res.json() };
}

async function login() {
  const { body } = await call("/login", {
    method: "POST",
    body: JSON.stringify({ email: "alice@boutique.test", password: "alice123" }),
  });
  return body.token;
}

// Charge formatDate depuis le front servi, sans DOM.
async function loadFormatDate() {
  const src = await (await fetch(`${FRONT}/app.js`)).text();
  const m = src.match(/function formatDate\s*\([^)]*\)\s*\{[\s\S]*?\n\}/);
  assert.ok(m, "formatDate introuvable dans app.js");
  const ctx = vm.createContext({});
  vm.runInContext(m[0], ctx);
  return ctx.formatDate;
}

const pad = (n) => String(n).padStart(2, "0");

test("#6 formatDate affiche la date du jour en JJ/MM/AAAA", async () => {
  const formatDate = await loadFormatDate();
  const now = new Date();
  const attendu = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
  assert.strictEqual(formatDate(now.toISOString()), attendu);
});

test("#6 formatDate : novembre donne /11/", async () => {
  const formatDate = await loadFormatDate();
  assert.strictEqual(formatDate("2026-11-26T12:00:00"), "26/11/2026");
});

test("#6 formatDate : janvier donne /01/", async () => {
  const formatDate = await loadFormatDate();
  assert.strictEqual(formatDate("2026-01-15T12:00:00"), "15/01/2026");
});

test("#6 formatDate : décembre donne /12/", async () => {
  const formatDate = await loadFormatDate();
  assert.strictEqual(formatDate("2026-12-24T12:00:00"), "24/12/2026");
});

test("#6 formatDate : jour à un chiffre avec zéro (05/03/2026)", async () => {
  const formatDate = await loadFormatDate();
  assert.strictEqual(formatDate("2026-03-05T12:00:00"), "05/03/2026");
});

test("#6 GET /orders renvoie created_at proche de maintenant pour une commande neuve", async () => {
  const token = await login();
  const auth = { Authorization: `Bearer ${token}` };
  const avant = Date.now();
  const created = await call("/orders", {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ items: [{ productId: 1, quantity: 1 }] }),
  });
  assert.ok(created.status === 200 || created.status === 201, `création: ${created.status}`);
  const { status, body } = await call("/orders", { headers: auth });
  assert.strictEqual(status, 200);
  const dates = body.map((o) => new Date(o.created_at).getTime());
  const plusRecente = Math.max(...dates);
  assert.ok(!Number.isNaN(plusRecente), "created_at doit être une date ISO valide");
  assert.ok(Math.abs(plusRecente - avant) < 5 * 60 * 1000, "created_at doit être proche de maintenant");
});

test("#6 GET /orders sans connexion renvoie 401", async () => {
  const { status } = await call("/orders");
  assert.strictEqual(status, 401);
});
