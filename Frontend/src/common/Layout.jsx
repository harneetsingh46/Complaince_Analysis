import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { GetNavigation } from "./GetNavigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { useAuth } from "../context/AuthContext";
import {
  MenuIcon,
  MoonIcon,
  ShieldCheckIcon,
  SunIcon,
  XIcon,
} from "../components/Icons";
import { Badge } from "../components/ui";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/organization": "Organizations",
  "/frameworks": "Compliance Frameworks",
  "/products": "Products",
  "/reports": "Compliance Reports",
  "/sign-out": "Sign Out",
};

const getInitialDark = () => {
  if (typeof window === "undefined") return false;
  const saved = window.localStorage.getItem("theme");
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
};

function Layout() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(getInitialDark);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", darkMode);
    window.localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => setDarkMode((prev) => !prev);

  const navItems = useMemo(
    () => GetNavigation(isAuthenticated, user?.role),
    [isAuthenticated, user?.role],
  );

  const primaryItems = navItems.filter((item) => !item.isFooter);
  const footerItems = navItems.filter((item) => item.isFooter);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-950 dark:bg-black dark:text-neutral-100">
        <Navbar darkMode={darkMode} onToggleTheme={toggleTheme} />
        <main className="flex-1">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const pageTitle = PAGE_TITLES[location.pathname] || "Workspace";
  const initials = (user?.username || "U").slice(0, 2).toUpperCase();

  const renderNavLinks = (onClick) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div>
        <p className="mb-2 px-3 text-[11px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-600">
          Workspace
        </p>
        <nav className="space-y-0.5">
          {primaryItems.map(({ to, title, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClick}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xs px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-black"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{title}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
        {footerItems.map(({ to, title, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClick}
            className="flex items-center gap-2.5 rounded-xs px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100"
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{title}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-neutral-50 text-neutral-950 dark:bg-black dark:text-neutral-100">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-neutral-200 bg-white lg:flex lg:flex-col dark:border-neutral-800 dark:bg-neutral-950">
        <div className="flex h-14 items-center border-b border-neutral-200 px-4 dark:border-neutral-800">
          <Link to="/dashboard" className="flex items-center gap-2 text-neutral-950 dark:text-white">
            <ShieldCheckIcon className="h-4 w-4" />
            <span className="text-sm font-semibold tracking-tight">Compliance Analysis</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/75" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-60 flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
            <div className="flex h-14 items-center justify-between border-b border-neutral-200 px-4 dark:border-neutral-800">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-neutral-950 dark:text-white"
              >
                <ShieldCheckIcon className="h-4 w-4" />
                <span className="text-sm font-semibold">Compliance Analysis</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-xs p-1.5 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6 dark:border-neutral-800 dark:bg-black">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xs p-1.5 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 lg:hidden dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
            >
              <MenuIcon className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-semibold text-neutral-950 dark:text-neutral-100">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-xs p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
            >
              {darkMode ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>

            <div className="flex items-center gap-2 rounded-xs border border-neutral-200 bg-neutral-50 py-1 pr-2.5 pl-1.5 dark:border-neutral-800 dark:bg-neutral-950">
              <span className="flex h-6 w-6 items-center justify-center rounded-xs bg-neutral-900 text-[11px] font-semibold text-white dark:bg-neutral-100 dark:text-black">
                {initials}
              </span>
              <span className="hidden text-xs font-medium text-neutral-800 sm:inline dark:text-neutral-200">
                {user?.username}
              </span>
              <Badge tone="outline" className="capitalize">
                {user?.role}
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
