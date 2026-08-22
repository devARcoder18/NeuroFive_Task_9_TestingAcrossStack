import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

/**
 * Builds a clean query-params object, dropping "all"/empty values so
 * the backend receives only meaningful filters.
 */
function buildParams({ startDate, endDate, category } = {}) {
  const params = {};
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;
  if (category && category !== "all") params.category = category;
  return params;
}

export async function getDashboardStats(filters) {
  const { data } = await client.get("/dashboard/stats", { params: buildParams(filters) });
  return data;
}

export async function getDashboardAnalytics(filters) {
  const { data } = await client.get("/dashboard/analytics", { params: buildParams(filters) });
  return data;
}

export async function getCategories() {
  const { data } = await client.get("/dashboard/categories");
  return data;
}

export default { getDashboardStats, getDashboardAnalytics, getCategories };
