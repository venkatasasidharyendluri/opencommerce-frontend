import type { Product, ProductImage } from "../types/product";

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(value: string) {
  if (!value) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function getPrimaryImage(product: Product) {
  return (
    product.images.find((image) => image.isPrimary)?.imageUrl ??
    product.images[0]?.imageUrl ??
    ""
  );
}

export function getImageUrl(images: ProductImage[]) {
  return (
    images.find((image) => image.isPrimary)?.imageUrl ??
    images[0]?.imageUrl ??
    ""
  );
}

export function getStatusStyles(status: string) {
  switch (status.toUpperCase()) {
    case "DELIVERED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "CANCELLED":
      return "border-red-200 bg-red-50 text-red-700";
    case "SHIPPED":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "CONFIRMED":
      return "border-sky-200 bg-sky-50 text-sky-700";
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
}
