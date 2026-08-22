import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import ErrorState from "../../src/components/ErrorState.jsx";
import EmptyState from "../../src/components/EmptyState.jsx";

describe("ErrorState", () => {
  it("renders the provided message and calls onRetry when 'Try Again' is clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorState message="Can't reach the API." onRetry={onRetry} />);

    expect(screen.getByText("Can't reach the API.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not render a retry button when onRetry is not provided", () => {
    render(<ErrorState message="Something broke." />);
    expect(screen.queryByRole("button", { name: /try again/i })).not.toBeInTheDocument();
  });
});

describe("EmptyState", () => {
  it("renders the default title and subtitle when no props are given", () => {
    render(<EmptyState />);
    expect(screen.getByText("No data found for this period.")).toBeInTheDocument();
    expect(screen.getByText(/try changing your date range/i)).toBeInTheDocument();
  });

  it("renders custom title and subtitle when provided", () => {
    render(<EmptyState title="Nothing here" subtitle="Adjust your filters" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Adjust your filters")).toBeInTheDocument();
  });
});
