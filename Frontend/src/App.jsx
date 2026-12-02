import { createBrowserRouter, Link, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./common/Layout";
import Hero from "./pages/Hero";
import Signup from "./pages/auth/Signup";
import Dashboard from "./pages/Dashboard";
import Organization from "./pages/Organization";
import Products from "./pages/Products";
import Reports from "./pages/Reports";
import Signin from "./pages/auth/Signin";
import ProtectedRoutes from "./utils/ProtectedRoutes";
import Signout from "./pages/auth/Signout";
import PublicRoutes from "./utils/PublicRoutes";
import RoleRoute from "./utils/RoleRoute";
import Frameworks from "./pages/Frameworks";
import { btnPrimary } from "./components/ui";

const NotFound = () => (
  <div className="flex min-h-[65vh] items-center justify-center px-4 py-16">
    <div className="max-w-md text-center">
      <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase dark:text-neutral-500">
        404 Error
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 dark:text-white">
        Page not found
      </h2>
      <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-6">
        <Link to="/" className={btnPrimary}>
          Back to home
        </Link>
      </div>
    </div>
  </div>
);

const App = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          element: <PublicRoutes />,
          children: [
            {
              path: "/",
              element: <Hero />,
            },
            {
              path: "/signin",
              element: <Signin />,
            },
            {
              path: "/signup",
              element: <Signup />,
            },
          ],
        },
        {
          element: <ProtectedRoutes />,
          children: [
            {
              path: "/dashboard",
              element: <Dashboard />,
            },
            {
              element: <RoleRoute role="user" />,
              children: [{ path: "/organization", element: <Organization /> }],
            },
            {
              element: <RoleRoute role="admin" />,
              children: [{ path: "/frameworks", element: <Frameworks /> }],
            },
            {
              path: "/products",
              element: <Products />,
            },
            {
              path: "/reports",
              element: <Reports />,
            },
            {
              path: "/sign-out",
              element: <Signout />,
            },
          ],
        },
        {
          path: "*",
          element: <NotFound />,
        },
      ],
    },
  ]);

  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
};

export default App;
