// client/src/lib/auth.js
//
// The signed-in user lives in localStorage (so it survives a reload).
// useUser() subscribes to it, so anything that renders the user (NavBar,
// the /write guard) updates the moment saveUser/clearUser run.

import { useSyncExternalStore } from "react";

const TOKEN_KEY = "inkwell_access_token";
const USER_KEY = "inkwell_user";
const CHANGE_EVENT = "inkwell-auth-change";

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function saveUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function signOut() {
  clearToken();
  clearUser();
}

function subscribe(callback) {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback); // other tabs
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// The snapshot is the raw string: a freshly parsed object on every call
// would look like a change each time and re-render forever.
export function useUser() {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(USER_KEY));
  return raw ? JSON.parse(raw) : null;
}
