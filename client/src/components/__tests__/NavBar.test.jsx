// client/src/components/__tests__/NavBar.test.jsx

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { test, expect, beforeEach } from "vitest";
import { NavBar } from "../NavBar";
import { getToken, getUser, saveToken, saveUser } from "../../lib/auth";

beforeEach(() => {
  localStorage.clear();
});

test("signed out: shows Log in and Register, not Write", () => {
  render(<NavBar />, { wrapper: MemoryRouter });

  expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  expect(screen.getByRole("link", { name: "Register" })).toHaveAttribute("href", "/register");
  expect(screen.queryByRole("link", { name: "Write" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Log out" })).not.toBeInTheDocument();
});

test("signed in: shows Write, the user's name and Log out; Log out clears the session", async () => {
  saveToken("tok");
  saveUser({ id: "u1", displayName: "Alice" });
  render(<NavBar />, { wrapper: MemoryRouter });

  expect(screen.getByRole("link", { name: "Write" })).toBeInTheDocument();
  expect(screen.getByText("Signed in as Alice")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole("button", { name: "Log out" }));

  expect(getToken()).toBeNull();
  expect(getUser()).toBeNull();
  expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
  expect(screen.queryByText(/signed in as/i)).not.toBeInTheDocument();
});

test("updates immediately when the user signs in elsewhere in the app", async () => {
  render(<NavBar />, { wrapper: MemoryRouter });
  expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();

  saveUser({ id: "u1", displayName: "Alice" });

  expect(await screen.findByText("Signed in as Alice")).toBeInTheDocument();
});
