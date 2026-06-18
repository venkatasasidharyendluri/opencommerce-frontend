import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login as loginApi } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";

type LoginLocationState = {
  returnUrl?: string;
  message?: string;
};

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = location.state as LoginLocationState | null;
  const returnUrl = locationState?.returnUrl ?? "/";
  const successMessage = locationState?.message ?? "";

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      setError("");

      const response = await loginApi({ email, password });
      auth.login(response.accessToken);
      localStorage.setItem("refreshToken", response.refreshToken);
      navigate(returnUrl);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Login failed. Please check your email and password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-112px)] bg-slate-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1fr_440px] lg:py-16">
        <section className="flex flex-col justify-center rounded-lg bg-slate-950 p-8 text-white shadow-xl shadow-slate-300/70 lg:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
            OpenCommerce account
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black tracking-tight md:text-5xl">
            Sign in for cart, checkout, and orders
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Access your shopping cart and manage orders from one place.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Secure login", "Saved addresses", "Order tracking"].map((item) => (
              <div
                key={item}
                className="rounded-md border border-white/15 bg-white/5 p-4 text-sm font-bold"
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-950">
              Sign in
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Use your OpenCommerce customer account.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-5">
            <label className="block text-sm font-bold text-slate-700">
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 font-medium text-slate-950 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
              />
            </label>

            <label className="block text-sm font-bold text-slate-700">
              Password
              <input
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 font-medium text-slate-950 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:bg-slate-300 disabled:text-slate-500"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
            New to OpenCommerce?{" "}
            <Link
              to="/register"
              state={{ returnUrl }}
              className="font-bold text-blue-700 hover:underline"
            >
              Create an account
            </Link>
          </div>

          <div className="mt-3 text-sm text-slate-600">
            <Link to="/" className="font-bold text-blue-700 hover:underline">
              Continue shopping
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default LoginPage;
