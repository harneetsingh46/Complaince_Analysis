import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import {
  Alert, Box, Button, Card, CardContent, IconButton, InputAdornment, Link, MenuItem, Stack, TextField, Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import apiClient from "../../ApiClient/interceptor";

const emptyForm = { username: "", email: "", password: "", role: "user" };

const Signup = () => {
  const navigate = useNavigate();
  const [signupData, setSignupData] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setSignupData({ ...signupData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiClient.post("/auth/register", signupData);
      setSignupData(emptyForm);
      navigate("/signin", { state: { registered: true } });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Failed to sign up. Please try again.",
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
                Create account
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sign up to start managing compliance.
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Username"
              name="username"
              value={signupData.username}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="username"
              autoFocus
            />
            <TextField
              label="Email"
              type="email"
              name="email"
              value={signupData.email}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="email"
            />
            <TextField
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={signupData.password}
              onChange={handleChange}
              required
              fullWidth
              autoComplete="new-password"
              slotProps={{
                htmlInput: { minLength: 6 },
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
              helperText="At least 6 characters"
            />
            {/* Dev only: remove before deploying (backend should not trust role from the client) */}
            <TextField
              select
              label="Role"
              name="role"
              value={signupData.role}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="user">User (organization)</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>

            <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth>
              {loading ? "Creating account..." : "Sign up"}
            </Button>

            <Typography variant="body2" align="center">
              Already have an account?{" "}
              <Link component={RouterLink} to="/signin" underline="hover">
                Sign in
              </Link>
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Signup;
