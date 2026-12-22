const test = require("node:test");
const assert = require("node:assert/strict");
const { canTransition, canActorSetStatus } = require("../src/lib/reservationRules");

test("pending can be confirmed or cancelled, not collected", () => {
  assert.ok(canTransition("pending", "confirmed"));
  assert.ok(canTransition("pending", "cancelled"));
  assert.ok(!canTransition("pending", "collected"));
});

test("confirmed can be collected or cancelled", () => {
  assert.ok(canTransition("confirmed", "collected"));
  assert.ok(canTransition("confirmed", "cancelled"));
});

test("collected and cancelled are final", () => {
  for (const to of ["confirmed", "collected", "cancelled"]) {
    assert.ok(!canTransition("collected", to));
    assert.ok(!canTransition("cancelled", to));
  }
});

test("unknown statuses are rejected", () => {
  assert.ok(!canTransition("nonsense", "confirmed"));
  assert.ok(!canTransition("pending", "nonsense"));
});

test("only the recipient (or admin) may cancel", () => {
  assert.ok(canActorSetStatus("cancelled", { isRecipient: true, isDonor: false, isAdmin: false }));
  assert.ok(!canActorSetStatus("cancelled", { isRecipient: false, isDonor: true, isAdmin: false }));
  assert.ok(canActorSetStatus("cancelled", { isRecipient: false, isDonor: false, isAdmin: true }));
});

test("only the donor (or admin) may confirm or collect", () => {
  for (const status of ["confirmed", "collected"]) {
    assert.ok(canActorSetStatus(status, { isRecipient: false, isDonor: true, isAdmin: false }));
    assert.ok(!canActorSetStatus(status, { isRecipient: true, isDonor: false, isAdmin: false }));
    assert.ok(canActorSetStatus(status, { isRecipient: false, isDonor: false, isAdmin: true }));
  }
});
