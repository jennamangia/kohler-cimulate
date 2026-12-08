import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ShopperAgent } from "@/components/microsite/ShopperAgent";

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
    expect(history.queryByText("How does the Vox sink install?")).toBeNull();

    report(0.5);
    act(() => vi.advanceTimersByTime(900));
    expect(history.queryByText("How does the Vox sink install?")).toBeNull();
    report(0);
    act(() => vi.advanceTimersByTime(2000));
    expect(history.queryByText("How does the Vox sink install?")).toBeNull();

    report(0.5);
    act(() => vi.advanceTimersByTime(1000));
    expect(history.getByText("How does the Vox sink install?")).toBeVisible();
    act(() => vi.advanceTimersByTime(800));
    report(0);
    act(() => vi.advanceTimersByTime(10000));
    expect(history.queryByText(/sits on top of the counter/)).toBeNull();
    report(0.5);
    act(() => vi.advanceTimersByTime(999));
    expect(history.queryByText(/sits on top of the counter/)).toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(history.getByText(/sits on top of the counter/)).toBeVisible();
    expect(history.getAllByText("How does the Vox sink install?")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Pause conversation" }));
    report(0);
    report(0.5);
    act(() => vi.advanceTimersByTime(30000));
    expect(history.queryByText(/small vanity/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Resume conversation" }));
    advance();
    expect(history.getByText(/small vanity/)).toBeVisible();

    for (let n = 0; n < 6; n++) advance();
    report(0);
    report(0.5);
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByRole("button", { name: "Replay conversation" })).toBeVisible();
    expect(history.getByText(/Start with the sink dimensions/)).toBeVisible();
  });

  it("leaves playback manual for visitors who prefer reduced motion", () => {
    const report = mockViewport();
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...mediaQuery, matches: true });
    render(<ShopperAgent />);
    report(0.75);
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.queryByText("How does the Vox sink install?")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    advance();
    expect(screen.getByText("How does the Vox sink install?")).toBeVisible();
  });

  it("plays messages sequentially, pauses when closed and resumes the same transcript", () => {
    render(<ShopperAgent />);
    fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    advance();
    const history = screen.getByRole("log");
    expect(within(history).getByText("How does the Vox sink install?")).toBeVisible();
    expect(within(history).queryByText(/sits on top of the counter/)).toBeNull();
    advance();
    expect(within(history).getByText(/sits on top of the counter/)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Close Shopper Agent" }));
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.queryByRole("log")).toBeNull();
    expect(screen.getByRole("img", { name: /WasteLAB Vox product page/ })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Ask about Vox" }));
    expect(screen.getByRole("log")).toBe(history);
    expect(within(history).queryByText(/small vanity/)).toBeNull();
    act(() => vi.advanceTimersByTime(5500));
    expect(within(history).getByText(/small vanity/)).toBeVisible();
    expect(within(history).getByText("How does the Vox sink install?")).toBeVisible();
  });

  it("shows faucet product cards in the transcript and starts over on Replay", () => {
    render(<ShopperAgent />);
    fireEvent.click(screen.getByRole("button", { name: "Play conversation" }));
    const history = within(screen.getByRole("log"));
    for (let n = 0; n < 5; n++) advance();
    expect(history.getByText("Can I see some faucet options?")).toBeVisible();
    expect(history.queryByRole("list")).toBeNull();
    advance();

    const faucets = history.getByRole("list", { name: "Bathroom sink faucets" });
    const links = within(faucets).getAllByRole("link");
    expect(links).toHaveLength(3);
    for (const link of links) {
      expect(link).toHaveAttribute(
        "href",
        expect.stringContaining("www.kohler.com/en/products/bathroom-faucets/"),
      );
      expect(link.querySelector("img")).toHaveAttribute(
        "src",
        expect.stringContaining("/shopper-agent/"),
      );
    }
    expect(history.getByRole("button", { name: "Previous faucet" })).toBeDisabled();
    expect(history.getByRole("button", { name: "Next faucet" })).toBeEnabled();

    for (let n = 0; n < 3; n++) advance();
    expect(history.getByText(/Start with the sink dimensions/)).toBeVisible();
    expect(history.getByText("How does the Vox sink install?")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Replay conversation" }));
    expect(history.queryByRole("list")).toBeNull();
    expect(history.queryByText(/Start with the sink dimensions/)).toBeNull();
    advance();
    expect(history.getByText("How does the Vox sink install?")).toBeVisible();
  });

  it("enlarges the product-page screenshot and closes on Escape", () => {
    render(<ShopperAgent />);
    fireEvent.click(screen.getByRole("button", { name: "Enlarge product page" }));
    expect(screen.getByRole("dialog", { name: "Enlarged Vox product page" })).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
