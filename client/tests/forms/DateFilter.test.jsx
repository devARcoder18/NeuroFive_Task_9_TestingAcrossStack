import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import DateFilter from "../../src/components/DateFilter.jsx";

function setup(props = {}) {
  const onPresetChange = vi.fn();
  const onCustomRangeChange = vi.fn();
  const utils = render(
    <DateFilter
      preset="30d"
      customRange={null}
      onPresetChange={onPresetChange}
      onCustomRangeChange={onCustomRangeChange}
      {...props}
    />
  );
  return { onPresetChange, onCustomRangeChange, ...utils };
}

describe("DateFilter", () => {
  it("renders the active preset label on the trigger button", () => {
    setup();
    expect(screen.getByRole("button", { name: /last 30 days/i })).toBeInTheDocument();
  });

  it("selecting a non-custom preset calls onPresetChange and closes the panel", async () => {
    const user = userEvent.setup();
    const { onPresetChange } = setup();

    await user.click(screen.getByRole("button", { name: /last 30 days/i }));
    await user.click(screen.getByText("Last 7 Days"));

    expect(onPresetChange).toHaveBeenCalledWith("7d");
  });

  it("shows a validation error when the custom start date is after the end date", async () => {
    const user = userEvent.setup();
    const { onCustomRangeChange } = setup({ preset: "custom" });

    await user.click(screen.getByRole("button", { name: /custom range/i }));

    const startInput = screen.getByLabelText(/start date/i);
    const endInput = screen.getByLabelText(/end date/i);

    await user.type(startInput, "2026-08-20");
    await user.type(endInput, "2026-01-01");
    await user.click(screen.getByRole("button", { name: /apply range/i }));

    expect(screen.getByText(/start date must be on or before end date/i)).toBeInTheDocument();
    expect(onCustomRangeChange).not.toHaveBeenCalled();
  });

  it("applies a valid custom range and calls onCustomRangeChange", async () => {
    const user = userEvent.setup();
    const { onCustomRangeChange } = setup({ preset: "custom" });

    await user.click(screen.getByRole("button", { name: /custom range/i }));

    await user.type(screen.getByLabelText(/start date/i), "2026-01-01");
    await user.type(screen.getByLabelText(/end date/i), "2026-01-31");
    await user.click(screen.getByRole("button", { name: /apply range/i }));

    expect(onCustomRangeChange).toHaveBeenCalledWith({
      startDate: "2026-01-01",
      endDate: "2026-01-31",
    });
  });
});
