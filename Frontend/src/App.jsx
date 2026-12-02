import { createBrowserRouter, Link as RouterLink, RouterProvider } from "react-router-dom";
import { Box, Button, Stack, Typography } from "@mui/material";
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

const NotFound = () => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "calc(100vh - 128px)",
      p: 3,
    }}
  >
    <Stack spacing={2} alignItems="center" textAlign="center">
      <Typography variant="h3" fontWeight={700} color="text.secondary">
        404
      </Typography>
      <Typography variant="h6">Page not found</Typography>
      <Typography variant="body2" color="text.secondary">
        The page you are looking for does not exist or has been moved.
      </Typography>
      <Button component={RouterLink} to="/" variant="contained">
        Back to home
      </Button>
    </Stack>
  </Box>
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
              element: <Hero/>
            },
            {
              path: "/signin",
              element: <Signin />
            },
            {
              path: "/signup",
              element: <Signup />
            },
          ]
        },

        {
          element: <ProtectedRoutes />,
          children: [
            {
              path: "/dashboard",
              element: <Dashboard />
            },
            {
              element: <RoleRoute role="user" />,
              children: [{ path: "/organization", element: <Organization /> }]
            },
            {
              element: <RoleRoute role="admin" />,
              children: [{ path: "/frameworks", element: <Frameworks /> }]
            },
            {
              path: "/products",
              element: <Products />
            },
            {
              path: "/reports",
              element: <Reports />
            },
            {
              path: "/sign-out",
              element: <Signout />
            }
          ]
        },
        {
          path: "*",
          element: <NotFound />
        }
      ]
    },
  ]);
  return (
    <>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </>
  );
};

export default App;
