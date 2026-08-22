const mongoose = require("mongoose");
const path = require("path");

// Reuse the REAL Mongoose model from the actual application - we are not
// redefining the schema, just pointing it at an isolated test database.
const Order = require(path.join(__dirname, "..", "server", "models", "Order.js"));

const TEST_MONGODB_URI =
  process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/pulseboard_e2e_test";

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

/**
 * Deterministic fixture data so the E2E assertions can rely on exact
 * numbers instead of "something changed" checks.
 *
 *   Default 30-day window: Electronics(2) + Apparel(1) = 3 orders, $350
 *   90-day window:         all 4 orders = 4 orders, $650
 *   Electronics @ 90d:     2 orders, $150
 */
const FIXTURE_ORDERS = [
  { category: "Electronics", amount: 100, status: "completed", customerName: "Ayesha Khan", createdAt: daysAgo(0) },
  { category: "Electronics", amount: 50, status: "completed", customerName: "Bilal Ahmed", createdAt: daysAgo(5) },
  { category: "Apparel", amount: 200, status: "completed", customerName: "Sara Malik", createdAt: daysAgo(3) },
  { category: "Beauty", amount: 300, status: "completed", customerName: "Hamza Raza", createdAt: daysAgo(45) },
];

module.exports = async function globalSetup() {
  await mongoose.connect(TEST_MONGODB_URI);
  await Order.deleteMany({});
  await Order.insertMany(FIXTURE_ORDERS);
  await mongoose.disconnect();
  console.log(`[e2e] Seeded ${FIXTURE_ORDERS.length} fixture orders into ${TEST_MONGODB_URI}`);
};
