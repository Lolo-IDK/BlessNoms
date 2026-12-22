const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const { createApp } = require("./src/app");
const { connectDatabase, disconnectDatabase } = require("./src/db");
const { seedDatabase } = require("./src/seed");

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error(
      "JWT_SECRET is missing. Copy server/.env.example to server/.env and set a secret.",
    );
  }

  await connectDatabase();

  if (await seedDatabase()) {
    console.log(
      "[seed] demo data inserted — sign in with donor@blessnoms.my / blessnoms",
    );
  }

  const port = Number(process.env.PORT) || 4000;
  const host = process.env.HOST || "127.0.0.1";
  const app = createApp();
  const server = app.listen(port, host, () => {
    console.log(`[api] BlessNoms API listening on http://${host}:${port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[api] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  console.error("[api] failed to start:", error);
  process.exit(1);
});
