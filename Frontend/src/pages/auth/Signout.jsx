import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { useAuth } from "../../context/AuthContext.jsx";
import apiClient from "../../ApiClient/interceptor.js";

const SignOut = () => {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await apiClient.post("/auth/sign-out");
      } catch (err) {
        console.error(err.message);
      } finally {
        if (active) {
          setUser(null);
          navigate("/", { replace: true });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate, setUser]);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "calc(100vh - 128px)",
        p: 3,
      }}
    >
      <Stack spacing={2} alignItems="center">
        <CircularProgress size={32} />
        <Typography variant="body2" color="text.secondary">
          Signing out...
        </Typography>
      </Stack>
    </Box>
  );
};

export default SignOut;
