// client/src/components/__tests__/PostEditor.test.jsx
//
// A component integration test: renders PostEditor for real, simulates
// real user interaction, and mocks only the network boundary (fetch) —
// everything else (React state, event handlers, rendering) is real.

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { vi, test, expect, beforeEach } from "vitest";
import { PostEditor } from "../PostEditor";
import { getToken, getUser, saveToken, saveUser } from "../../lib/auth";

beforeEach(() => {
  localStorage.clear();
  globalThis.fetch = vi.fn();
});

test("shows an error message anchored to the form when publish fails", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: false,
    json: async () => ({ error: { message: "Title is required." } }),
  });

  render(<PostEditor />, { wrapper: MemoryRouter });

  await userEvent.type(screen.getByLabelText(/body/i), "Some content");
  await userEvent.click(screen.getByRole("button", { name: /publish/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Title is required.");
});

test("never sends authorId: the server derives the author from the token", async () => {
  globalThis.fetch.mockResolvedValue({ ok: true, status: 201, json: async () => ({}) });
  saveUser({ id: "u1", displayName: "Alice" });

  render(<PostEditor />, { wrapper: MemoryRouter });
  await userEvent.type(screen.getByLabelText(/title/i), "T");
  await userEvent.type(screen.getByLabelText(/body/i), "B");
  await userEvent.click(screen.getByRole("button", { name: /publish/i }));

  expect(JSON.parse(globalThis.fetch.mock.calls[0][1].body)).toEqual({ title: "T", body: "B" });
});

test("a 401 (expired token) signs the user out and goes to /login", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ error: { message: "Invalid or expired token." } }),
  });
  saveToken("expired");
  saveUser({ id: "u1", displayName: "Alice" });

  render(
    <MemoryRouter initialEntries={["/write"]}>
      <Routes>
        <Route path="/write" element={<PostEditor />} />
        <Route path="/login" element={<h1>Log In</h1>} />
      </Routes>
    </MemoryRouter>
  );
  await userEvent.type(screen.getByLabelText(/title/i), "T");
  await userEvent.type(screen.getByLabelText(/body/i), "B");
  await userEvent.click(screen.getByRole("button", { name: /publish/i }));

  expect(await screen.findByRole("heading", { name: "Log In" })).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getUser()).toBeNull();
});
