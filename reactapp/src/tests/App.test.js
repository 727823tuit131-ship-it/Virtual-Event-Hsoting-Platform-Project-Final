import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "../App";

jest.mock("../api", () => ({
  __esModule: true,
  default: {},
  getStoredUser: jest.fn(() => null),
  clearUser: jest.fn(),
  getEvents: jest.fn(() => Promise.resolve({ data: [] })),
  joinEvent: jest.fn(() => Promise.resolve({})),
  loginUser: jest.fn(() => Promise.resolve({ data: {} })),
  saveUser: jest.fn(),
  registerUser: jest.fn(() => Promise.resolve({})),
  createEvent: jest.fn(() => Promise.resolve({})),
  getMyCreatedEvents: jest.fn(() => Promise.resolve({ data: [] })),
  getMyJoinedEvents: jest.fn(() => Promise.resolve({ data: [] })),
  deleteEvent: jest.fn(() => Promise.resolve({})),
  getAnalytics: jest.fn(() => Promise.resolve({ data: { totalEvents: 0, totalAttendees: 0, topEvent: "No events yet" } }))
}));

describe("VirtualEventHostingPlatformTests", () => {
  test("renders home hero content", () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Virtual Event Hosting Platform/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get Started/i })).toBeInTheDocument();
  });

  test("shows events page search input", async () => {
    render(
      <MemoryRouter initialEntries={["/events"]}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Search by title/i)).toBeInTheDocument();
    });
  });
});
