import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { cancelOrder, getOrder } from "../api/orderApi";
import { useAuth } from "../hooks/useAuth";
import type { Order } from "../types/order";
import { formatCurrency, formatDate, getStatusStyles } from "../utils/format";

function OrderDetailsPage() {
  const { uuid } = useParams();
  const auth = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    if (!uuid || !auth.accessToken) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const data = await getOrder(uuid, auth.accessToken);
      setOrder(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to load this order.");
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken, uuid]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    if (!order || !auth.accessToken) {
      return;
    }

    try {
      setIsCancelling(true);
      setError("");

      await cancelOrder(order.uuid, auth.accessToken);
      await loadOrder();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to cancel this order.");
    } finally {
      setIsCancelling(false);
    }
  };

  if (!auth.accessToken) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black tracking-tight text-slate-950">
            Sign in to view this order
          </h1>
          <Link
            to="/login"
            state={{ returnUrl: `/orders/${uuid ?? ""}` }}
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
        <div className="h-[520px] animate-pulse rounded-lg bg-white" />
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <div className="mb-5">
          <Link
            to="/orders"
            className="text-sm font-bold text-blue-700 hover:underline"
          >
            Back to orders
          </Link>
        </div>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-4 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Order details
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
                {order.orderNumber}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <span
                className={[
                  "inline-flex rounded-full border px-3 py-1 text-sm font-black",
                  getStatusStyles(order.status),
                ].join(" ")}
              >
                {order.status}
              </span>
              {canCancel && (
                <button
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className="rounded-full border border-red-200 px-4 py-2 text-sm font-black text-red-700 transition hover:bg-red-50 disabled:text-slate-400"
                >
                  {isCancelling ? "Cancelling..." : "Cancel order"}
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="border-b border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-sm font-bold text-slate-500">Total</p>
                  <p className="mt-1 text-2xl font-black text-slate-950">
                    {formatCurrency(order.totalAmount)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-sm font-bold text-slate-500">Delivery</p>
                  <p className="mt-1 text-lg font-black text-slate-950">
                    {formatDate(order.estimatedDeliveryDate)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="text-sm font-bold text-slate-500">Items</p>
                  <p className="mt-1 text-lg font-black text-slate-950">
                    {order.items.length}
                  </p>
                </div>
              </div>

              <section>
                <h2 className="text-xl font-black text-slate-950">Products</h2>
                <div className="mt-4 space-y-4">
                  {order.items.map((item) => (
                    <article
                      key={item.productUuid}
                      className="grid gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-[112px_1fr_auto]"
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
                        <h3 className="font-black text-slate-950">
                          {item.productName}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600">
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
                    </article>
                  ))}
                </div>
              </section>
            </div>

            <aside className="h-max rounded-lg border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-xl font-black text-slate-950">
                Delivery address
              </h2>
              <div className="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                <p className="font-black text-slate-950">{order.fullName}</p>
                <p>{order.mobileNumber}</p>
                <p>{order.addressLine1}</p>
                {order.addressLine2 && <p>{order.addressLine2}</p>}
                <p>
                  {order.city}, {order.state}
                </p>
                <p>
                  {order.country} {order.postalCode}
                </p>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}

export default OrderDetailsPage;
