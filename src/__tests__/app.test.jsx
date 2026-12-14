/* INTEGRATION tests: the whole app with a fake server. */
import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { clearCache } from "../api/client";
import { localDate } from "../utils/format";

const base = { city: "Chandigarh", location: "Sector 17", rating: 4.5, popularity: 1, images: [], date: null, available: null };
const items = [
  { ...base, id: "food-1", type: "food", name: "Dosa Junction", category: "South Indian", price: 180, deliveryMinutes: 25, hours: "all day", description: "", menu: [{ name: "Masala Dosa", price: 150 }] },
  { ...base, id: "food-2", type: "food", name: "Slice Lab", category: "Italian", price: 550, deliveryMinutes: 35, menu: [] },
];

beforeEach(() => {
  clearCache();
  global.fetch = jest.fn(async (url) => {
    const path = String(url).replace("/api", "").split("?")[0];
    const body = {
      "/items": { items, live: { enabled: false, ok: true, count: 0 } },
      "/content": { banners: [{ title: "Hello", text: "" }], featured: [] },
      "/items/food-1": { item: items[0], reviews: [] },
      "/recommendations": { items: [] },
    }[path];
    return { ok: Boolean(body), status: body ? 200 : 404, json: async () => body || { error: "no" } };
  });
});

const open = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

test("search narrows the food page", async () => {
  open("/food");
  expect(await screen.findByRole("heading", { name: "Slice Lab" })).toBeInTheDocument();
  await userEvent.type(screen.getByRole("searchbox"), "dosa");
  expect(screen.queryByRole("heading", { name: "Slice Lab" })).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Dosa Junction" })).toBeInTheDocument();
});

test("favourite is saved, counted and listed", async () => {
  open("/food");
  await userEvent.click(await screen.findByRole("button", { name: "Save Dosa Junction to wishlist" }));
  expect(screen.getByText("Added to wishlist")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("memento_favorites"))).toEqual(["food-1"]);
  await userEvent.click(screen.getByRole("link", { name: "Wishlist (1)" }));
  expect(await screen.findByRole("heading", { name: "Your wishlist" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Dosa Junction" })).toBeInTheDocument();
});

test("add a dish, change quantity in the cart, then log in is required", async () => {
  open("/item/food-1");
  await userEvent.click(await screen.findByRole("button", { name: "Add to cart" }));
  await userEvent.click(screen.getByRole("link", { name: "Cart (1)" }));
  await userEvent.click(await screen.findByRole("button", { name: "One more Masala Dosa" }));
  expect(within(screen.getByRole("main")).getAllByText("₹300").length).toBeGreaterThan(0);
  await userEvent.click(screen.getByRole("link", { name: "Checkout" }));
  expect(await screen.findByRole("link", { name: "Log in or sign up" })).toBeInTheDocument();
});

test("theme toggle is remembered", async () => {
  open("/about");
  await userEvent.click(await screen.findByRole("button", { name: "Toggle dark mode" }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem("memento_theme")).toBe('"dark"');
});

test.each([
  ["memento_cart", "[]"],
  ["memento_cart", "null"],
  ["memento_favorites", "null"],
  ["memento_favorites", '{"a":1}'],
  ["memento_favorites", "not json"],
])("opens even when saved %s is %s", async (key, value) => {
  localStorage.setItem(key, value);
  open("/food");
  expect(await screen.findByRole("heading", { name: "Slice Lab" })).toBeInTheDocument();
});

test("protected route asks the visitor to log in", async () => {
  open("/dashboard");
  expect(await screen.findByRole("heading", { name: "Please log in" })).toBeInTheDocument();
});

test("clicking a calendar date filters events, and the filter can be cleared", async () => {
  const date = localDate();
  const show = { ...base, id: "event-9", type: "event", name: "Tonight Show", category: "Music", price: 500, date };
  const later = { ...show, id: "event-10", name: "Later Show", date: "2099-01-01" };
  items.push(show, later);
  open("/");
  await userEvent.click(await screen.findByRole("button", { name: `Events on ${date}` }));
  expect(await screen.findByRole("button", { name: "Clear date filter" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Tonight Show" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Later Show" })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Clear date filter" }));
  expect(screen.getByRole("heading", { name: "Later Show" })).toBeInTheDocument();
  items.splice(-2);
});
