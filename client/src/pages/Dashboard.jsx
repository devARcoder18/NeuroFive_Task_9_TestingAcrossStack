import { useState, useEffect, useCallback } from "react";
import { Receipt, DollarSign, TrendingUp, Percent, RotateCw } from "lucide-react";

import DashboardLayout from "../components/DashboardLayout.jsx";
import DateFilter from "../components/DateFilter.jsx";
import CategoryFilter from "../components/CategoryFilter.jsx";
import StatCard from "../components/StatCard.jsx";
import ChartCard from "../components/ChartCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { StatCardSkeleton, ChartSkeleton } from "../components/LoadingSkeleton.jsx";

import RevenueLineChart from "../components/charts/RevenueLineChart.jsx";
import CategoryBarChart from "../components/charts/CategoryBarChart.jsx";
import DistributionDonutChart from "../components/charts/DistributionDonutChart.jsx";
import OrderVolumeChart from "../components/charts/OrderVolumeChart.jsx";

import { getDashboardStats, getDashboardAnalytics, getCategories } from "../services/dashboardApi.js";
import { rangeForPreset } from "../utils/dateRanges.js";

export default function Dashboard() {
  const [preset, setPreset] = useState("30d");
  const [customRange, setCustomRange] = useState(null);
  const [category, setCategory] = useState("all");
  const [categories, setCategories] = useState([]);

  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const activeRange = preset === "custom" ? customRange : rangeForPreset(preset);

  const fetchData = useCallback(async () => {
    if (preset === "custom" && !customRange) return; // wait for a valid custom range

    setLoading(true);
    setError(null);

    const filters = { ...activeRange, category };

    try {
      const [statsRes, analyticsRes] = await Promise.all([
        getDashboardStats(filters),
        getDashboardAnalytics(filters),
      ]);
      setStats(statsRes.stats);
      setAnalytics(analyticsRes);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.code === "ERR_NETWORK"
            ? "Can't reach the API. Is the backend server running?"
            : "Unable to load dashboard data.")
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, customRange, category]);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const hasData = analytics && (analytics.trend?.length > 0 || analytics.distribution?.length > 0);

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text">
            Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Monitor your data and understand performance at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateFilter
            preset={preset}
            customRange={customRange}
            onPresetChange={setPreset}
            onCustomRangeChange={setCustomRange}
          />
          <CategoryFilter categories={categories} value={category} onChange={setCategory} />
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm font-medium text-text-muted shadow-sm transition-colors hover:border-brand/40 hover:text-brand disabled:opacity-50"
          >
            <RotateCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {loading || !stats ? (
              Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
            ) : (
              <>
                <StatCard
                  icon={Receipt}
                  label="Total Records"
                  value={stats.total.toLocaleString()}
                  change={stats.growth}
                  comparisonText="vs previous period"
                  accent="brand"
                  sparkline={analytics?.trend?.map((t) => t.orders)}
                />
                <StatCard
                  icon={DollarSign}
                  label="Total Revenue"
                  value={`$${stats.revenue.toLocaleString()}`}
                  change={stats.growth}
                  comparisonText="vs previous period"
                  accent="positive"
                  sparkline={analytics?.trend?.map((t) => t.revenue)}
                />
                <StatCard
                  icon={TrendingUp}
                  label="Average Value"
                  value={`$${stats.average.toLocaleString()}`}
                  change={stats.growth / 2}
                  comparisonText="vs previous period"
                  accent="cyan"
                  sparkline={analytics?.trend?.map((t) => t.revenue / Math.max(t.orders, 1))}
                />
                <StatCard
                  icon={Percent}
                  label="Growth Rate"
                  value={`${stats.growth >= 0 ? "+" : ""}${stats.growth.toFixed(1)}%`}
                  change={stats.growth}
                  comparisonText="vs previous period"
                  accent="amber"
                />
              </>
            )}
          </div>

          {/* Line chart */}
          <div className="mt-5">
            {loading ? (
              <ChartSkeleton />
            ) : (
              <ChartCard title="Revenue Over Time" subtitle="Daily revenue for the selected period">
                {analytics?.trend?.length > 0 ? (
                  <RevenueLineChart data={analytics.trend} />
                ) : (
                  <EmptyState />
                )}
              </ChartCard>
            )}
          </div>

          {/* Bar + Donut */}
          <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-5">
            <div className="xl:col-span-3">
              {loading ? (
                <ChartSkeleton />
              ) : (
                <ChartCard title="Performance by Category" subtitle="Revenue generated per category">
                  {analytics?.categories?.length > 0 ? (
                    <CategoryBarChart data={analytics.categories} />
                  ) : (
                    <EmptyState />
                  )}
                </ChartCard>
              )}
            </div>
            <div className="xl:col-span-2">
              {loading ? (
                <ChartSkeleton />
              ) : (
                <ChartCard title="Data Distribution" subtitle="Share of revenue by category">
                  {analytics?.distribution?.length > 0 ? (
                    <DistributionDonutChart data={analytics.distribution} />
                  ) : (
                    <EmptyState />
                  )}
                </ChartCard>
              )}
            </div>
          </div>

          {/* Optional 4th visualization */}
          <div className="mt-5">
            {loading ? (
              <ChartSkeleton height="h-56" />
            ) : (
              <ChartCard title="Order Volume" subtitle="Number of orders placed per day">
                {analytics?.trend?.length > 0 ? (
                  <OrderVolumeChart data={analytics.trend} />
                ) : (
                  <EmptyState />
                )}
              </ChartCard>
            )}
          </div>

          {!loading && !hasData && (
            <p className="mt-4 text-center text-xs text-text-faint">
              No records match the current filters. Try widening the date range.
            </p>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
