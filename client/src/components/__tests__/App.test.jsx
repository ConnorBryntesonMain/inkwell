// client/src/components/__tests__/App.test.jsx
//
// The /write route guard lives in App's route table, so App is rendered
// for real (it owns its BrowserRouter); the URL is set via history.

import { render, screen } from "@testing-library/react";
import { test, expect, beforeEach } from "vitest";
import App from "../../App";
import { saveToken, saveUser } from "../../lib/auth";

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/write");
});

test("/write sends a signed-out visitor to /login", async () => {
  render(<App />);

  expect(await screen.findByRole("heading", { name: "Log In" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("/write shows the editor when signed in", () => {
  saveToken("tok");
  saveUser({ id: "u1", displayName: "Alice" });
  render(<App />);

  expect(screen.getByRole("heading", { name: "Write a new post" })).toBeInTheDocument();
});
