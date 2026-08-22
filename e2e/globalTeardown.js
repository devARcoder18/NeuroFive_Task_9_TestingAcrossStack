const mongoose = require("mongoose");

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/pulseboard_e2e_test";

module.exports = async function globalTeardown() {
  await mongoose.connect(TEST_MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  console.log("[e2e] Test database dropped.");
};
