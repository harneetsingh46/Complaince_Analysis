import { useMemo } from "react";
import { AppProvider } from "@toolpad/core/AppProvider";
import { DashboardLayout } from "@toolpad/core/DashboardLayout";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Box, Chip, Stack, Typography } from "@mui/material";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import { GetNavigation } from "./GetNavigation";
import { useAuth } from "../context/AuthContext";

// Toolbar (top-right): username + role, only when signed in
const ToolbarUser = () => {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ ml: 1 }}>
      <Typography variant="body2" fontWeight={500} sx={{ display: { xs: "none", sm: "block" } }}>
        {user.username}
      </Typography>
      <Chip
        size="small"
        variant="outlined"
        color={user.role === "admin" ? "primary" : "default"}
        label={user.role}
        sx={{ textTransform: "capitalize" }}
      />
    </Stack>
  );
};

function Layout() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = useMemo(
    () => GetNavigation(isAuthenticated, user?.role),
    [isAuthenticated, user?.role],
  );

  const router = useMemo(
    () => ({
      pathname: location.pathname,
      searchParams: new URLSearchParams(location.search),
      navigate: (path) => navigate(path),
    }),
    [location.pathname, location.search, navigate],
  );

  const branding = useMemo(
    () => ({
      title: "Compliance Analysis",
      logo: <VerifiedUserIcon color="primary" />,
      homeUrl: isAuthenticated ? "/dashboard" : "/",
    }),
    [isAuthenticated],
  );

  return (
    <AppProvider navigation={navigation} router={router} branding={branding}>
      <DashboardLayout
        sidebarExpandedWidth={240}
        slots={{ toolbarAccount: ToolbarUser }}
      >
        {/* One place controls page width and alignment; pages just render their content */}
        <Box sx={{ width: "100%", maxWidth: 1280, mx: "auto" }}>
          <Outlet />
        </Box>
      </DashboardLayout>
    </AppProvider>
  );
}

export default Layout;