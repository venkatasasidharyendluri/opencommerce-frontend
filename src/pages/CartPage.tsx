import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCart, removeCartItem, updateCartItem } from "../api/cartApi";
import { useAuth } from "../hooks/useAuth";
import type { CartItem, CartResponse } from "../types/cart";
import { formatCurrency } from "../utils/format";

function CartPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    if (!auth.accessToken) {
      return;
    }

    try {
      const data = await getCart(auth.accessToken);
      setCart(data);
      setError("");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to load your cart.");
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const increaseQuantity = async (item: CartItem) => {
    await updateCartItem(item.uuid, item.quantity + 1, auth.accessToken!);
    await loadCart();
  };

  const decreaseQuantity = async (item: CartItem) => {
    if (item.quantity <= 1) {
      return;
    }

    await updateCartItem(item.uuid, item.quantity - 1, auth.accessToken!);
    await loadCart();
  };

  const deleteItem = async (item: CartItem) => {
    await removeCartItem(item.uuid, auth.accessToken!);
    await loadCart();
  };

  const items = cart?.items ?? [];
  const grandTotal = items.reduce((total, item) => total + item.subTotal, 0);

  if (!auth.accessToken) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black tracking-tight text-slate-950">
            Sign in to view your cart
          </h1>
          <p className="mt-3 text-slate-600">
            Your saved cart is available after login.
          </p>
          <Link
            to="/login"
            state={{ returnUrl: "/cart" }}
            className="mt-6 inline-flex rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="h-96 animate-pulse rounded-lg bg-white" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <h1 className="text-3xl font-black tracking-tight text-slate-950">
          Shopping Cart
        </h1>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="mt-6 rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-black text-slate-950">
              Your cart is empty
            </h2>
            <p className="mt-2 text-slate-600">
              Browse the catalog and add products to checkout.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
            >
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
            <section className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.uuid}
                  className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[128px_1fr_auto]"
                >
                  <Link
                    to={`/products/${item.productUuid}`}
                    className="flex aspect-square items-center justify-center rounded-md bg-slate-50 p-3"
                  >
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-sm font-bold text-slate-400">
                        OC
                      </span>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <Link
                      to={`/products/${item.productUuid}`}
                      className="text-lg font-black leading-snug text-slate-950 hover:text-blue-700"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-2 text-sm font-semibold text-emerald-700">
                      In stock
                    </p>
                    <p className="mt-2 text-sm text-slate-600">
                      Price: {formatCurrency(item.productPrice)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-300 bg-white">
                        <button
                          onClick={() => decreaseQuantity(item)}
                          className="h-9 w-10 text-lg font-black text-slate-700 transition hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="min-w-10 px-3 text-center text-sm font-black">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => increaseQuantity(item)}
                          className="h-9 w-10 text-lg font-black text-slate-700 transition hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => deleteItem(item)}
                        className="text-sm font-bold text-blue-700 hover:text-blue-900"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-sm font-semibold text-slate-500">
                      Subtotal
                    </p>
                    <p className="mt-1 text-xl font-black text-slate-950">
                      {formatCurrency(item.subTotal)}
                    </p>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-max rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-32">
              <h2 className="text-xl font-black text-slate-950">
                Order Summary
              </h2>
              <div className="mt-5 space-y-3 border-b border-slate-200 pb-5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-600">Items</span>
                  <span className="font-bold text-slate-950">{items.length}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-600">Estimated delivery</span>
                  <span className="font-bold text-emerald-700">Calculated next</span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <span className="text-lg font-black text-slate-950">Total</span>
                <span className="text-2xl font-black text-slate-950">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
              <button
                onClick={() => navigate("/checkout")}
                className="mt-5 w-full rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                Proceed to Checkout
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export default CartPage;
