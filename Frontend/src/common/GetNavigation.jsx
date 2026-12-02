import {
  BuildingIcon,
  ChartBarIcon,
  DashboardIcon,
  HomeIcon,
  LogInIcon,
  LogOutIcon,
  PackageIcon,
  ScaleIcon,
  UserPlusIcon,
} from "../components/Icons";

export const GetNavigation = (isAuthenticated, role) => {
  const isAdmin = role === "admin";
  if (!isAuthenticated) {
    return [
      { to: "/", title: "Home", icon: HomeIcon },
      { to: "/signin", title: "Sign in", icon: LogInIcon },
      { to: "/signup", title: "Sign up", icon: UserPlusIcon },
    ];
  }

  return [
    { to: "/dashboard", title: "Dashboard", icon: DashboardIcon },
    isAdmin
      ? { to: "/frameworks", title: "Frameworks", icon: ScaleIcon }
      : { to: "/organization", title: "Organizations", icon: BuildingIcon },
    { to: "/products", title: "Products", icon: PackageIcon },
    { to: "/reports", title: "Reports", icon: ChartBarIcon },
    { to: "/sign-out", title: "Sign out", icon: LogOutIcon, isFooter: true },
  ];
};
