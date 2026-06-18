import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { verifyEmail } from "../api/authApi";
import { getApiErrorMessage } from "../utils/apiError";

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = searchParams.get("token")?.trim() ?? "";

  useEffect(() => {
    if (!token) {
      return;
    }

    let shouldUpdate = true;

    verifyEmail({ token })
      .then(() => {
        if (!shouldUpdate) {
          return;
        }

        navigate("/login", {
          replace: true,
          state: {
            message: "Email verified. Please sign in.",
          },
        });
      })
      .catch((caughtError: unknown) => {
        console.error(caughtError);

        if (!shouldUpdate) {
          return;
        }

        setError(
          getApiErrorMessage(
            caughtError,
            "Email verification failed. Please use the latest verification link.",
          ),
        );
      });

    return () => {
      shouldUpdate = false;
    };
  }, [navigate, token]);

  const missingToken = !token;
  const title = missingToken || error ? "Verification failed" : "Verifying email";
  const message = missingToken
    ? "This verification link is missing a token."
    : error || "Please wait while we verify your email address.";

  return (
    <div className="min-h-[calc(100vh-112px)] bg-slate-100">
      <div className="mx-auto flex max-w-3xl px-4 py-16 md:px-6">
        <section className="w-full rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-600">
            OpenCommerce account
          </p>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-950">
            {title}
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600"
            aria-live="polite"
          >
            {message}
          </p>

          {(missingToken || error) && (
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="rounded-full border border-slate-300 px-6 py-3 text-sm font-black text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
              >
                Sign in
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
