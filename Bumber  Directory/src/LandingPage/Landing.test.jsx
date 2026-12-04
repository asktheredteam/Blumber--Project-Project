import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import LandingActions from "./LandingActions";

const KEY = "userSearchHistory";
const PLACEHOLDER = "Where do you want to live, relax or go?";

const historyTexts = (container) =>
  [...container.querySelectorAll(".history-item p")].map((p) => p.textContent);

const seed = (items) => localStorage.setItem(KEY, JSON.stringify(items));

const makeItems = (n) =>
  Array.from({ length: n }, (_, i) => ({
    id: 1000 + i,
    activity: `Old ${i}`,
    date: "1/1/2026",
  }));

beforeEach(() => {
  localStorage.clear();
  // Unique, increasing ids so React keys never collide within one test
  let now = 1_700_000_000_000;
  jest.spyOn(Date, "now").mockImplementation(() => now++);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("action cards", () => {
  test("renders all four actions with their labels", () => {
    render(<LandingActions />);
    ["Rent", "Ride", "Local Services around you", "Business"].forEach((name) =>
      expect(screen.getByRole("button", { name })).toBeInTheDocument(),
    );
  });

  test("clicking an action calls onAction with its id", async () => {
    const onAction = jest.fn();
    render(<LandingActions onAction={onAction} />);

    await userEvent.click(
      screen.getByRole("button", { name: "Local Services around you" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Business" }));

    expect(onAction).toHaveBeenNthCalledWith(1, "Local Services");
    expect(onAction).toHaveBeenNthCalledWith(2, "Advertise");
  });

  test("clicking an action logs it to history using the label", async () => {
    const { container } = render(<LandingActions />);
    await userEvent.click(screen.getByRole("button", { name: "Rent" }));
    expect(historyTexts(container)).toEqual(["Opened: Rent"]);
  });

  test("does not throw when onAction is not provided", async () => {
    render(<LandingActions />);
    await expect(
      userEvent.click(screen.getByRole("button", { name: "Ride" })),
    ).resolves.not.toThrow();
  });
});

describe("search", () => {
  test("submits a trimmed value, clears the input and logs history", async () => {
    const onSearch = jest.fn();
    const { container } = render(<LandingActions onSearch={onSearch} />);
    const input = screen.getByPlaceholderText(PLACEHOLDER);

    await userEvent.type(input, "  Osu apartments  {enter}");

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("Osu apartments");
    expect(input).toHaveValue("");
    expect(historyTexts(container)).toEqual(["Search: Osu apartments"]);
  });

  test("submits via the search button", async () => {
    const onSearch = jest.fn();
    render(<LandingActions onSearch={onSearch} />);

    await userEvent.type(screen.getByPlaceholderText(PLACEHOLDER), "Airport");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(onSearch).toHaveBeenCalledWith("Airport");
  });

  test.each([
    ["empty", ""],
    ["whitespace-only", "   "],
  ])("ignores %s input", async (_label, text) => {
    const onSearch = jest.fn();
    const { container } = render(<LandingActions onSearch={onSearch} />);

    const input = screen.getByPlaceholderText(PLACEHOLDER);
    if (text) await userEvent.type(input, text);
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(onSearch).not.toHaveBeenCalled();
    expect(historyTexts(container)).toEqual([]);
  });

  test("still logs history when onSearch is not provided", async () => {
    const { container } = render(<LandingActions />);
    await userEvent.type(
      screen.getByPlaceholderText(PLACEHOLDER),
      "Cafe{enter}",
    );
    expect(historyTexts(container)).toEqual(["Search: Cafe"]);
  });

  test("shows the fallback icon, or the supplied asset", () => {
    const { container, rerender } = render(<LandingActions />);
    expect(screen.getByRole("button", { name: "Search" })).toHaveTextContent(
      "⌕",
    );

    rerender(<LandingActions assets={{ search: "search.png" }} />);
    expect(container.querySelector(".home-search img")).toHaveAttribute(
      "src",
      "search.png",
    );
  });
});

describe("search history", () => {
  test("shows the empty state when there is no history", () => {
    render(<LandingActions />);
    expect(screen.getByText(/No activity yet/i)).toBeInTheDocument();
  });

  test("loads saved history from localStorage", () => {
    seed([{ id: 1, activity: "Search: Tema", date: "1/1/2026" }]);
    render(<LandingActions />);

    expect(screen.getByText("Search: Tema")).toBeInTheDocument();
    expect(screen.queryByText(/No activity yet/i)).not.toBeInTheDocument();
  });

  test("keeps saved history under React.StrictMode", () => {
    seed([{ id: 1, activity: "Search: Tema", date: "1/1/2026" }]);
    render(
      <React.StrictMode>
        <LandingActions />
      </React.StrictMode>,
    );
    expect(screen.getByText("Search: Tema")).toBeInTheDocument();
  });

  test.each([
    ["corrupt JSON", "{not json"],
    ["a non-array value", JSON.stringify({ a: 1 })],
    ["null", "null"],
  ])("falls back to empty state for %s", (_label, raw) => {
    localStorage.setItem(KEY, raw);
    render(<LandingActions />);
    expect(screen.getByText(/No activity yet/i)).toBeInTheDocument();
  });

  test("lists newest activity first", async () => {
    const { container } = render(<LandingActions />);
    await userEvent.click(screen.getByRole("button", { name: "Rent" }));
    await userEvent.click(screen.getByRole("button", { name: "Ride" }));

    expect(historyTexts(container)).toEqual(["Opened: Ride", "Opened: Rent"]);
  });

  test("persists new activity to localStorage", async () => {
    render(<LandingActions />);
    await userEvent.click(screen.getByRole("button", { name: "Rent" }));

    const stored = JSON.parse(localStorage.getItem(KEY));
    expect(stored).toHaveLength(1);
    expect(stored[0].activity).toBe("Opened: Rent");
  });

  test("caps history at 30 entries, dropping the oldest", async () => {
    seed(makeItems(30));
    const { container } = render(<LandingActions />);

    await userEvent.click(screen.getByRole("button", { name: "Rent" }));

    const texts = historyTexts(container);
    expect(texts).toHaveLength(30);
    expect(texts[0]).toBe("Opened: Rent");
    expect(texts).toContain("Old 28");
    expect(texts).not.toContain("Old 29");
  });

  test("keeps working if localStorage throws", async () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });

    const { container } = render(<LandingActions />);
    await userEvent.click(screen.getByRole("button", { name: "Rent" }));

    expect(historyTexts(container)).toEqual(["Opened: Rent"]);
  });
});

describe("bottom navigation", () => {
  const navButton = (label) => screen.getByText(label).closest("button");

  test("renders all items with Home active by default", () => {
    render(<LandingActions />);
    ["Home", "Menu", "Message", "Account"].forEach((l) =>
      expect(navButton(l)).toBeInTheDocument(),
    );
    expect(navButton("Home")).toHaveClass("active");
    expect(navButton("Menu")).not.toHaveClass("active");
  });

  test("clicking an item activates it and calls onNavigate", async () => {
    const onNavigate = jest.fn();
    render(<LandingActions onNavigate={onNavigate} />);

    await userEvent.click(navButton("Account"));

    expect(onNavigate).toHaveBeenCalledWith("account");
    expect(navButton("Account")).toHaveClass("active");
    expect(navButton("Home")).not.toHaveClass("active");
  });

  test("does not throw when onNavigate is not provided", async () => {
    render(<LandingActions />);
    await userEvent.click(navButton("Menu"));
    expect(navButton("Menu")).toHaveClass("active");
  });

  test("uses the first letter as a fallback icon", () => {
    render(<LandingActions />);
    expect(
      navButton("Message").querySelector(".nav-icon-placeholder"),
    ).toHaveTextContent("M");
  });

  test("uses a supplied asset instead of the fallback", () => {
    render(<LandingActions assets={{ menu: "menu.png" }} />);
    const btn = navButton("Menu");
    expect(btn.querySelector("img")).toHaveAttribute("src", "menu.png");
    expect(btn.querySelector(".nav-icon-placeholder")).toBeNull();
  });

  test("navigation clicks are not logged as history", async () => {
    render(<LandingActions />);
    await userEvent.click(navButton("Menu"));
    expect(screen.getByText(/No activity yet/i)).toBeInTheDocument();
  });
});
