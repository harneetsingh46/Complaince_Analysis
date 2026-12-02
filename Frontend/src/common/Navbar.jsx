import { AppBar, Button, Stack, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

const Navbar = () => {
  return (
    <AppBar position="static" color="default" elevation={0} sx={{ borderBottom: 1, borderColor: "divider" }}>
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Typography
          component={RouterLink}
          to="/"
          variant="h6"
          fontWeight={700}
          color="primary"
          sx={{ textDecoration: "none" }}
        >
          Compliance Analysis
        </Typography>
        <Stack direction="row" spacing={1.5}>
          <Button component={RouterLink} to="/signin" variant="text">
            Sign in
          </Button>
          <Button component={RouterLink} to="/signup" variant="contained">
            Sign up
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
