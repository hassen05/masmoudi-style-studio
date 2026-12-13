export type Category = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  featured: boolean;
};

export type ProductColor = {
  name: string;
  hex: string;
  image?: string;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  categorySlug: string;
  price: number;
  oldPrice?: number;
  description: string;
  details: string[];
  modelNote?: string;
  image: string;
  hoverImage?: string;
  gallery: string[];
  colors: ProductColor[];
  sizes: string[];
  stockBySize?: Record<string, number>;
  featured: boolean;
  inStock: boolean;
  createdAt: string;
};

export type Review = {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  approved: boolean;
  featured: boolean;
  createdAt: string;
};

export function getDefaultStockForSizes(sizes: string[], inStock = true): Record<string, number> {
  const map: Record<string, number> = {};
  sizes.forEach((size, idx) => {
    map[size] = inStock ? Math.max(2, 6 - (idx % 4)) : 0;
  });
  return map;
}

export function getSizeStock(product: Product, size: string): number {
  if (!product.inStock) return 0;
  if (product.stockBySize && typeof product.stockBySize[size] === "number") {
    return Math.max(0, product.stockBySize[size]);
  }
  return product.sizes.includes(size) ? 5 : 0;
}

export function getTotalStock(product: Product): number {
  if (!product.inStock) return 0;
  return product.sizes.reduce((sum, size) => sum + getSizeStock(product, size), 0);
}

export type UserRole = "client" | "admin";

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  governorate?: string;
  address?: string;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  color: string;
  size: string;
  quantity: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderCustomer = {
  fullName: string;
  phone: string;
  email?: string;
  governorate: string;
  address: string;
  notes?: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  userId?: string;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "cod";
  status: OrderStatus;
  createdAt: string;
};

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: "En attente",
    className: "border-amber-500/40 bg-amber-500/15 text-amber-200",
  },
  confirmed: {
    label: "Confirmée",
    className: "border-sky-500/40 bg-sky-500/15 text-sky-200",
  },
  preparing: {
    label: "En préparation",
    className: "border-violet-500/40 bg-violet-500/15 text-violet-200",
  },
  shipped: {
    label: "Expédiée",
    className: "border-cyan-500/40 bg-cyan-500/15 text-cyan-200",
  },
  delivered: {
    label: "Livrée",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
  },
  cancelled: {
    label: "Annulée",
    className: "border-red-500/40 bg-red-500/15 text-red-200",
  },
};
