import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createAddress, getAddresses } from "../api/addressApi";
import { placeOrder } from "../api/orderApi";
import { useAuth } from "../hooks/useAuth";
import type { Address } from "../types/address";

const emptyAddress = {
  fullName: "",
  mobileNumber: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  isDefault: false,
};

function CheckoutPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAddress);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  const loadAddresses = useCallback(async () => {
    if (!auth.accessToken) {
      return;
    }

    try {
      const data = await getAddresses(auth.accessToken);
      setAddresses(data);
      setError("");

      const defaultAddress = data.find((address) => address.isDefault);
      setSelectedAddress(defaultAddress?.uuid ?? data[0]?.uuid ?? "");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to load saved addresses.");
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken]);

  useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  const updateField = (key: keyof typeof emptyAddress, value: string | boolean) => {
    setForm((currentForm) => ({
      ...currentForm,
      [key]: value,
    }));
  };

  const saveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!auth.accessToken) {
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await createAddress(form, auth.accessToken);
      setForm(emptyAddress);
      setShowForm(false);
      await loadAddresses();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to save this address.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!auth.accessToken || !selectedAddress) {
      return;
    }

    try {
      setIsPlacingOrder(true);
      setError("");

      await placeOrder(selectedAddress, auth.accessToken);
      navigate("/orders");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to place the order.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  if (!auth.accessToken) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center shadow-sm">
          <h1 className="text-3xl font-black tracking-tight text-slate-950">
            Sign in to checkout
          </h1>
          <p className="mt-3 text-slate-600">
            Checkout is available after login.
          </p>
          <Link
            to="/login"
            state={{ returnUrl: "/checkout" }}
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
        <div className="mb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Secure checkout
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-950">
            Choose a delivery address
          </h1>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <section className="space-y-5">
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 p-5">
                <h2 className="text-xl font-black text-slate-950">
                  Delivery address
                </h2>
              </div>

              <div className="space-y-3 p-5">
                {isLoading && (
                  <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
                )}

                {!isLoading && addresses.length === 0 && (
                  <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                    <h3 className="text-lg font-black text-slate-950">
                      No saved addresses
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">
                      Add an address to continue.
                    </p>
                  </div>
                )}

                {addresses.map((address) => (
                  <label
                    key={address.uuid}
                    className={[
                      "block cursor-pointer rounded-lg border p-4 transition",
                      selectedAddress === address.uuid
                        ? "border-amber-500 bg-amber-50 ring-2 ring-amber-100"
                        : "border-slate-200 bg-white hover:border-slate-400",
                    ].join(" ")}
                  >
                    <div className="flex gap-3">
                      <input
                        type="radio"
                        checked={selectedAddress === address.uuid}
                        onChange={() => setSelectedAddress(address.uuid)}
                        className="mt-1 h-4 w-4 accent-amber-500"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-slate-950">
                            {address.fullName}
                          </strong>
                          {address.isDefault && (
                            <span className="rounded-full bg-slate-950 px-2 py-0.5 text-xs font-bold text-white">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {address.addressLine1}
                          {address.addressLine2 ? `, ${address.addressLine2}` : ""}
                          <br />
                          {address.city}, {address.state} {address.postalCode}
                          <br />
                          {address.country} · {address.mobileNumber}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}

                <button
                  onClick={() => setShowForm((currentValue) => !currentValue)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-black text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  {showForm ? "Close address form" : "Add new address"}
                </button>
              </div>
            </div>

            {showForm && (
              <form
                onSubmit={saveAddress}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h2 className="text-xl font-black text-slate-950">
                  New address
                </h2>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <label className="block text-sm font-bold text-slate-700">
                    Full name
                    <input
                      required
                      value={form.fullName}
                      onChange={(event) => updateField("fullName", event.target.value)}
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700">
                    Mobile number
                    <input
                      required
                      value={form.mobileNumber}
                      onChange={(event) =>
                        updateField("mobileNumber", event.target.value)
                      }
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700 md:col-span-2">
                    Address line 1
                    <input
                      required
                      value={form.addressLine1}
                      onChange={(event) =>
                        updateField("addressLine1", event.target.value)
                      }
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700 md:col-span-2">
                    Address line 2
                    <input
                      value={form.addressLine2}
                      onChange={(event) =>
                        updateField("addressLine2", event.target.value)
                      }
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700">
                    City
                    <input
                      required
                      value={form.city}
                      onChange={(event) => updateField("city", event.target.value)}
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700">
                    State
                    <input
                      required
                      value={form.state}
                      onChange={(event) => updateField("state", event.target.value)}
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700">
                    Country
                    <input
                      required
                      value={form.country}
                      onChange={(event) => updateField("country", event.target.value)}
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="block text-sm font-bold text-slate-700">
                    Postal code
                    <input
                      required
                      value={form.postalCode}
                      onChange={(event) =>
                        updateField("postalCode", event.target.value)
                      }
                      className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-950 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </label>

                  <label className="flex items-center gap-3 text-sm font-bold text-slate-700 md:col-span-2">
                    <input
                      type="checkbox"
                      checked={form.isDefault}
                      onChange={(event) =>
                        updateField("isDefault", event.target.checked)
                      }
                      className="h-4 w-4 accent-amber-500"
                    />
                    Set as default address
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="mt-5 rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:bg-slate-300 disabled:text-slate-500"
                >
                  {isSaving ? "Saving..." : "Save Address"}
                </button>
              </form>
            )}
          </section>

          <aside className="h-max rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-32">
            <h2 className="text-xl font-black text-slate-950">Checkout</h2>
            <div className="mt-5 space-y-3 border-b border-slate-200 pb-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-600">Address selected</span>
                <span className="font-bold text-slate-950">
                  {selectedAddress ? "Yes" : "No"}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-600">Payment</span>
                <span className="font-bold text-slate-950">On delivery</span>
              </div>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={!selectedAddress || isPlacingOrder}
              className="mt-5 w-full rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-400 disabled:bg-slate-300 disabled:text-slate-500"
            >
              {isPlacingOrder ? "Placing order..." : "Place Order"}
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
