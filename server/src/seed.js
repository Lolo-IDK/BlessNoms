const path = require("path");
const bcrypt = require("bcryptjs");
const Store = require("./models/Store");
const User = require("./models/User");
const Listing = require("./models/Listing");
const Reservation = require("./models/Reservation");
const { STORES, USERS, LISTINGS, RESERVATIONS } = require("./data/seedData");

const DEMO_PASSWORD = "blessnoms";

async function upsertStores() {
  await Store.bulkWrite(
    STORES.map((store) => ({
      updateOne: {
        filter: { slug: store.slug },
        update: { $set: store },
        upsert: true,
      },
    })),
  );
}

async function seedDatabase({ force = false } = {}) {
  if (force) {
    await Promise.all([
      Reservation.deleteMany({}),
      Listing.deleteMany({}),
      User.deleteMany({}),
      Store.deleteMany({}),
    ]);
  }

  await upsertStores();

  if ((await User.countDocuments()) > 0) return false;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const usersByEmail = {};

  for (const user of USERS) {
    usersByEmail[user.email] = await User.create({ ...user, passwordHash });
  }

  const listingsByKey = {};
  for (const listing of LISTINGS) {
    const donor = usersByEmail[listing.donorEmail];
    const { key, donorEmail, storeSlug, ...fields } = listing;
    listingsByKey[key] = await Listing.create({
      ...fields,
      donor: donor._id,
      storeSlug,
    });
  }

  for (const reservation of RESERVATIONS) {
    const { listingKey, recipientEmail, ...fields } = reservation;
    await Reservation.create({
      ...fields,
      listing: listingsByKey[listingKey]._id,
      recipient: usersByEmail[recipientEmail]._id,
    });
  }

  return true;
}

if (require.main === module) {
  require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
  const { connectDatabase, disconnectDatabase } = require("./db");

  (async () => {
    await connectDatabase();
    const seeded = await seedDatabase({ force: true });
    console.log(
      seeded
        ? `[seed] inserted demo data (${USERS.length} users, ${LISTINGS.length} listings)`
        : "[seed] nothing to do",
    );
    console.log(`[seed] demo password: ${DEMO_PASSWORD}`);
  })()
    .catch((error) => {
      console.error("[seed] failed:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await disconnectDatabase();
    });
}

module.exports = { seedDatabase, DEMO_PASSWORD };
