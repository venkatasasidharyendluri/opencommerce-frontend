import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../api/orderApi";
import { useAuth } from "../hooks/useAuth";
import type { Order } from "../types/order";
import { formatCurrency, formatDate, getStatusStyles } from "../utils/format";

function OrdersPage() {
  const auth = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    if (!auth.accessToken) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const data = await getOrders(auth.accessToken);
      setOrders(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to load orders.");
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  if (!auth.accessToken) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black tracking-tight text-slate-950">
            Sign in to view orders
          </h1>
          <p className="mt-3 text-slate-600">
            Your order history is available after login.
          </p>
          <Link
            to="/login"
            state={{ returnUrl: "/orders" }}
            className="mt-6 inline-flex rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Account
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
              My Orders
            </h1>
          </div>
          <Link
            to="/"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-black text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
          >
            Continue shopping
          </Link>
        </div>

        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-48 animate-pulse rounded-lg bg-white"
              />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
          </div>
        )}

        {!isLoading && !error && orders.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h2 className="text-2xl font-black text-slate-950">
              No orders yet
            </h2>
            <p className="mt-2 text-slate-600">
              When you place an order, it will appear here.
            </p>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.uuid}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
              >
                <div className="grid gap-3 border-b border-slate-200 bg-slate-50 p-4 text-sm md:grid-cols-4">
                  <div>
                    <p className="font-semibold text-slate-500">Order</p>
                    <Link
                      to={`/orders/${order.uuid}`}
                      className="font-black text-blue-700 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-500">Status</p>
                    <span
                      className={[
                        "mt-1 inline-flex rounded-full border px-2.5 py-1 text-xs font-black",
                        getStatusStyles(order.status),
                      ].join(" ")}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-500">Delivery</p>
                    <p className="font-black text-slate-950">
                      {formatDate(order.estimatedDeliveryDate)}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-500">Total</p>
                    <p className="font-black text-slate-950">
                      {formatCurrency(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 p-4">
                  {order.items.slice(0, 3).map((item) => (
                    <div
                      key={item.productUuid}
                      className="grid gap-4 sm:grid-cols-[96px_1fr_auto]"
                    >
                      <div className="flex aspect-square items-center justify-center rounded-md bg-slate-50 p-3">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-400">
                            OC
                          </span>
                        )}
                      </div>
                      <div>
                        <p className="font-black text-slate-950">
                          {item.productName}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          Qty {item.quantity} · {formatCurrency(item.productPrice)}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-semibold text-slate-500">
                          Subtotal
                        </p>
                        <p className="font-black text-slate-950">
                          {formatCurrency(item.subTotal)}
                        </p>
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end border-t border-slate-100 pt-4">
                    <Link
                      to={`/orders/${order.uuid}`}
                      className="rounded-full border border-slate-300 px-5 py-2 text-sm font-black text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                    >
                      View order details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrdersPage;
