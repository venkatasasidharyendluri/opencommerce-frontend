import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { register } from "../api/authApi";
import { getApiErrorMessage } from "../utils/apiError";

type RegisterLocationState = {
  returnUrl?: string;
};

type RegisterStep = "register" | "verify";

function RegisterPage() {
  const [step, setStep] = useState<RegisterStep>("register");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const location = useLocation();
  const locationState = location.state as RegisterLocationState | null;
  const returnUrl = locationState?.returnUrl ?? "/";

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirstName || !trimmedLastName) {
      setError("First name and last name are required.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      setNotice("");

      await register({
        firstName: trimmedFirstName,
        lastName: trimmedLastName,
        email: trimmedEmail,
        password,
      });

      setPendingEmail(trimmedEmail);
      setPassword("");
      setConfirmPassword("");
      setStep("verify");
      setNotice(`We sent a verification link to ${trimmedEmail}.`);
    } catch (caughtError) {
      console.error(caughtError);
      setError(
        getApiErrorMessage(
          caughtError,
          "Registration failed. Please check your details and try again.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const showRegisterForm = step === "register";

  return (
    <div className="min-h-[calc(100vh-112px)] bg-slate-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1fr_440px] lg:py-16">
        <section className="flex flex-col justify-center rounded-lg bg-slate-950 p-8 text-white shadow-xl shadow-slate-300/70 lg:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
            New OpenCommerce account
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black tracking-tight md:text-5xl">
            Register, verify your email, then sign in
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Create your account and confirm the email address before checkout.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Fast checkout", "Verified email", "Order history"].map((item) => (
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
              {showRegisterForm ? "Create account" : "Verify your email"}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {showRegisterForm
                ? "Use an email address you can access now."
                : `Open the verification link sent to ${pendingEmail}.`}
            </p>
          </div>

          {notice && (
            <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
              {notice}
            </div>
          )}

          {error && (
            <div className="mt-5 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {showRegisterForm ? (
            <form onSubmit={handleRegister} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-bold text-slate-700">
                  First name
                  <input
                    required
                    maxLength={50}
                    type="text"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    autoComplete="given-name"
                    className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 font-medium text-slate-950 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                  />
                </label>

                <label className="block text-sm font-bold text-slate-700">
                  Last name
                  <input
                    required
                    maxLength={50}
                    type="text"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    autoComplete="family-name"
                    className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 font-medium text-slate-950 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                  />
                </label>
              </div>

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
                  minLength={8}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 font-medium text-slate-950 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                />
              </label>

              <label className="block text-sm font-bold text-slate-700">
                Confirm password
                <input
                  required
                  minLength={8}
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  autoComplete="new-password"
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-3 font-medium text-slate-950 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                />
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:bg-slate-300 disabled:text-slate-500"
              >
                {isLoading ? "Creating account..." : "Create account"}
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-5">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-black text-slate-950">
                  Verification link sent
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Open the link in your email to verify your account. The link
                  expires in 24 hours.
                </p>
              </div>

              <Link
                to="/login"
                state={{ returnUrl }}
                className="flex w-full justify-center rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                Go to sign in
              </Link>

              <button
                type="button"
                onClick={() => {
                  setStep("register");
                  setError("");
                  setNotice("");
                }}
                className="w-full rounded-full border border-slate-300 px-5 py-3 text-sm font-black text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
              >
                Change email
              </button>
            </div>
          )}

          <div className="mt-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              to="/login"
              state={{ returnUrl }}
              className="font-bold text-blue-700 hover:underline"
            >
              Sign in
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

export default RegisterPage;
