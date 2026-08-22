const mongoose = require("mongoose");

// Uses your REAL local MongoDB server (the same one the app already needs
// to run - see server/.env) but points at a completely separate database
// name, so tests never touch or affect the production "dashboard" data.
//
// We intentionally do NOT use mongodb-memory-server here: it downloads a
// ~500MB MongoDB binary on first run, which can be painfully slow or get
// throttled on some networks. Since a local mongod is already required for
// this project anyway, reusing it for tests is simpler and instant.
const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/pulseboard_backend_test";

async function connectTestDB() {
  await mongoose.connect(TEST_MONGODB_URI);
}

async function clearTestDB() {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
}

async function closeTestDB() {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}

module.exports = { connectTestDB, clearTestDB, closeTestDB };
