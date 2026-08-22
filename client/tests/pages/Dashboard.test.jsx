import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

import Dashboard from "../../src/pages/Dashboard.jsx";
import * as dashboardApi from "../../src/services/dashboardApi.js";

vi.mock("../../src/services/dashboardApi.js", () => ({
  getDashboardStats: vi.fn(),
  getDashboardAnalytics: vi.fn(),
  getCategories: vi.fn(),
}));

const STATS_RESPONSE = {
  stats: { total: 42, revenue: 1234.56, average: 29.4, growth: 8.2 },
};

const ANALYTICS_RESPONSE = {
  trend: [{ date: "2026-08-19", revenue: 500, orders: 10 }],
  categories: [{ category: "Electronics", revenue: 500, orders: 10 }],
  distribution: [{ category: "Electronics", value: 500, percentage: 100 }],
};

beforeEach(() => {
  vi.clearAllMocks();
  dashboardApi.getCategories.mockResolvedValue({ categories: ["Electronics", "Apparel"] });
});

describe("Dashboard - successful load", () => {
  it("shows loading skeletons first, then renders stat values once the API resolves", async () => {
    dashboardApi.getDashboardStats.mockResolvedValue(STATS_RESPONSE);
    dashboardApi.getDashboardAnalytics.mockResolvedValue(ANALYTICS_RESPONSE);

    render(<Dashboard />);

    // Stat values shouldn't be there yet on first render.
    expect(screen.queryByText("$1,234.56")).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("42")).toBeInTheDocument();
    });
    expect(screen.getByText("$1,234.56")).toBeInTheDocument();
    expect(dashboardApi.getDashboardStats).toHaveBeenCalledTimes(1);
    expect(dashboardApi.getDashboardAnalytics).toHaveBeenCalledTimes(1);
  });

  it("refetches data when the category filter changes", async () => {
    const user = userEvent.setup();
    dashboardApi.getDashboardStats.mockResolvedValue(STATS_RESPONSE);
    dashboardApi.getDashboardAnalytics.mockResolvedValue(ANALYTICS_RESPONSE);

    render(<Dashboard />);
    await waitFor(() => expect(screen.getByText("42")).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /all categories/i }));
    // "Electronics" also appears in the chart/legend once data loads, so
    // scope the click to the dropdown option (rendered as a <button>).
    await user.click(screen.getByRole("button", { name: "Electronics" }));

    await waitFor(() => {
      expect(dashboardApi.getDashboardStats).toHaveBeenCalledTimes(2);
    });
    const lastCallFilters = dashboardApi.getDashboardStats.mock.calls[1][0];
    expect(lastCallFilters.category).toBe("Electronics");
  });
});

describe("Dashboard - error state", () => {
  it("shows an error message with a retry button when the API call fails, and does not crash", async () => {
    dashboardApi.getDashboardStats.mockRejectedValue(new Error("Network Error"));
    dashboardApi.getDashboardAnalytics.mockResolvedValue(ANALYTICS_RESPONSE);

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText(/unable to load dashboard data/i)).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
    // Stat cards should not be rendered while in the error state.
    expect(screen.queryByText("Total Records")).not.toBeInTheDocument();
  });

  it("retrying after an error re-calls the API and can recover to the success state", async () => {
    const user = userEvent.setup();
    dashboardApi.getDashboardStats
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValueOnce(STATS_RESPONSE);
    dashboardApi.getDashboardAnalytics.mockResolvedValue(ANALYTICS_RESPONSE);

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /try again/i }));

    await waitFor(() => {
      expect(screen.getByText("42")).toBeInTheDocument();
    });
  });
});
