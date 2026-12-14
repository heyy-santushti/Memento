/* UI tests for components, including the dashboard set (mini project). */
import React, { Profiler, useCallback, useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ItemCard from "../components/ItemCard";
import Modal from "../components/Modal";
import Stars from "../components/Stars";
import Calendar from "../components/Calendar";
import { BarChart, BookingsTable, StatCard } from "../components/dashboard";
import { SeatMap } from "../pages/Booking";
import { localDate } from "../utils/format";

const item = { id: "event-1", type: "event", name: "Sufi Night", category: "Music", date: "2030-01-05", venue: "Hall", price: 799, rating: 4.8, images: [], available: 3 };
const inRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("ItemCard", () => {
  test("shows details and toggles the favourite", async () => {
    const onToggle = jest.fn();
    inRouter(<ItemCard item={item} liked={false} onToggle={onToggle} />);
    expect(screen.getByRole("heading", { name: "Sufi Night" })).toBeInTheDocument();
    expect(screen.getByText("₹799")).toBeInTheDocument();
    expect(screen.getByText("3 places left")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /save sufi night/i }));
    expect(onToggle).toHaveBeenCalledWith("event-1");
  });

  test("sold out items cannot be booked", () => {
    inRouter(<ItemCard item={{ ...item, available: 0 }} liked onToggle={() => {}} />);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View" })).toHaveAttribute("href", "/item/event-1");
  });

  /* Re-render understanding: React.memo + stable props skip the card. */
  test("does not re-render when unrelated parent state changes", async () => {
    let commits = 0;
    const Card = React.memo(function Wrapped(props) {
      return (
        <Profiler id="card" onRender={() => (commits += 1)}>
          <ItemCard {...props} />
        </Profiler>
      );
    });
    function Parent() {
      const [n, setN] = useState(0);
      const toggle = useCallback(() => {}, []);
      return (
        <>
          <button onClick={() => setN(n + 1)}>clicked {n}</button>
          <Card item={item} liked={false} onToggle={toggle} />
        </>
      );
    }
    inRouter(<Parent />);
    const before = commits;
    await userEvent.click(screen.getByRole("button", { name: /clicked/ }));
    expect(screen.getByRole("button", { name: "clicked 1" })).toBeInTheDocument();
    expect(commits).toBe(before);
  });
});

test("Modal closes with Escape and the close button", async () => {
  const onClose = jest.fn();
  render(<Modal title="Trailer" onClose={onClose}>body</Modal>);
  expect(screen.getByRole("dialog", { name: "Trailer" })).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onClose).toHaveBeenCalledTimes(2);
});

test("Stars reports the chosen rating", async () => {
  const onChange = jest.fn();
  render(<Stars value={0} onChange={onChange} />);
  await userEvent.click(screen.getByRole("radio", { name: "4 stars" }));
  expect(onChange).toHaveBeenCalledWith(4);
});

test("SeatMap disables taken seats", async () => {
  const onToggle = jest.fn();
  render(<SeatMap taken={["A1"]} selected={["A2"]} onToggle={onToggle} />);
  expect(screen.getByRole("button", { name: "Seat A1 taken" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Seat A2" })).toHaveAttribute("aria-pressed", "true");
  await userEvent.click(screen.getByRole("button", { name: "Seat B3" }));
  expect(onToggle).toHaveBeenCalledWith("B3");
});

test("Calendar moves between months and selects marked days", async () => {
  const onSelect = jest.fn();
  const today = localDate();
  render(<Calendar marked={new Set([today])} selected="" onSelect={onSelect} />);
  await userEvent.click(screen.getByRole("button", { name: `Events on ${today}` }));
  expect(onSelect).toHaveBeenCalledWith(today);
  const month = screen.getByRole("heading").textContent;
  await userEvent.click(screen.getByRole("button", { name: "Next month" }));
  expect(screen.getByRole("heading").textContent).not.toBe(month);
});

describe("dashboard components", () => {
  test("StatCard", () => {
    render(<StatCard label="Revenue" value="₹500" hint="today" />);
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("₹500")).toBeInTheDocument();
  });

  test("BarChart scales bars to the largest value and handles no data", () => {
    const { container, rerender } = render(<BarChart title="By type" data={{ event: 4, movie: 2 }} />);
    expect([...container.querySelectorAll("i")].map((i) => i.style.width)).toEqual(["100%", "50%"]);
    rerender(<BarChart title="By type" data={{}} />);
    expect(screen.getByText("No data yet.")).toBeInTheDocument();
  });

  test("BookingsTable lists rows with their actions", async () => {
    const onCancel = jest.fn();
    const booking = { id: "MEM-1", title: "Sufi Night", date: "2030-01-05", quantity: 2, total: 1598, status: "confirmed", seats: [] };
    const { rerender } = render(<BookingsTable bookings={[booking]} actions={{ render: (b) => <button onClick={() => onCancel(b.id)}>Cancel</button> }} />);
    const row = screen.getByRole("row", { name: /MEM-1/ });
    expect(within(row).getByText("Confirmed")).toBeInTheDocument();
    await userEvent.click(within(row).getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledWith("MEM-1");
    rerender(<BookingsTable bookings={[]} />);
    expect(screen.getByText("No bookings here.")).toBeInTheDocument();
  });
});
