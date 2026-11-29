// client/src/components/RegisterForm.jsx
//
// Same structure as LoginForm: explicit STATES, server errors shown in
// an alert anchored to the form, and a successful response signs the
// user in and takes them to the feed.

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveToken, saveUser } from "../lib/auth";

const STATES = { IDLE: "idle", EDITING: "editing", SUBMITTING: "submitting" };
const MIN_PASSWORD_LENGTH = 8; // matches AuthService on the server

export function RegisterForm() {
  const [status, setStatus] = useState(STATES.IDLE);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const navigate = useNavigate();

  async function handleRegister() {
    setStatus(STATES.SUBMITTING);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password }),
      });

      if (!response.ok) {
        const { error } = await response.json();
        setErrorMessage(error.message);
        setStatus(STATES.EDITING);
        return;
      }

      const { accessToken, user } = await response.json();
      saveToken(accessToken);
      saveUser(user);
      navigate("/");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
      setStatus(STATES.EDITING);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Register</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          handleRegister();
        }}
      >
        <div>
          <label
            htmlFor="register-display-name"
            className="block text-sm font-medium text-gray-700"
          >
            Display name
          </label>
          <input
            id="register-display-name"
            required
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              setStatus(STATES.EDITING);
            }}
            className="mt-1 block w-full rounded border-gray-300 shadow-sm"
            aria-describedby={errorMessage ? "register-error" : undefined}
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-medium text-gray-700"
          >
            Email
          </label>
          <input
            id="register-email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setStatus(STATES.EDITING);
            }}
            className="mt-1 block w-full rounded border-gray-300 shadow-sm"
          />
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-sm font-medium text-gray-700"
          >
            Password
          </label>
          <input
            id="register-password"
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setStatus(STATES.EDITING);
            }}
            className="mt-1 block w-full rounded border-gray-300 shadow-sm"
            aria-describedby="register-password-hint"
          />
          <p id="register-password-hint" className="mt-1 text-sm text-gray-600">
            At least {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>

        {errorMessage && (
          <p id="register-error" role="alert" className="text-sm text-red-600">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={status === STATES.SUBMITTING}
          className="w-full md:w-auto min-h-[44px] rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {status === STATES.SUBMITTING ? "Creating account…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
