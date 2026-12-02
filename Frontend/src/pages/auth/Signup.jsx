import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../../ApiClient/interceptor";
import { EyeIcon, EyeOffIcon } from "../../components/Icons";
import { Alert, Spinner, btnPrimary, inputClass, labelClass } from "../../components/ui";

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
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-xs border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Create account
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Sign up to start managing compliance.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}

          <div>
            <label htmlFor="signup-username" className={labelClass}>
              Username
            </label>
            <input
              id="signup-username"
              name="username"
              value={signupData.username}
              onChange={handleChange}
              required
              autoComplete="username"
              autoFocus
              placeholder="Jane Doe"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="signup-email" className={labelClass}>
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              name="email"
              value={signupData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              placeholder="you@company.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="signup-password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={signupData.password}
                onChange={handleChange}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="At least 6 characters"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-400 transition-colors hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
              At least 6 characters
            </p>
          </div>

          {/* Dev only: remove before deploying (backend should not trust role from the client) */}
          <div>
            <label htmlFor="signup-role" className={labelClass}>
              Role
            </label>
            <select
              id="signup-role"
              name="role"
              value={signupData.role}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="user">User (organization)</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-2.5`}>
            {loading && <Spinner size="sm" />}
            <span>{loading ? "Creating account..." : "Sign up"}</span>
          </button>

          <p className="pt-2 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Already have an account?{" "}
            <Link
              to="/signin"
              className="font-medium text-neutral-950 underline underline-offset-4 dark:text-white"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
