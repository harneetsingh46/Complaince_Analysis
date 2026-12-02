import { useState } from "react";
import { useLocation, useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Button, Card, CardContent, IconButton, InputAdornment, Link, Stack, TextField, Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useAuth } from "../../context/AuthContext";

const Signin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signin } = useAuth();

  const [signinData, setSigninData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const justRegistered = Boolean(location.state?.registered);

  const handleChange = (e) => {
    setSigninData({ ...signinData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signin(signinData);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Failed to sign in. Check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "calc(100vh - 128px)",
        p: 2,
      }}
    >
      <Card variant="outlined" sx={{ width: "100%", maxWidth: 420 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                Sign in
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Welcome back. Enter your details to continue.
              </Typography>
            </Box>

            {justRegistered && !error && (
              <Alert severity="success">Account created! Please sign in to continue.</Alert>
            )}
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Email"
              type="email"
              name="email"
              value={signinData.email}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="email"
              autoFocus
            />
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={signinData.password}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="current-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth>
              {loading ? "Signing in..." : "Sign in"}
            </Button>

            <Typography variant="body2" align="center">
              Don&apos;t have an account?{" "}
              <Link component={RouterLink} to="/signup" underline="hover">
                Sign up
              </Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Signin;
