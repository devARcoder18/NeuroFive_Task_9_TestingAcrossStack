require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Order = require("../models/Order");

const CATEGORY_PRICE_RANGES = {
  Electronics: [80, 900],
  Apparel: [15, 150],
  "Home & Living": [20, 400],
  Beauty: [8, 90],
  Sports: [12, 250],
};

const FIRST_NAMES = [
  "Ayesha", "Bilal", "Sara", "Hamza", "Zainab", "Usman", "Mahnoor", "Ali",
  "Areeba", "Talha", "Fatima", "Danish", "Hira", "Omar", "Noor", "Faisal",
];
const LAST_NAMES = [
  "Khan", "Ahmed", "Malik", "Sheikh", "Raza", "Iqbal", "Chaudhry", "Baig",
];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function randomInt(min, max) {
  return Math.floor(randomBetween(min, max + 1));
}

function randomChoice(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

function randomDateWithinDays(daysAgoMax) {
  const now = Date.now();
  const offsetMs = randomInt(0, daysAgoMax) * 24 * 60 * 60 * 1000;
  const jitterMs = randomInt(0, 23) * 60 * 60 * 1000; // spread across the day
  return new Date(now - offsetMs - jitterMs);
}

function buildRecord() {
  const category = randomChoice(Object.keys(CATEGORY_PRICE_RANGES));
  const [min, max] = CATEGORY_PRICE_RANGES[category];
  const amount = Math.round(randomBetween(min, max) * 100) / 100;
  const statusRoll = Math.random();
  const status = statusRoll < 0.85 ? "completed" : statusRoll < 0.95 ? "pending" : "refunded";
  const customerName = `${randomChoice(FIRST_NAMES)} ${randomChoice(LAST_NAMES)}`;

  return {
    category,
    amount,
    status,
    customerName,
    createdAt: randomDateWithinDays(89), // spread across last 90 days
  };
}

async function seed() {
  try {
    await connectDB();

    const count = await Order.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} orders. Skipping seed.`);
      console.log("Run with --force to wipe and reseed.");
      if (!process.argv.includes("--force")) {
        await mongoose.disconnect();
        return;
      }
      await Order.deleteMany({});
      console.log("Existing orders removed.");
    }

    const RECORD_COUNT = 180;
    const records = Array.from({ length: RECORD_COUNT }, buildRecord);

    // createdAt is normally managed by timestamps: true, so insert directly
    // via the collection to allow backdating seed records realistically.
    await Order.collection.insertMany(
      records.map((r) => ({ ...r, updatedAt: r.createdAt }))
    );

    console.log(`Seeded ${RECORD_COUNT} demo orders across the last 90 days.`);
    await mongoose.disconnect();
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exit(1);
  }
}

seed();
