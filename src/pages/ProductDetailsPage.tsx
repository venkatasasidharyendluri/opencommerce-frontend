import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addToCart } from "../api/cartApi";
import { getProduct } from "../api/productApi";
import { useAuth } from "../hooks/useAuth";
import type { Product } from "../types/product";
import { formatCurrency, getPrimaryImage } from "../utils/format";

function ProductDetailsPage() {
  const { uuid } = useParams();
  const auth = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");

  const loadProduct = useCallback(async (productUuid: string) => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getProduct(productUuid);
      setProduct(data);
      setSelectedImage(getPrimaryImage(data));
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to load this product.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (uuid) {
      void loadProduct(uuid);
    }
  }, [loadProduct, uuid]);

  const images = useMemo(() => product?.images ?? [], [product]);
  const stock = product?.stock ?? 0;
  const canBuy = Boolean(product && stock > 0 && !isAdding);

  const handleAddToCart = async () => {
    if (!product) {
      return;
    }

    if (!auth.accessToken) {
      navigate("/login", {
        state: {
          returnUrl: `/products/${product.uuid}`,
        },
      });

      return;
    }

    try {
      setIsAdding(true);

      await addToCart(
        {
          productUuid: product.uuid,
          productName: product.name,
          productImage: selectedImage,
          productPrice: product.price,
          quantity,
        },
        auth.accessToken,
      );

      navigate("/cart");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to add this item to cart.");
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="h-[520px] animate-pulse rounded-lg bg-white" />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <div className="mb-4 text-sm text-slate-600">
          <Link to="/" className="font-semibold text-blue-700 hover:underline">
            Home
          </Link>
          <span className="px-2">/</span>
          <span>{product.category?.name ?? "Product"}</span>
        </div>

        <section className="grid gap-6 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_1.05fr_320px] lg:p-6">
          <div className="grid gap-4 md:grid-cols-[84px_1fr] lg:sticky lg:top-32 lg:self-start">
            <div className="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col">
              {images.length > 0 ? (
                images.map((image) => (
                  <button
                    key={image.uuid}
                    onClick={() => setSelectedImage(image.imageUrl)}
                    className={[
                      "flex h-20 w-20 shrink-0 items-center justify-center rounded-md border bg-white p-2 transition",
                      selectedImage === image.imageUrl
                        ? "border-amber-500 ring-2 ring-amber-200"
                        : "border-slate-200 hover:border-slate-400",
                    ].join(" ")}
                  >
                    <img
                      src={image.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-md border border-dashed border-slate-300 text-xs font-bold text-slate-400">
                  OC
                </div>
              )}
            </div>

            <div className="order-1 flex aspect-square items-center justify-center rounded-lg bg-slate-50 p-8 md:order-2">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="max-h-full w-full object-contain"
                />
              ) : (
                <span className="text-sm font-semibold text-slate-500">
                  Product image
                </span>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-blue-700">
                {product.brand}
              </p>
              <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight text-slate-950 md:text-4xl">
                {product.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                {/* <span className="font-bold text-amber-600">4.5 rating</span> */}

                {/* <span className="text-slate-300">|</span> */}
                <span className="text-slate-600">
                  {product.category?.name ?? "General"}
                </span>
              </div>
            </div>

            <div className="border-y border-slate-200 py-5">
              <p className="text-4xl font-black tracking-tight text-slate-950">
                {formatCurrency(product.price)}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Inclusive of all taxes. Delivery charges calculated at checkout.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-black text-slate-950">
                Product details
              </h2>
              <p className="mt-2 max-w-3xl leading-7 text-slate-700">
                {product.description}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Stock
                </p>
                <p className="mt-1 text-lg font-black text-slate-950">
                  {stock > 0 ? `${stock} available` : "Unavailable"}
                </p>
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Category
                </p>
                <p className="mt-1 text-lg font-black text-slate-950">
                  {product.category?.name ?? "General"}
                </p>
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Brand
                </p>
                <p className="mt-1 text-lg font-black text-slate-950">
                  {product.brand}
                </p>
              </div>
            </div>
          </div>

          <aside className="h-max rounded-lg border border-slate-200 bg-slate-50 p-5 shadow-sm lg:sticky lg:top-32">
            <p className="text-3xl font-black text-slate-950">
              {formatCurrency(product.price)}
            </p>
            <p
              className={[
                "mt-3 text-sm font-bold",
                stock > 0 ? "text-emerald-700" : "text-red-700",
              ].join(" ")}
            >
              {stock > 0 ? "In stock" : "Out of stock"}
            </p>

            <label className="mt-5 block text-sm font-bold text-slate-700">
              Quantity
            </label>
            <select
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              disabled={stock === 0}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
            >
              {Array.from({ length: Math.min(stock, 10) || 1 }).map((_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>

            {error && (
              <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              onClick={handleAddToCart}
              disabled={!canBuy}
              className="mt-5 w-full rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:bg-slate-300 disabled:text-slate-500"
            >
              {isAdding ? "Adding..." : "Add to Cart"}
            </button>
            <button
              onClick={handleAddToCart}
              disabled={!canBuy}
              className="mt-3 w-full rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white transition hover:bg-orange-400 disabled:bg-slate-300 disabled:text-slate-500"
            >
              Buy Now
            </button>
          </aside>
        </section>
      </div>
    </div>
  );
}

export default ProductDetailsPage;
