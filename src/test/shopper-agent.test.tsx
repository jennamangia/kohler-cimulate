import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShopperAgent } from "@/components/microsite/ShopperAgent";

const opening = /renovating my primary bathroom/;
const firstAnswer = /do you prefer gentle overhead rain/;
const showerPreference = /I want rainfall/;
const pairing = /pair it with the Ceric/;

describe("Illustrative Kohler Shopper Agent", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function mockViewport() {
    let report: IntersectionObserverCallback;
    const observer = {
      observe: vi.fn(),
      disconnect: vi.fn(),
    };
    vi.stubGlobal(
      "IntersectionObserver",
      vi.fn(function (callback: IntersectionObserverCallback) {
        report = callback;
        return observer;
      }),
    );

    return (ratio: number) =>
      act(() =>
        report(
          [{ isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry],
          observer as unknown as IntersectionObserver,
        ),
      );
  }

  function advance() {
    act(() => vi.advanceTimersToNextTimer());
  }

  it("starts after one second at half visibility and suspends playback when out of view", () => {
    const report = mockViewport();
    render(<ShopperAgent />);
    const history = within(screen.getByRole("log"));

    report(0.49);
    act(() => vi.advanceTimersByTime(2000));
    expect(history.queryByText(opening)).toBeNull();

    report(0.5);
    act(() => vi.advanceTimersByTime(900));
    expect(history.queryByText(opening)).toBeNull();
    report(0);
    act(() => vi.advanceTimersByTime(2000));
    expect(history.queryByText(opening)).toBeNull();

    report(0.5);
    act(() => vi.advanceTimersByTime(1000));
    expect(history.getByText(opening)).toBeVisible();
    act(() => vi.advanceTimersByTime(800));
    report(0);
    act(() => vi.advanceTimersByTime(10000));
    expect(history.queryByText(firstAnswer)).toBeNull();
    report(0.5);
    act(() => vi.advanceTimersByTime(999));
    expect(history.queryByText(firstAnswer)).toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(history.getByText(firstAnswer)).toBeVisible();
    expect(history.getAllByText(opening)).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Pause conversation" }));
    report(0);
    report(0.5);
    act(() => vi.advanceTimersByTime(30000));
    expect(history.queryByText(showerPreference)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Resume conversation" }));
    advance();
    expect(history.getByText(showerPreference)).toBeVisible();

    for (let n = 0; n < 6; n++) advance();
    report(0);
    report(0.5);
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("button", { name: "Replay conversation" })).toBeVisible();
    expect(history.getByText(pairing)).toBeVisible();
  });

  it("leaves playback manual for visitors who prefer reduced motion", () => {
    const report = mockViewport();
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...mediaQuery, matches: true });
    render(<ShopperAgent />);
    report(0.75);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByText(opening)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    advance();
    expect(screen.getByText(opening)).toBeVisible();
  });

  it("plays messages sequentially, pauses when closed and resumes the same transcript", () => {
    render(<ShopperAgent />);
    fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    advance();
    const history = screen.getByRole("log");
    expect(within(history).getByText(opening)).toBeVisible();
    expect(within(history).queryByText(firstAnswer)).toBeNull();
    advance();
    expect(within(history).getByText(firstAnswer)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Close Shopper Agent" }));
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.queryByRole("log")).toBeNull();
    expect(
      screen.getByRole("img", { name: /Kohler product page for the Statement/ }),
    ).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Explore your spa bathroom" }));
    expect(screen.getByRole("log")).toBe(history);
    expect(within(history).queryByText(showerPreference)).toBeNull();
    act(() => vi.advanceTimersByTime(5500));
    expect(within(history).getByText(showerPreference)).toBeVisible();
    expect(within(history).getByText(opening)).toBeVisible();
  });

  it("shows rainheads, compares them, recommends a fit and adds complementary products", () => {
    render(<ShopperAgent />);
    fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    const history = within(screen.getByRole("log"));

    for (let n = 0; n < 4; n++) advance();
    const rainheads = within(history.getByRole("list", { name: "Rainheads for your shower" }));
    expect(rainheads.getAllByRole("link")).toHaveLength(2);
    expect(rainheads.getAllByRole("img")).toHaveLength(2);
    expect(rainheads.getByText("$438.04")).toBeVisible();
    expect(rainheads.getByText("$878.85")).toBeVisible();
    expect(history.getByText(/without raising your home’s water pressure/)).toBeVisible();
    expect(history.getByRole("button", { name: "Previous product" })).toBeDisabled();
    expect(history.getByRole("button", { name: "Next product" })).toBeEnabled();
    expect(history.queryByRole("table")).toBeNull();

    advance();
    expect(history.getByText(/which would you choose for me/)).toBeVisible();
    advance();
    const comparison = within(history.getByRole("table", { name: "Compare the two rainheads" }));
    expect(comparison.getAllByRole("columnheader")).toHaveLength(2);
    expect(comparison.getByRole("cell", { name: "2.5 gpm" })).toBeVisible();
    expect(comparison.getByRole("cell", { name: "1.75 gpm at 80 psi" })).toBeVisible();
    advance();
    expect(history.getByText(/choose Statement for your spa shower/)).toBeVisible();
    advance();
    expect(history.getByText(/What soaking tub and lighted bathroom mirror/)).toBeVisible();
    advance();
    const complements = within(history.getByRole("list", { name: "Complete your spa bathroom" }));
    expect(complements.getByRole("link", { name: /Ceric/ })).toHaveAttribute(
      "href",
      expect.stringContaining("skuId=25984-0"),
    );
    expect(complements.getByRole("link", { name: /Verdera/ })).toHaveAttribute(
      "href",
      expect.stringContaining("skuId=99571-TLC-NA"),
    );
    expect(complements.getByText("$3,659.62")).toBeVisible();
    expect(complements.getByText("$964.01")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Replay conversation" }));
    expect(history.queryByRole("list")).toBeNull();
    expect(history.queryByRole("table")).toBeNull();
    expect(history.queryByText(pairing)).toBeNull();
    advance();
    expect(history.getByText(opening)).toBeVisible();
  });

  it("enlarges the product-page screenshot and closes on Escape", () => {
    render(<ShopperAgent />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge product page" }));
    expect(screen.getByRole("dialog", { name: "Enlarged Statement product page" })).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
