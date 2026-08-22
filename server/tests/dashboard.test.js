// describe/it/expect/beforeAll/afterAll/afterEach are provided as Vitest
// globals (see vitest.config.js) so this file works cleanly under CommonJS.
const request = require("supertest");

const createApp = require("../app");
const Order = require("../models/Order");
const { connectTestDB, clearTestDB, closeTestDB } = require("./testDb");

const app = createApp();

/**
 * Helper to insert a seeded order at a specific number of days ago,
 * mirroring the shape produced by server/seed/seedData.js.
 */
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

async function seedOrders() {
  await Order.insertMany([
    { category: "Electronics", amount: 100, status: "completed", customerName: "Ayesha Khan", createdAt: daysAgo(2) },
    { category: "Electronics", amount: 200, status: "completed", customerName: "Bilal Ahmed", createdAt: daysAgo(5) },
    { category: "Apparel", amount: 50, status: "completed", customerName: "Sara Malik", createdAt: daysAgo(10) },
    { category: "Beauty", amount: 30, status: "pending", customerName: "Hamza Raza", createdAt: daysAgo(40) }, // outside default 30d window
  ]);
}

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe("GET /api/health", () => {
  it("returns 200 and a success payload", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe("GET /api/dashboard/categories", () => {
  it("returns the fixed list of order categories", async () => {
    const res = await request(app).get("/api/dashboard/categories");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.categories).toEqual(
      expect.arrayContaining(["Electronics", "Apparel", "Home & Living", "Beauty", "Sports"])
    );
  });
});

describe("GET /api/dashboard/stats", () => {
  it("returns zeroed stats when there is no matching data", async () => {
    const res = await request(app).get("/api/dashboard/stats");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.stats).toEqual({ total: 0, revenue: 0, average: 0, growth: 0 });
  });

  it("aggregates total, revenue and average correctly within the default 30-day window", async () => {
    await seedOrders();
    const res = await request(app).get("/api/dashboard/stats");
    expect(res.status).toBe(200);
    // Only the two orders within the last 30 days should count (100 + 200 + 50 = 350 over 3 orders);
    // the 40-day-old Beauty order falls outside the default window.
    expect(res.body.stats.total).toBe(3);
    expect(res.body.stats.revenue).toBe(350);
    expect(res.body.stats.average).toBeCloseTo(116.67, 1);
  });

  it("filters by category and only counts matching orders", async () => {
    await seedOrders();
    const res = await request(app).get("/api/dashboard/stats?category=Electronics");
    expect(res.status).toBe(200);
    expect(res.body.stats.total).toBe(2);
    expect(res.body.stats.revenue).toBe(300);
  });

  it("rejects an invalid date with 400", async () => {
    const res = await request(app).get("/api/dashboard/stats?startDate=not-a-date");
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects startDate after endDate with 400", async () => {
    const res = await request(app).get(
      "/api/dashboard/stats?startDate=2026-08-20&endDate=2026-01-01"
    );
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects an unknown category with 400", async () => {
    const res = await request(app).get("/api/dashboard/stats?category=NotACategory");
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/unknown category/i);
  });
});

describe("GET /api/dashboard/analytics", () => {
  it("returns a daily trend and per-category breakdown for matching orders", async () => {
    await seedOrders();
    const res = await request(app).get("/api/dashboard/analytics");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.trend)).toBe(true);
    expect(Array.isArray(res.body.categories)).toBe(true);
    expect(Array.isArray(res.body.distribution)).toBe(true);

    const electronicsRow = res.body.categories.find((c) => c.category === "Electronics");
    expect(electronicsRow.revenue).toBe(300);
    expect(electronicsRow.orders).toBe(2);
  });

  it("returns empty arrays (not an error) when no orders match the filters", async () => {
    const res = await request(app).get("/api/dashboard/analytics?category=Sports");
    expect(res.status).toBe(200);
    expect(res.body.trend).toEqual([]);
    expect(res.body.categories).toEqual([]);
  });
});

describe("Unknown routes", () => {
  it("returns 404 for a route that does not exist", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
