// Allowed reservation status changes, kept separate so they can be unit tested.
const TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["collected", "cancelled"],
  collected: [],
  cancelled: [],
};

const STATUSES = ["confirmed", "collected", "cancelled"];

function canTransition(from, to) {
  return Boolean(TRANSITIONS[from]?.includes(to));
}

// Who may request a given status change.
//   cancelled            -> the recipient who made the claim, or an admin
//   confirmed/collected  -> the donor who owns the listing, or an admin
function canActorSetStatus(status, { isRecipient, isDonor, isAdmin }) {
  if (isAdmin) return true;
  return status === "cancelled" ? isRecipient : isDonor;
}

module.exports = { TRANSITIONS, STATUSES, canTransition, canActorSetStatus };
