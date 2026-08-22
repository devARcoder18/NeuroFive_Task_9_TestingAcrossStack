const Order = require("../models/Order");

const MS_IN_DAY = 24 * 60 * 60 * 1000;

/**
 * Parses and validates startDate / endDate / category query params.
 * Falls back to "last 30 days" / "all categories" when not provided.
 * Throws a descriptive error for invalid input so the route handler
 * can respond with a clean 400 instead of a raw Mongo error.
 */
function parseFilters(query) {
  const { category } = query;
  let { startDate, endDate } = query;

  const now = new Date();
  const defaultEnd = now;
  const defaultStart = new Date(now.getTime() - 29 * MS_IN_DAY);

  const start = startDate ? new Date(startDate) : defaultStart;
  const end = endDate ? new Date(endDate) : defaultEnd;

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    const err = new Error("startDate/endDate must be valid dates (YYYY-MM-DD).");
    err.status = 400;
    throw err;
  }

  if (start > end) {
    const err = new Error("startDate cannot be after endDate.");
    err.status = 400;
    throw err;
  }

  // Include the entire end day.
  const inclusiveEnd = new Date(end);
  inclusiveEnd.setHours(23, 59, 59, 999);

  const match = { createdAt: { $gte: start, $lte: inclusiveEnd } };

  if (category && category !== "all") {
    if (!Order.CATEGORIES.includes(category)) {
      const err = new Error(`Unknown category "${category}".`);
      err.status = 400;
      throw err;
    }
    match.category = category;
  }

  return { match, start, end: inclusiveEnd };
}

// GET /api/dashboard/stats
async function getStats(req, res, next) {
  try {
    const { match, start, end } = parseFilters(req.query);

    const periodLengthMs = end.getTime() - start.getTime();
    const prevEnd = new Date(start.getTime() - 1);
    const prevStart = new Date(prevEnd.getTime() - periodLengthMs);
    const prevMatch = { ...match, createdAt: { $gte: prevStart, $lte: prevEnd } };

    const [currentAgg, prevAgg] = await Promise.all([
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            revenue: { $sum: "$amount" },
            average: { $avg: "$amount" },
          },
        },
      ]),
      Order.aggregate([
        { $match: prevMatch },
        { $group: { _id: null, revenue: { $sum: "$amount" } } },
      ]),
    ]);

    const current = currentAgg[0] || { total: 0, revenue: 0, average: 0 };
    const prevRevenue = prevAgg[0]?.revenue || 0;

    let growth = 0;
    if (prevRevenue > 0) {
      growth = ((current.revenue - prevRevenue) / prevRevenue) * 100;
    } else if (current.revenue > 0) {
      growth = 100;
    }

    res.json({
      success: true,
      stats: {
        total: current.total,
        revenue: Math.round(current.revenue * 100) / 100,
        average: Math.round((current.average || 0) * 100) / 100,
        growth: Math.round(growth * 10) / 10,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/dashboard/analytics
async function getAnalytics(req, res, next) {
  try {
    const { match } = parseFilters(req.query);

    const [trend, byCategory] = await Promise.all([
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$amount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: "$_id",
            revenue: { $round: ["$revenue", 2] },
            orders: 1,
          },
        },
      ]),
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: "$category",
            revenue: { $sum: "$amount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { revenue: -1 } },
        {
          $project: {
            _id: 0,
            category: "$_id",
            revenue: { $round: ["$revenue", 2] },
            orders: 1,
          },
        },
      ]),
    ]);

    const totalRevenue = byCategory.reduce((sum, c) => sum + c.revenue, 0);
    const distribution = byCategory.map((c) => ({
      category: c.category,
      value: c.revenue,
      percentage: totalRevenue > 0 ? Math.round((c.revenue / totalRevenue) * 1000) / 10 : 0,
    }));

    res.json({
      success: true,
      trend,
      categories: byCategory,
      distribution,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/dashboard/categories
async function getCategories(req, res, next) {
  try {
    res.json({ success: true, categories: Order.CATEGORIES });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats, getAnalytics, getCategories };
