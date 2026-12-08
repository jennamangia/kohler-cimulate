import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Hero, Reimagined, Today } from "@/components/microsite/Sections";
import { account } from "@/config/accounts";

function Comparison() {
  const [active, setActive] = useState(0);
  return (
    <>
      <Hero setActive={setActive} />
      <Today active={active} setActive={setActive} />
      <Reimagined active={active} setActive={setActive} />
    </>
  );
}

describe("Kohler search comparison", () => {
  it("keeps the three entry points and the matching screenshot pairs synchronized", () => {
    const { container } = render(<Comparison />);
    const todaySection = container.querySelector<HTMLElement>("#today")!;
    const scrollIntoView = vi.fn();
    todaySection.scrollIntoView = scrollIntoView;
    const today = within(todaySection);
    const proposed = within(container.querySelector("#with-acs")!);

    account.queries.forEach((query, index) => {
      const origin = index % 2 === 0 ? today : proposed;
      fireEvent.click(origin.getByRole("button", { name: `“${query.query}”` }));
      expect(today.getByRole("button", { name: `“${query.query}”` })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(proposed.getByRole("button", { name: `“${query.query}”` })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(today.getByRole("img")).toHaveAttribute("src", query.screenshot);
      const screenshots = proposed.getAllByRole("img");
      expect(screenshots[0]).toHaveAttribute("src", query.screenshot);
      expect(screenshots[1]).toHaveAttribute("src", query.proposed);
      expect(proposed.getByText(`${query.retailer} · Powered by Cimulate`)).toBeVisible();
      expect(proposed.getByText(query.count)).toBeVisible();
      expect(proposed.getByText(query.acsCount)).toBeVisible();
    });

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Bathroom mirror with lights" },
    });
    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(today.getByRole("img")).toHaveAttribute(
      "src",
      "/images/kohler-bathroom-mirror-with-lights.png",
    );
    expect(proposed.getByRole("img", { name: /SharkNinja Cimulate-powered/ })).toHaveAttribute(
      "src",
      "/images/sharkninja-vacuum-with-headlights.png",
    );
  });

  it("zooms the selected grid and returns focus when dismissed", () => {
    const { container } = render(<Comparison />);
    const proposed = within(container.querySelector("#with-acs")!);
    const zoom = proposed.getByRole("button", { name: /SharkNinja.*click to zoom/i });
    zoom.focus();
    fireEvent.click(zoom);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("img")).toHaveAttribute("src", account.queries[0]!.proposed);
    expect(within(dialog).getByRole("button")).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(zoom).toHaveFocus();
  });
});
