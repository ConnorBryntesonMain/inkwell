// client/src/components/__tests__/RegisterForm.test.jsx

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { vi, test, expect, beforeEach } from "vitest";
import { RegisterForm } from "../RegisterForm";
import { getToken, getUser } from "../../lib/auth";

beforeEach(() => {
  localStorage.clear();
  globalThis.fetch = vi.fn();
});

function renderAtRegister() {
  render(
    <MemoryRouter initialEntries={["/register"]}>
      <Routes>
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/" element={<h1>Feed</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText(/display name/i), "Alice");
  await userEvent.type(screen.getByLabelText(/email/i), "alice@example.com");
  await userEvent.type(screen.getByLabelText(/password/i), "correcthorse");
  await userEvent.click(screen.getByRole("button", { name: /create account/i }));
}

test("a successful registration signs the user in and goes to the feed", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ accessToken: "tok", user: { id: "u1", displayName: "Alice" } }),
  });

  renderAtRegister();
  await fillAndSubmit();

  expect(await screen.findByRole("heading", { name: "Feed" })).toBeInTheDocument();
  expect(getToken()).toBe("tok");
  expect(getUser()).toEqual({ id: "u1", displayName: "Alice" });
  const [url, options] = globalThis.fetch.mock.calls[0];
  expect(url).toBe("/api/auth/register");
  expect(JSON.parse(options.body)).toEqual({
    displayName: "Alice",
    email: "alice@example.com",
    password: "correcthorse",
  });
});

test("shows the server's error message on the form", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({ error: { message: "This email is already registered." } }),
  });

  renderAtRegister();
  await fillAndSubmit();

  expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.");
  expect(getToken()).toBeNull();
});

test("requires a password of at least 8 characters", () => {
  renderAtRegister();
  expect(screen.getByLabelText(/password/i)).toHaveAttribute("minlength", "8");
});
