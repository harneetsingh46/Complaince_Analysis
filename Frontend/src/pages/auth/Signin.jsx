import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { EyeIcon, EyeOffIcon } from "../../components/Icons";
import { Alert, Spinner, btnPrimary, inputClass, labelClass } from "../../components/ui";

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
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-xs border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-950">
        <div className="mb-6">
          <h1 className="text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
            Sign in
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Enter your email and password to access your workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {justRegistered && !error && (
            <Alert variant="success">Account created. Please sign in to continue.</Alert>
          )}
          {error && <Alert variant="error">{error}</Alert>}

          <div>
            <label htmlFor="signin-email" className={labelClass}>
              Email address
            </label>
            <input
              id="signin-email"
              type="email"
              name="email"
              value={signinData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              autoFocus
              placeholder="you@company.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="signin-password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="signin-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={signinData.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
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
          </div>

          <button type="submit" disabled={loading} className={`${btnPrimary} w-full py-2.5`}>
            {loading && <Spinner size="sm" />}
            <span>{loading ? "Signing in..." : "Sign in"}</span>
          </button>

          <p className="pt-2 text-center text-sm text-neutral-500 dark:text-neutral-400">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-medium text-neutral-950 underline underline-offset-4 dark:text-white"
            >
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signin;
