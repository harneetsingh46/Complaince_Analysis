import { Link, NavLink } from "react-router-dom";
import { MoonIcon, ShieldCheckIcon, SunIcon } from "../components/Icons";

const Navbar = ({ darkMode, onToggleTheme }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-black">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-neutral-950 dark:text-white"
        >
          <ShieldCheckIcon className="h-5 w-5 text-neutral-900 dark:text-neutral-100" />
          <span className="text-sm font-semibold tracking-tight">Compliance Analysis</span>
        </Link>

        <nav className="flex items-center gap-2">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-xs p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
            >
              {darkMode ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
          )}
          <NavLink
            to="/signin"
            className={({ isActive }) =>
              `rounded-xs px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-neutral-100 text-neutral-950 dark:bg-neutral-900 dark:text-white"
                  : "text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              }`
            }
          >
            Sign in
          </NavLink>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-xs bg-neutral-950 px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
