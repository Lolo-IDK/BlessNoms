// HTTP-level tests for routes that do not need a database.
const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = "test-secret";
process.env.AUTH_RATE_LIMIT = "1000";
const { createApp } = require("../src/app");

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = createApp().listen(0, "127.0.0.1", resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = (path, body, headers = {}) =>
  fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

test("health check responds", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).ok, true);
});

test("security headers are set and x-powered-by is hidden", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.ok(res.headers.get("x-content-type-options"));
});

test("cost estimate returns a range for valid input", async () => {
  const res = await post("/api/cost/estimate", {
    ingredients: [{ id: "rice", qty: 4, unit: "kg" }],
    servings: 10,
  });
  assert.equal(res.status, 200);
  const { estimate } = await res.json();
  assert.ok(estimate.low > 0 && estimate.high > estimate.low);
});

test("cost estimate rejects bad input", async () => {
  const cases = [
    [{ ingredients: [], servings: 4 }, "empty list"],
    [{ ingredients: [{ id: "rice", qty: 1, unit: "kg" }], servings: 0 }, "zero servings"],
    [{ ingredients: [{ id: "unicorn", qty: 1, unit: "kg" }], servings: 2 }, "unknown ingredient"],
    [{ ingredients: [{ id: "rice", qty: -1, unit: "kg" }], servings: 2 }, "negative qty"],
    [{ ingredients: [{ id: "rice", qty: 1, unit: "stone" }], servings: 2 }, "unknown unit"],
  ];
  for (const [body, label] of cases) {
    const res = await post("/api/cost/estimate", body);
    assert.equal(res.status, 400, label);
  }
});

test("protected routes require a token", async () => {
  for (const path of ["/api/reservations", "/api/users", "/api/auth/me"]) {
    assert.equal((await fetch(base + path)).status, 401, path);
  }
  assert.equal((await post("/api/reservations", {})).status, 401);
  assert.equal((await post("/api/listings", {})).status, 401);
});

test("demo reset needs sign-in (no longer open to anyone)", async () => {
  assert.equal((await post("/api/dev/reset", {})).status, 401);
});

test("register validates input before touching the database", async () => {
  const bad = await post("/api/auth/register", { name: "A", email: "nope", password: "12345678", role: "donor", organization: "O", area: "X" });
  assert.equal(bad.status, 400);
  const short = await post("/api/auth/register", { name: "A", email: "a@b.my", password: "short", role: "donor", organization: "O", area: "X" });
  assert.equal(short.status, 400);
  const admin = await post("/api/auth/register", { name: "A", email: "a@b.my", password: "longenough", role: "admin", organization: "O", area: "X" });
  assert.equal(admin.status, 403);
});

test("unknown API routes return 404 JSON", async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
});
