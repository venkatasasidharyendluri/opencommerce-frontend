import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { getProducts } from "../api/productApi";
import type { Product } from "../types/product";
import { formatCurrency, getPrimaryImage } from "../utils/format";

function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchParams] = useSearchParams();

  const searchQuery = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const featuredProduct = products[0];

  const loadProducts = useCallback(async () => {
    try {
      const data = await getProducts();
      setProducts(data.filter((product) => product.active));
      setError("");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Unable to load products. Please check the catalog service.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        products
          .map((product) => product.category?.name)
          .filter((category): category is string => Boolean(category)),
      ),
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        selectedCategory === "All" || product.category?.name === selectedCategory;

      const searchableText = [
        product.name,
        product.brand,
        product.category?.name,
        product.description,
        product.sku,
      ]
        .join(" ")
        .toLowerCase();

      return categoryMatch && searchableText.includes(searchQuery);
    });
  }, [products, searchQuery, selectedCategory]);

  const dealProducts = products
    .filter((product) => product.stock > 0)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-100">
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-[1.15fr_0.85fr] md:px-6 lg:py-12">
          <div className="flex flex-col justify-center gap-5">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-amber-300">
              Marketplace essentials
            </p>
            <h1 className="max-w-3xl text-4xl font-black tracking-tight md:text-6xl">
              Shop smarter with OpenCommerce
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
              Discover fresh catalog picks with quick checkout, saved carts, and
              order tracking.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#products"
                className="rounded-md bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                Shop deals
              </a>
              <Link
                to="/orders"
                className="rounded-md border border-white/20 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Track orders
              </Link>
            </div>
          </div>

          <div className="min-h-72 overflow-hidden rounded-lg bg-white p-4 text-slate-950 shadow-2xl shadow-black/30">
            {featuredProduct ? (
              <Link to={`/products/${featuredProduct.uuid}`} className="grid h-full gap-4">
                <div className="flex min-h-52 items-center justify-center rounded-md bg-slate-50 p-6">
                  {getPrimaryImage(featuredProduct) ? (
                    <img
                      src={getPrimaryImage(featuredProduct)}
                      alt={featuredProduct.name}
                      className="max-h-56 w-full object-contain"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-slate-500">
                      Featured product
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-600">
                    Featured pick
                  </p>
                  <h2 className="mt-1 text-2xl font-black tracking-tight">
                    {featuredProduct.name}
                  </h2>
                  <p className="mt-2 text-3xl font-black text-slate-950">
                    {formatCurrency(featuredProduct.price)}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="flex h-full min-h-72 items-center justify-center text-sm font-semibold text-slate-500">
                Products will appear here
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="deals" className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl gap-4 overflow-x-auto px-4 py-4 md:px-6">
          {dealProducts.map((product) => (
            <Link
              key={product.uuid}
              to={`/products/${product.uuid}`}
              className="flex min-w-64 items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 transition hover:border-amber-300 hover:bg-amber-50"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-white p-2">
                {getPrimaryImage(product) ? (
                  <img
                    src={getPrimaryImage(product)}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs font-bold text-slate-400">OC</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-950">
                  {product.name}
                </p>
                <p className="text-sm font-black text-red-600">
                  {formatCurrency(product.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Shop by category
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
              Find what you need faster
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={[
                  "rounded-full border px-4 py-2 text-sm font-bold transition",
                  selectedCategory === category
                    ? "border-slate-950 bg-slate-950 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 hover:text-slate-950",
                ].join(" ")}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-4 pb-12 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="h-max rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-black text-slate-950">Filters</h2>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-sm font-bold text-slate-700">Availability</p>
                <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked
                    readOnly
                    className="h-4 w-4 accent-amber-500"
                  />
                  In-stock catalog
                </label>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-700">Service</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Fresh picks are ready for checkout, delivery, and order
                  tracking.
                </p>
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-slate-950">
                  {searchQuery ? `Results for "${searchQuery}"` : "Featured products"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {filteredProducts.length} products available
                </p>
              </div>
            </div>

            {isLoading && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-96 animate-pulse rounded-lg border border-slate-200 bg-white"
                  />
                ))}
              </div>
            )}

            {!isLoading && error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
                {error}
              </div>
            )}

            {!isLoading && !error && filteredProducts.length === 0 && (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
                <h3 className="text-xl font-black text-slate-950">
                  No products found
                </h3>
                <p className="mt-2 text-slate-600">
                  Try a different search or category.
                </p>
              </div>
            )}

            {!isLoading && !error && filteredProducts.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.uuid} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
