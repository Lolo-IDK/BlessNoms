const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  const useMemory = process.env.USE_IN_MEMORY_DB === "true" || !uri;

  if (useMemory) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "MONGODB_URI is required in production. In-memory MongoDB is for local development only.",
      );
    }
    const { MongoMemoryServer } = require("mongodb-memory-server");
    const mongod = await MongoMemoryServer.create({
      instance: { dbName: "blessnoms" },
    });
    global.__MONGOD__ = mongod;
    await mongoose.connect(mongod.getUri("blessnoms"));
    console.log("[db] using in-memory MongoDB (development only)");
    return;
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(
    `[db] connected to ${mongoose.connection.host}/${mongoose.connection.name}`,
  );
}

async function disconnectDatabase() {
  await mongoose.disconnect();
  if (global.__MONGOD__) {
    await global.__MONGOD__.stop();
    global.__MONGOD__ = null;
  }
}

module.exports = { connectDatabase, disconnectDatabase };
