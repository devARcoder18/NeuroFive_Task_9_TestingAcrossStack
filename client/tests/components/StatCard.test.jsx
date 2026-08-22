import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { DollarSign } from "lucide-react";
import StatCard from "../../src/components/StatCard.jsx";

describe("StatCard", () => {
  it("renders the label, value, and positive change indicator", () => {
    render(
      <StatCard
        icon={DollarSign}
        label="Total Revenue"
        value="$1,250.50"
        change={12.4}
        comparisonText="vs previous period"
        accent="positive"
      />
    );

    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("$1,250.50")).toBeInTheDocument();
    expect(screen.getByText("12.4%")).toBeInTheDocument();
    expect(screen.getByText("vs previous period")).toBeInTheDocument();
  });

  it("renders a negative change with the negative styling class", () => {
    render(
      <StatCard
        icon={DollarSign}
        label="Growth Rate"
        value="-5.0%"
        change={-5}
        comparisonText="vs previous period"
      />
    );

    const badge = screen.getByText("5.0%");
    expect(badge.className).toMatch(/negative/);
  });

  it("does not render the sparkline wrapper when fewer than 2 data points are provided", () => {
    const { container } = render(
      <StatCard icon={DollarSign} label="Total" value="10" change={1} comparisonText="x" sparkline={[5]} />
    );
    // The sparkline wrapper only appears when sparkline.length > 1 (see StatCard.jsx)
    expect(container.querySelector(".opacity-90")).not.toBeInTheDocument();
  });
});
