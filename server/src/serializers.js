function publicProfile(user) {
  if (!user) return undefined;
  return {
    id: user._id ? user._id.toString() : String(user),
    name: user.name,
    role: user.role,
    organization: user.organization,
    area: user.area,
    verified: Boolean(user.verified),
  };
}

function userJSON(user, { includeContact = false } = {}) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: includeContact ? user.email : "",
    role: user.role,
    organization: user.organization,
    area: user.area,
    phone: includeContact ? user.phone : "",
    verified: Boolean(user.verified),
  };
}

function listingJSON(doc) {
  const donor = doc.donor && doc.donor.name ? publicProfile(doc.donor) : undefined;
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    category: doc.category,
    donorId: donor ? donor.id : String(doc.donor),
    donor,
    storeId: doc.storeSlug,
    portions: doc.portions,
    unit: doc.unit,
    weightKg: doc.weightKg,
    retailValue: doc.retailValue,
    price: doc.price,
    pickupStart: doc.pickupStart,
    pickupEnd: doc.pickupEnd,
    dayLabel: doc.dayLabel,
    listedAgo: doc.listedAgo,
    tags: doc.tags,
    allergens: doc.allergens,
    image: doc.image,
    status: doc.status,
  };
}

function listingSummary(doc) {
  if (!doc || !doc.title) return undefined;
  return {
    id: doc._id.toString(),
    title: doc.title,
    unit: doc.unit,
    image: doc.image,
    portions: doc.portions,
    weightKg: doc.weightKg,
    pickupStart: doc.pickupStart,
    pickupEnd: doc.pickupEnd,
    storeId: doc.storeSlug,
  };
}

function reservationJSON(doc) {
  return {
    id: doc._id.toString(),
    listingId:
      doc.listing && doc.listing._id
        ? doc.listing._id.toString()
        : String(doc.listing),
    recipientId:
      doc.recipient && doc.recipient._id
        ? doc.recipient._id.toString()
        : String(doc.recipient),
    portions: doc.portions,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    code: doc.code,
    note: doc.note || undefined,
    listing: listingSummary(doc.listing),
    recipient: publicProfile(doc.recipient),
  };
}

module.exports = {
  userJSON,
  listingJSON,
  reservationJSON,
};
