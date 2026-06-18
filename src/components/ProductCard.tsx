import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { formatCurrency, getPrimaryImage } from "../utils/format";

type Props = {
  product: Product;
};

function ProductCard({ product }: Props) {
  const primaryImage = getPrimaryImage(product);
  const stockLabel =
    product.stock > 10
      ? "In stock"
      : product.stock > 0
        ? `Only ${product.stock} left`
        : "Out of stock";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-300/60">
      <Link to={`/products/${product.uuid}`} className="flex h-full flex-col">
        <div className="relative flex aspect-square items-center justify-center bg-slate-50 p-5">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-100 text-sm font-semibold text-slate-500">
              OpenCommerce
            </div>
          )}

          {product.stock <= 5 && product.stock > 0 && (
            <span className="absolute left-3 top-3 rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
              Low stock
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
              {product.brand}
            </p>
            <h3 className="mt-1 line-clamp-2 min-h-11 text-base font-semibold leading-snug text-slate-950 group-hover:text-blue-700">
              {product.name}
            </h3>
          </div>

          <p className="line-clamp-2 text-sm leading-6 text-slate-600">
            {product.description}
          </p>

          <div className="mt-auto space-y-3">
            <div className="flex items-end justify-between gap-3">
              <p className="text-2xl font-black tracking-tight text-slate-950">
                {formatCurrency(product.price)}
              </p>
              <span
                className={[
                  "rounded-full px-2.5 py-1 text-xs font-bold",
                  product.stock > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500",
                ].join(" ")}
              >
                {stockLabel}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
              <span className="font-medium text-amber-600">4.5 rating</span>
              <span className="font-bold text-blue-700">View details</span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default ProductCard;
