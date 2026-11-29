// client/src/components/NavBar.jsx
//
// Base (unprefixed) classes target mobile first (Section 4.5).
// md: and lg: prefixes layer on enhancements for larger viewports —
// never the reverse.
import { NavLink, useNavigate } from "react-router-dom";
import { signOut, useUser } from "../lib/auth";

const linkClass = ({ isActive }) =>
  `text-sm ${isActive ? "font-semibold text-indigo-600" : "text-gray-600"}`;

export function NavBar() {
  const user = useUser();
  const navigate = useNavigate();

  return (
    <nav className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
      <span className="font-bold text-lg flex items-center gap-2">
        <img src="/favicon.svg" alt="icon" className="h-6 w-6" />
        Inkwell
      </span>
      <div className="flex flex-wrap items-center justify-end gap-4">
        <NavLink to="/" className={linkClass}>Feed</NavLink>
        {user ? (
          <>
            <NavLink to="/write" className={linkClass}>Write</NavLink>
            <span className="text-sm text-gray-600">Signed in as {user.displayName}</span>
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate("/");
              }}
              className="text-sm text-gray-600 underline"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <NavLink to="/register" className={linkClass}>Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
