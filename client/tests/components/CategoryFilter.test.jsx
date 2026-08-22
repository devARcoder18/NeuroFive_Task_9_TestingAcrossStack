import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import CategoryFilter from "../../src/components/CategoryFilter.jsx";

const CATEGORIES = ["Electronics", "Apparel", "Beauty"];

describe("CategoryFilter", () => {
  it("shows 'All Categories' as the default label and the dropdown is closed initially", () => {
    render(<CategoryFilter categories={CATEGORIES} value="all" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /all categories/i })).toBeInTheDocument();
    expect(screen.queryByText("Electronics")).not.toBeInTheDocument();
  });

  it("opens the dropdown and lists every category plus 'All Categories'", async () => {
    const user = userEvent.setup();
    render(<CategoryFilter categories={CATEGORIES} value="all" onChange={() => {}} />);

    await user.click(screen.getByRole("button", { name: /all categories/i }));

    for (const category of CATEGORIES) {
      expect(screen.getByText(category)).toBeInTheDocument();
    }
  });

  it("calls onChange with the selected category and closes the dropdown", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CategoryFilter categories={CATEGORIES} value="all" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: /all categories/i }));
    await user.click(screen.getByText("Beauty"));

    expect(onChange).toHaveBeenCalledWith("Beauty");
    // Dropdown closes after selection, so the option list disappears.
    expect(screen.queryByText("Apparel")).not.toBeInTheDocument();
  });
});
