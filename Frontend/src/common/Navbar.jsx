import { Link, NavLink } from "react-router-dom";
import { MoonIcon, ShieldCheckIcon, SunIcon } from "../components/Icons";

const Navbar = ({ darkMode, onToggleTheme }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 transition hover:opacity-90 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <ShieldCheckIcon className="h-5 w-5" />
          </span>
          <span className="text-base font-bold tracking-tight">Compliance Analysis</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              {darkMode ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
          )}
          <NavLink
            to="/signin"
            className={({ isActive }) =>
              `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-slate-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              }`
            }
          >
            Sign in
          </NavLink>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            Get started
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
