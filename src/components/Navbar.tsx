import type { FormEvent } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "rounded px-3 py-1.5 text-sm font-medium transition",
    isActive
      ? "bg-white/15 text-white"
      : "text-slate-200 hover:bg-white/10 hover:text-white",
  ].join(" ");

function Navbar() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const searchDefault =
    new URLSearchParams(location.search).get("q") ?? "";

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const trimmedQuery = String(formData.get("q") ?? "").trim();
    navigate(trimmedQuery ? `/?q=${encodeURIComponent(trimmedQuery)}` : "/");
  };

  const handleLogout = () => {
    auth.logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 shadow-lg shadow-slate-950/15">
      <div className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 rounded py-1 text-xl font-black tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded bg-amber-400 text-base font-black text-slate-950">
              OC
            </span>
            <span>OpenCommerce</span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 overflow-hidden rounded-md border border-amber-400 bg-white shadow-sm shadow-black/20"
          >
            <label className="sr-only" htmlFor="site-search">
              Search products
            </label>
            <select
              aria-label="Search department"
              className="hidden border-r border-slate-200 bg-slate-100 px-3 text-sm font-medium text-slate-700 outline-none sm:block"
              defaultValue="all"
            >
              <option value="all">All</option>
              <option value="electronics">Electronics</option>
              <option value="fashion">Fashion</option>
              <option value="home">Home</option>
            </select>
            <input
              key={location.search}
              id="site-search"
              name="q"
              defaultValue={searchDefault}
              placeholder="Search OpenCommerce"
              className="min-w-0 flex-1 px-4 py-2.5 text-sm text-slate-950 outline-none"
            />
            <button
              type="submit"
              className="bg-amber-400 px-5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
            >
              Search
            </button>
          </form>

          <div className="flex items-center justify-between gap-2 md:justify-end">
            {auth.accessToken ? (
              <button
                onClick={handleLogout}
                className="rounded border border-white/20 px-3 py-2 text-left text-xs font-semibold text-slate-100 transition hover:bg-white/10"
              >
                <span className="block text-[11px] font-medium text-slate-300">
                  Account
                </span>
                Sign out
              </button>
            ) : (
              <Link
                to="/login"
                state={{ returnUrl: location.pathname }}
                className="rounded border border-white/20 px-3 py-2 text-left text-xs font-semibold text-slate-100 transition hover:bg-white/10"
              >
                <span className="block text-[11px] font-medium text-slate-300">
                  Hello
                </span>
                Sign in
              </Link>
            )}

            <Link
              to="/orders"
              className="rounded px-3 py-2 text-left text-xs font-semibold text-slate-100 transition hover:bg-white/10"
            >
              <span className="block text-[11px] font-medium text-slate-300">
                Returns
              </span>
              Orders
            </Link>

            <Link
              to="/cart"
              className="rounded bg-white/10 px-4 py-2 text-sm font-extrabold text-white transition hover:bg-white/15"
            >
              Cart
            </Link>
          </div>
        </div>
      </div>

      <nav className="bg-slate-800">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 md:px-6">
          <NavLink to="/" className={navLinkClass}>
            All
          </NavLink>
          <a href="/#deals" className="rounded px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white">
            Deals
          </a>
          <a href="/#categories" className="rounded px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white">
            Categories
          </a>
          <NavLink to="/cart" className={navLinkClass}>
            Cart
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            Orders
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
