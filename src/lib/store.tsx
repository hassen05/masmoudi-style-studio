/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  getDefaultStockForSizes,
  type CartItem,
  type Category,
  type Order,
  type OrderCustomer,
  type OrderStatus,
  type Product,
  type ProductColor,
  type Review,
  type UserAccount,
  type UserRole,
} from "@/data/seed";
import { FREE_SHIPPING_THRESHOLD_DT, SHIPPING_FEE_DT, slugify } from "@/data/tunisia";
import {
  BUNDLED_ASSETS,
  getBundledAssetKey,
  resolveAssetUrl,
  serializeAssetUrl,
} from "@/lib/asset-resolver";
import { CATALOG_IMAGES_BUCKET, supabase } from "@/lib/supabase";

const LOCAL_KEYS = {
  cart: "marco-benucci:v5:cart",
  wishlist: "marco-benucci:v5:wishlist",
} as const;

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in private browsing modes.
  }
}

function normalizeProductStock(product: Product): Product {
  if (product.stockBySize && Object.keys(product.stockBySize).length > 0) {
    return product;
  }
  return {
    ...product,
    stockBySize: getDefaultStockForSizes(product.sizes, product.inStock),
  };
}

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

// --- Row Mappers (Postgres snake_case <-> Frontend camelCase) ---

type DbCategoryRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  featured: boolean;
  sort_order?: number;
};

type DbProductRow = {
  id: string;
  sku: string;
  name: string;
  category_slug: string;
  price: number | string;
  old_price: number | string | null;
  description: string;
  details: string[] | null;
  model_note: string | null;
  image: string;
  hover_image: string | null;
  gallery: string[] | null;
  colors: ProductColor[] | null;
  sizes: string[] | null;
  stock_by_size: Record<string, number> | null;
  featured: boolean;
  in_stock: boolean;
  created_at: string;
};

type DbProfileRow = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string | null;
  governorate: string | null;
  address: string | null;
  created_at: string;
};

type DbOrderRow = {
  id: string;
  order_number: string;
  user_id: string | null;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number | string;
  shipping_fee: number | string;
  total: number | string;
  payment_method: "cod";
  status: OrderStatus;
  created_at: string;
};

type DbReviewRow = {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  approved: boolean;
  featured: boolean;
  created_at: string;
};

function mapCategoryFromDb(row: DbCategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline ?? "",
    description: row.description ?? "",
    image: resolveAssetUrl(row.image),
    featured: Boolean(row.featured),
  };
}

function mapProductFromDb(row: DbProductRow): Product {
  const colors = Array.isArray(row.colors)
    ? row.colors.map((c) => ({
        ...c,
        image: c.image ? resolveAssetUrl(c.image) : undefined,
      }))
    : [];
  const gallery = Array.isArray(row.gallery)
    ? row.gallery.map((img) => resolveAssetUrl(img)).filter(Boolean)
    : [];
  const sizes = Array.isArray(row.sizes) ? row.sizes : ["S", "M", "L", "XL"];

  return normalizeProductStock({
    id: row.id,
    sku: row.sku,
    name: row.name,
    categorySlug: row.category_slug,
    price: Number(row.price),
    oldPrice:
      row.old_price !== null && row.old_price !== undefined ? Number(row.old_price) : undefined,
    description: row.description ?? "",
    details: Array.isArray(row.details) ? row.details : [],
    modelNote: row.model_note ?? undefined,
    image: resolveAssetUrl(row.image),
    hoverImage: row.hover_image ? resolveAssetUrl(row.hover_image) : undefined,
    gallery,
    colors,
    sizes,
    stockBySize:
      row.stock_by_size && typeof row.stock_by_size === "object" ? row.stock_by_size : undefined,
    featured: Boolean(row.featured),
    inStock: Boolean(row.in_stock),
    createdAt: row.created_at,
  });
}

function mapProductToDb(product: Product) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    category_slug: product.categorySlug,
    price: product.price,
    old_price: product.oldPrice ?? null,
    description: product.description,
    details: product.details,
    model_note: product.modelNote ?? null,
    image: serializeAssetUrl(product.image),
    hover_image: product.hoverImage ? serializeAssetUrl(product.hoverImage) : null,
    gallery: product.gallery.map((img) => serializeAssetUrl(img)),
    colors: product.colors.map((c) => ({
      ...c,
      image: c.image ? serializeAssetUrl(c.image) : undefined,
    })),
    sizes: product.sizes,
    stock_by_size: product.stockBySize ?? getDefaultStockForSizes(product.sizes, product.inStock),
    featured: product.featured,
    in_stock: product.inStock,
    created_at: product.createdAt,
  };
}

function mapProfileFromDb(row: DbProfileRow): UserAccount {
  return {
    id: row.id,
    name: row.name || row.email.split("@")[0] || "Client",
    email: row.email,
    password: "",
    role: row.role === "admin" ? "admin" : "client",
    phone: row.phone ?? undefined,
    governorate: row.governorate ?? "Tunis",
    address: row.address ?? undefined,
    createdAt: row.created_at,
  };
}

function mapOrderFromDb(row: DbOrderRow): Order {
  const items = Array.isArray(row.items)
    ? row.items.map((item) => ({
        ...item,
        price: Number(item.price),
        oldPrice:
          item.oldPrice !== undefined && item.oldPrice !== null ? Number(item.oldPrice) : undefined,
        image: resolveAssetUrl(item.image),
      }))
    : [];
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id ?? undefined,
    customer: row.customer,
    items,
    subtotal: Number(row.subtotal),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
    paymentMethod: row.payment_method ?? "cod",
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapRpcOrder(raw: Record<string, unknown>): Order {
  const rawItems = Array.isArray(raw.items) ? (raw.items as CartItem[]) : [];
  return {
    id: String(raw.id),
    orderNumber: String(raw.orderNumber),
    userId: raw.userId ? String(raw.userId) : undefined,
    customer: raw.customer as OrderCustomer,
    items: rawItems.map((item) => ({
      ...item,
      price: Number(item.price),
      oldPrice:
        item.oldPrice !== undefined && item.oldPrice !== null ? Number(item.oldPrice) : undefined,
      image: resolveAssetUrl(item.image),
    })),
    subtotal: Number(raw.subtotal),
    shippingFee: Number(raw.shippingFee),
    total: Number(raw.total),
    paymentMethod: "cod",
    status: (raw.status as OrderStatus) ?? "pending",
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

function mapReviewFromDb(row: DbReviewRow): Review {
  return {
    id: row.id,
    productId: row.product_id,
    userId: row.user_id ?? undefined,
    authorName: row.author_name,
    city: row.city,
    rating: Number(row.rating),
    title: row.title ?? "",
    comment: row.comment,
    verified: Boolean(row.verified),
    approved: Boolean(row.approved),
    featured: Boolean(row.featured),
    createdAt: row.created_at,
  };
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email ou mot de passe incorrect.";
  }
  if (lower.includes("email not confirmed")) {
    return "Veuillez d'abord confirmer votre adresse email via le lien reçu.";
  }
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "Un compte existe déjà avec cet email.";
  }
  if (lower.includes("password should be at least")) {
    return "Le mot de passe doit contenir au moins 6 caractères.";
  }
  if (lower.includes("rate limit")) {
    return "Trop de tentatives. Veuillez réessayer dans quelques instants.";
  }
  return message;
}

export type AuthResult =
  | { ok: true; user: UserAccount; notice?: string }
  | { ok: false; error: string };
export type ImportResult = { ok: true; message: string } | { ok: false; error: string };

export type StudioStoreValue = {
  // Loading / Sync state
  loadingCatalog: boolean;
  authReady: boolean;

  // Catalog
  categories: Category[];
  products: Product[];
  createCategory: (input: Omit<Category, "id" | "slug"> & { slug?: string }) => Category;
  updateCategory: (id: string, patch: Partial<Omit<Category, "id">>) => void;
  deleteCategory: (id: string) => void;
  createProduct: (input: Omit<Product, "id" | "createdAt">) => Product;
  updateProduct: (id: string, patch: Partial<Omit<Product, "id" | "createdAt">>) => void;
  deleteProduct: (id: string) => void;

  // Auth & Users
  users: UserAccount[];
  currentUser: UserAccount | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    governorate?: string;
    address?: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (
    patch: Partial<Pick<UserAccount, "name" | "phone" | "governorate" | "address">>,
  ) => Promise<void>;
  updateUserRole: (userId: string, role: UserRole) => Promise<void>;

  // Cart & Wishlist & Overlays
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartShippingFee: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickAddProduct: Product | null;
  setQuickAddProduct: (product: Product | null) => void;
  addToCart: (item: CartItem, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, color: string, size: string, delta: number) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  clearCart: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Orders
  orders: Order[];
  placeOrder: (input: {
    customer: OrderCustomer;
    items: CartItem[];
    clearCartAfter?: boolean;
  }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;

  // Reviews
  reviews: Review[];
  addReview: (input: {
    productId: string;
    authorName: string;
    city: string;
    rating: number;
    title: string;
    comment: string;
  }) => Promise<Review>;
  updateReview: (
    reviewId: string,
    patch: Partial<Pick<Review, "approved" | "featured" | "verified">>,
  ) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;

  // Newsletter
  subscribeNewsletter: (email: string) => Promise<{ ok: boolean; error?: string }>;

  // Backup & Maintenance
  bundledAssetCount: number;
  migrateBundledImagesToStorage: (
    onProgress?: (done: number, total: number) => void,
  ) => Promise<{ ok: boolean; uploaded: number; error?: string }>;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => Promise<ImportResult>;
  resetAllDemoData: () => Promise<void>;
};

const StudioStoreContext = createContext<StudioStoreValue | null>(null);

export function StudioStoreProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(() =>
    SEED_PRODUCTS.map(normalizeProductStock),
  );
  const [reviews, setReviews] = useState<Review[]>(() => SEED_REVIEWS.filter((r) => r.approved));
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readJson(LOCAL_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJson(LOCAL_KEYS.wishlist, []));

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null);

  const fetchPublicCatalog = useCallback(async () => {
    const [catRes, prodRes, revRes] = await Promise.all([
      supabase
        .from("categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    ]);

    if (!catRes.error && catRes.data) {
      setCategories((catRes.data as DbCategoryRow[]).map(mapCategoryFromDb));
    }
    if (!prodRes.error && prodRes.data) {
      setProducts((prodRes.data as DbProductRow[]).map(mapProductFromDb));
    }
    if (!revRes.error && revRes.data) {
      setReviews((revRes.data as DbReviewRow[]).map(mapReviewFromDb));
    }
    setLoadingCatalog(false);
  }, []);

  const hydrateUserSessionData = useCallback(async (userId: string) => {
    const { data: profileRow, error: profileErr } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (profileErr || !profileRow) {
      setCurrentUser(null);
      setOrders([]);
      setUsers([]);
      return null;
    }

    const mappedUser = mapProfileFromDb(profileRow as DbProfileRow);
    setCurrentUser(mappedUser);

    const [ordersRes, reviewsRes, usersRes] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      mappedUser.role === "admin"
        ? supabase.from("profiles").select("*").order("created_at", { ascending: false })
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (!ordersRes.error && ordersRes.data) {
      setOrders((ordersRes.data as DbOrderRow[]).map(mapOrderFromDb));
    }
    if (!reviewsRes.error && reviewsRes.data) {
      setReviews((reviewsRes.data as DbReviewRow[]).map(mapReviewFromDb));
    }
    if (mappedUser.role === "admin" && !usersRes.error && usersRes.data) {
      setUsers((usersRes.data as DbProfileRow[]).map(mapProfileFromDb));
    } else {
      setUsers([mappedUser]);
    }

    return mappedUser;
  }, []);

  // Initial load + auth listener
  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      await fetchPublicCatalog();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;
      if (session?.user?.id) {
        await hydrateUserSessionData(session.user.id);
      } else {
        setCurrentUser(null);
        setOrders([]);
        setUsers([]);
      }
      if (mounted) {
        setAuthReady(true);
      }
    }

    void bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user?.id) {
        void hydrateUserSessionData(session.user.id);
      } else {
        setCurrentUser(null);
        setOrders([]);
        setUsers([]);
        void fetchPublicCatalog();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchPublicCatalog, hydrateUserSessionData]);

  // Cross-tab sync for Cart & Wishlist
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === LOCAL_KEYS.cart) setCart(readJson(LOCAL_KEYS.cart, []));
      if (event.key === LOCAL_KEYS.wishlist) setWishlist(readJson(LOCAL_KEYS.wishlist, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // --- Categories CRUD ---
  const createCategory = useCallback(
    (input: Omit<Category, "id" | "slug"> & { slug?: string }) => {
      const baseSlug = slugify(input.slug?.trim() || input.name) || createId("cat");
      const next: Category = {
        id: createId("cat"),
        slug: baseSlug,
        name: input.name.trim(),
        tagline: input.tagline.trim(),
        description: input.description.trim(),
        image: input.image.trim(),
        featured: input.featured,
      };
      setCategories((prev) => [...prev, next]);

      void supabase
        .from("categories")
        .insert({
          id: next.id,
          slug: next.slug,
          name: next.name,
          tagline: next.tagline,
          description: next.description,
          image: serializeAssetUrl(next.image),
          featured: next.featured,
          sort_order: categories.length,
        })
        .then(({ error }) => {
          if (error) {
            console.error("Failed to create category:", error.message);
            void fetchPublicCatalog();
          }
        });

      return next;
    },
    [categories.length, fetchPublicCatalog],
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<Omit<Category, "id">>) => {
      const dbPatch: Record<string, unknown> = {};
      if (patch.name !== undefined) dbPatch.name = patch.name.trim();
      if (patch.slug !== undefined) dbPatch.slug = slugify(patch.slug);
      if (patch.tagline !== undefined) dbPatch.tagline = patch.tagline.trim();
      if (patch.description !== undefined) dbPatch.description = patch.description.trim();
      if (patch.image !== undefined) dbPatch.image = serializeAssetUrl(patch.image.trim());
      if (patch.featured !== undefined) dbPatch.featured = patch.featured;

      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.id !== id) return cat;
          return {
            ...cat,
            ...patch,
            name: patch.name !== undefined ? patch.name.trim() : cat.name,
            slug: patch.slug !== undefined ? slugify(patch.slug) || cat.slug : cat.slug,
          };
        }),
      );

      void supabase
        .from("categories")
        .update(dbPatch)
        .eq("id", id)
        .then(({ error }) => {
          if (error) {
            console.error("Failed to update category:", error.message);
            void fetchPublicCatalog();
          }
        });
    },
    [fetchPublicCatalog],
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      void supabase
        .from("categories")
        .delete()
        .eq("id", id)
        .then(({ error }) => {
          if (error) {
            console.error("Failed to delete category:", error.message);
            void fetchPublicCatalog();
          }
        });
    },
    [fetchPublicCatalog],
  );

  // --- Products CRUD ---
  const createProduct = useCallback(
    (input: Omit<Product, "id" | "createdAt">) => {
      const next: Product = normalizeProductStock({
        ...input,
        id: `${slugify(input.name) || "piece"}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      });
      setProducts((prev) => [next, ...prev]);

      void supabase
        .from("products")
        .insert(mapProductToDb(next))
        .then(({ error }) => {
          if (error) {
            console.error("Failed to create product:", error.message);
            void fetchPublicCatalog();
          }
        });

      return next;
    },
    [fetchPublicCatalog],
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Omit<Product, "id" | "createdAt">>) => {
      let merged: Product | null = null;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          merged = normalizeProductStock({ ...p, ...patch });
          return merged;
        }),
      );

      const dbPatch: Record<string, unknown> = {};
      if (patch.sku !== undefined) dbPatch.sku = patch.sku;
      if (patch.name !== undefined) dbPatch.name = patch.name;
      if (patch.categorySlug !== undefined) dbPatch.category_slug = patch.categorySlug;
      if (patch.price !== undefined) dbPatch.price = patch.price;
      if (patch.oldPrice !== undefined) dbPatch.old_price = patch.oldPrice ?? null;
      if (patch.description !== undefined) dbPatch.description = patch.description;
      if (patch.details !== undefined) dbPatch.details = patch.details;
      if (patch.modelNote !== undefined) dbPatch.model_note = patch.modelNote ?? null;
      if (patch.image !== undefined) dbPatch.image = serializeAssetUrl(patch.image);
      if (patch.hoverImage !== undefined)
        dbPatch.hover_image = patch.hoverImage ? serializeAssetUrl(patch.hoverImage) : null;
      if (patch.gallery !== undefined)
        dbPatch.gallery = patch.gallery.map((img) => serializeAssetUrl(img));
      if (patch.colors !== undefined) {
        dbPatch.colors = patch.colors.map((c) => ({
          ...c,
          image: c.image ? serializeAssetUrl(c.image) : undefined,
        }));
      }
      if (patch.sizes !== undefined) dbPatch.sizes = patch.sizes;
      if (patch.stockBySize !== undefined) dbPatch.stock_by_size = patch.stockBySize;
      if (patch.featured !== undefined) dbPatch.featured = patch.featured;
      if (patch.inStock !== undefined) dbPatch.in_stock = patch.inStock;

      void supabase
        .from("products")
        .update(dbPatch)
        .eq("id", id)
        .then(({ error }) => {
          if (error) {
            console.error("Failed to update product:", error.message);
            void fetchPublicCatalog();
          }
        });
    },
    [fetchPublicCatalog],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      void supabase
        .from("products")
        .delete()
        .eq("id", id)
        .then(({ error }) => {
          if (error) {
            console.error("Failed to delete product:", error.message);
            void fetchPublicCatalog();
          }
        });
    },
    [fetchPublicCatalog],
  );

  // --- Auth & Users ---
  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password) {
        return { ok: false, error: "Veuillez saisir votre email et votre mot de passe." };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (error || !data.user) {
        return {
          ok: false,
          error: translateAuthError(error?.message ?? "Email ou mot de passe incorrect."),
        };
      }

      const profile = await hydrateUserSessionData(data.user.id);
      if (!profile) {
        return {
          ok: false,
          error: "Profil utilisateur introuvable. Veuillez réessayer.",
        };
      }

      return { ok: true, user: profile };
    },
    [hydrateUserSessionData],
  );

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      governorate?: string;
      address?: string;
    }): Promise<AuthResult> => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || input.password.length < 6) {
        return {
          ok: false,
          error: "Veuillez renseigner un nom, un email valide et un mot de passe (6+ caractères).",
        };
      }

      const { data, error } = await supabase.auth.signUp({
        email: normalized,
        password: input.password,
        options: {
          data: {
            name: input.name.trim(),
            phone: input.phone?.trim() || "",
            governorate: input.governorate?.trim() || "Tunis",
            address: input.address?.trim() || "",
          },
        },
      });

      if (error || !data.user) {
        return {
          ok: false,
          error: translateAuthError(error?.message ?? "Impossible de créer le compte."),
        };
      }

      // If email confirmation is required by Supabase Auth settings, session will be null
      if (!data.session) {
        const pendingUser: UserAccount = {
          id: data.user.id,
          name: input.name.trim(),
          email: normalized,
          password: "",
          role: "client",
          phone: input.phone?.trim() || undefined,
          governorate: input.governorate?.trim() || "Tunis",
          address: input.address?.trim() || undefined,
          createdAt: new Date().toISOString(),
        };
        return {
          ok: true,
          user: pendingUser,
          notice:
            "Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse avant de vous connecter.",
        };
      }

      const profile = await hydrateUserSessionData(data.user.id);
      if (!profile) {
        return {
          ok: false,
          error: "Compte créé, mais impossible de charger votre profil.",
        };
      }

      return { ok: true, user: profile };
    },
    [hydrateUserSessionData],
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setOrders([]);
    setUsers([]);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<UserAccount, "name" | "phone" | "governorate" | "address">>) => {
      if (!currentUser) return;
      const nextName =
        patch.name !== undefined ? patch.name.trim() || currentUser.name : currentUser.name;
      const nextPhone =
        patch.phone !== undefined ? patch.phone.trim() || null : (currentUser.phone ?? null);
      const nextGov =
        patch.governorate !== undefined ? patch.governorate : (currentUser.governorate ?? "Tunis");
      const nextAddr =
        patch.address !== undefined ? patch.address.trim() || null : (currentUser.address ?? null);

      const { error } = await supabase
        .from("profiles")
        .update({
          name: nextName,
          phone: nextPhone,
          governorate: nextGov,
          address: nextAddr,
        })
        .eq("id", currentUser.id);

      if (error) {
        console.error("Failed to update profile:", error.message);
        return;
      }

      const updatedUser: UserAccount = {
        ...currentUser,
        name: nextName,
        phone: nextPhone ?? undefined,
        governorate: nextGov,
        address: nextAddr ?? undefined,
      };
      setCurrentUser(updatedUser);
      setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    },
    [currentUser],
  );

  const updateUserRole = useCallback(
    async (userId: string, role: UserRole) => {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
      const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
      if (error) {
        console.error("Failed to update user role:", error.message);
        if (currentUser) {
          await hydrateUserSessionData(currentUser.id);
        }
      }
    },
    [currentUser, hydrateUserSessionData],
  );

  // --- Cart & Wishlist (localStorage for instant guest experience) ---
  const addToCart = useCallback((item: CartItem, openDrawer = true) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.color === item.color && c.size === item.size,
      );
      const updated =
        idx >= 0
          ? prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + item.quantity } : c))
          : [item, ...prev];
      writeJson(LOCAL_KEYS.cart, updated);
      return updated;
    });
    if (openDrawer) {
      setCartOpen(true);
    }
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, color: string, size: string, delta: number) => {
      setCart((prev) => {
        const updated = prev
          .map((c) => {
            if (c.productId === productId && c.color === color && c.size === size) {
              return { ...c, quantity: c.quantity + delta };
            }
            return c;
          })
          .filter((c) => c.quantity > 0);
        writeJson(LOCAL_KEYS.cart, updated);
        return updated;
      });
    },
    [],
  );

  const removeFromCart = useCallback((productId: string, color: string, size: string) => {
    setCart((prev) => {
      const updated = prev.filter(
        (c) => !(c.productId === productId && c.color === color && c.size === size),
      );
      writeJson(LOCAL_KEYS.cart, updated);
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    writeJson(LOCAL_KEYS.cart, []);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      const updated = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [productId, ...prev];
      writeJson(LOCAL_KEYS.wishlist, updated);
      return updated;
    });
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  // --- Orders (server-side atomic COD RPC with stock deduction) ---
  const placeOrder = useCallback(
    async (input: { customer: OrderCustomer; items: CartItem[]; clearCartAfter?: boolean }) => {
      const payloadCustomer: OrderCustomer = {
        fullName: input.customer.fullName.trim(),
        phone: input.customer.phone.trim(),
        email: input.customer.email?.trim() || currentUser?.email,
        governorate: input.customer.governorate,
        address: input.customer.address.trim(),
        notes: input.customer.notes?.trim() || undefined,
      };
      const payloadItems = input.items.map((item) => ({
        ...item,
        image: serializeAssetUrl(item.image),
      }));

      const { data, error } = await supabase.rpc("place_cod_order", {
        p_customer: payloadCustomer,
        p_items: payloadItems,
      });

      if (error || !data) {
        throw new Error(error?.message || "Impossible d'enregistrer la commande.");
      }

      const createdOrder = mapRpcOrder(data as Record<string, unknown>);

      if (currentUser) {
        setOrders((prev) => [createdOrder, ...prev]);
      }

      // Refresh products to reflect server-deducted per-size stock
      void fetchPublicCatalog();

      if (input.clearCartAfter) {
        setCart([]);
        writeJson(LOCAL_KEYS.cart, []);
      }

      return createdOrder;
    },
    [currentUser, fetchPublicCatalog],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) {
        console.error("Failed to update order status:", error.message);
        if (currentUser) {
          await hydrateUserSessionData(currentUser.id);
        }
      }
    },
    [currentUser, hydrateUserSessionData],
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      const { error } = await supabase.from("orders").delete().eq("id", orderId);
      if (error) {
        console.error("Failed to delete order:", error.message);
        if (currentUser) {
          await hydrateUserSessionData(currentUser.id);
        }
      }
    },
    [currentUser, hydrateUserSessionData],
  );

  // --- Reviews CRUD ---
  const addReview = useCallback(
    async (input: {
      productId: string;
      authorName: string;
      city: string;
      rating: number;
      title: string;
      comment: string;
    }) => {
      const reviewId = createId("rev");
      const { data, error } = await supabase
        .from("reviews")
        .insert({
          id: reviewId,
          product_id: input.productId,
          user_id: currentUser?.id ?? null,
          author_name: input.authorName.trim(),
          city: input.city.trim() || "Tunis",
          rating: Math.min(5, Math.max(1, Math.round(input.rating))),
          title: input.title.trim(),
          comment: input.comment.trim(),
        })
        .select("*")
        .single();

      if (error || !data) {
        throw new Error(error?.message || "Impossible d'envoyer votre avis.");
      }

      const created = mapReviewFromDb(data as DbReviewRow);
      setReviews((prev) => [created, ...prev]);
      return created;
    },
    [currentUser],
  );

  const updateReview = useCallback(
    async (
      reviewId: string,
      patch: Partial<Pick<Review, "approved" | "featured" | "verified">>,
    ) => {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, ...patch } : r)));
      const { error } = await supabase.from("reviews").update(patch).eq("id", reviewId);
      if (error) {
        console.error("Failed to update review:", error.message);
        void fetchPublicCatalog();
      }
    },
    [fetchPublicCatalog],
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
      if (error) {
        console.error("Failed to delete review:", error.message);
        void fetchPublicCatalog();
      }
    },
    [fetchPublicCatalog],
  );

  // --- Newsletter ---
  const subscribeNewsletter = useCallback(async (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      return { ok: false, error: "Veuillez saisir votre adresse email." };
    }
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: normalized });
    if (error) {
      // Unique constraint (already subscribed) still counts as confirmed UX
      if (error.code === "23505") {
        return { ok: true };
      }
      return { ok: false, error: "Impossible d'enregistrer votre inscription." };
    }
    return { ok: true };
  }, []);

  // --- Bundled Image Migration to Supabase Storage ---
  const bundledAssetKeys = useMemo(() => {
    const keys = new Set<string>();
    const collect = (url?: string | null) => {
      const k = getBundledAssetKey(url);
      if (k) keys.add(k);
    };

    for (const c of categories) collect(c.image);
    for (const p of products) {
      collect(p.image);
      collect(p.hoverImage);
      for (const g of p.gallery) collect(g);
      for (const col of p.colors) collect(col.image);
    }
    for (const o of orders) {
      for (const item of o.items) collect(item.image);
    }
    return Array.from(keys);
  }, [categories, products, orders]);

  const migrateBundledImagesToStorage = useCallback(
    async (
      onProgress?: (done: number, total: number) => void,
    ): Promise<{ ok: boolean; uploaded: number; error?: string }> => {
      const keys = [...bundledAssetKeys];
      if (keys.length === 0) {
        return { ok: true, uploaded: 0 };
      }

      const uploadedUrlByKey = new Map<string, string>();
      let done = 0;

      for (const key of keys) {
        const localUrl = BUNDLED_ASSETS[key];
        if (!localUrl) continue;

        try {
          const response = await fetch(localUrl);
          if (!response.ok) {
            return {
              ok: false,
              uploaded: done,
              error: `Impossible de lire l'image locale (${key}).`,
            };
          }
          const blob = await response.blob();
          const storagePath = `seed/${key}.jpg`;

          const { error: uploadError } = await supabase.storage
            .from(CATALOG_IMAGES_BUCKET)
            .upload(storagePath, blob, {
              contentType: blob.type || "image/jpeg",
              cacheControl: "31536000",
              upsert: true,
            });

          if (uploadError) {
            return {
              ok: false,
              uploaded: done,
              error: uploadError.message,
            };
          }

          const { data } = supabase.storage.from(CATALOG_IMAGES_BUCKET).getPublicUrl(storagePath);
          uploadedUrlByKey.set(key, data.publicUrl);
          done += 1;
          onProgress?.(done, keys.length);
        } catch (err) {
          return {
            ok: false,
            uploaded: done,
            error: err instanceof Error ? err.message : "Erreur réseau pendant le transfert.",
          };
        }
      }

      const replaceUrl = (url?: string | null): string => {
        const key = getBundledAssetKey(url);
        if (key && uploadedUrlByKey.has(key)) {
          return uploadedUrlByKey.get(key)!;
        }
        return serializeAssetUrl(url);
      };

      for (const cat of categories) {
        if (!getBundledAssetKey(cat.image)) continue;
        const { error } = await supabase
          .from("categories")
          .update({ image: replaceUrl(cat.image) })
          .eq("id", cat.id);
        if (error) return { ok: false, uploaded: done, error: error.message };
      }

      for (const prod of products) {
        const hasBundled =
          Boolean(getBundledAssetKey(prod.image)) ||
          Boolean(getBundledAssetKey(prod.hoverImage)) ||
          prod.gallery.some((g) => Boolean(getBundledAssetKey(g))) ||
          prod.colors.some((c) => Boolean(getBundledAssetKey(c.image)));
        if (!hasBundled) continue;

        const { error } = await supabase
          .from("products")
          .update({
            image: replaceUrl(prod.image),
            hover_image: prod.hoverImage ? replaceUrl(prod.hoverImage) : null,
            gallery: prod.gallery.map((g) => replaceUrl(g)),
            colors: prod.colors.map((c) => ({
              ...c,
              image: c.image ? replaceUrl(c.image) : undefined,
            })),
          })
          .eq("id", prod.id);
        if (error) return { ok: false, uploaded: done, error: error.message };
      }

      for (const ord of orders) {
        const hasBundled = ord.items.some((item) => Boolean(getBundledAssetKey(item.image)));
        if (!hasBundled) continue;

        const { error } = await supabase
          .from("orders")
          .update({
            items: ord.items.map((item) => ({
              ...item,
              image: replaceUrl(item.image),
            })),
          })
          .eq("id", ord.id);
        if (error) return { ok: false, uploaded: done, error: error.message };
      }

      await fetchPublicCatalog();
      if (currentUser) {
        await hydrateUserSessionData(currentUser.id);
      }
      return { ok: true, uploaded: done };
    },
    [
      bundledAssetKeys,
      categories,
      products,
      orders,
      currentUser,
      fetchPublicCatalog,
      hydrateUserSessionData,
    ],
  );

  // --- Backup & Maintenance ---
  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 5,
        source: "supabase",
        exportedAt: new Date().toISOString(),
        categories,
        products,
        orders,
        reviews,
        users,
      },
      null,
      2,
    );
  }, [categories, products, orders, reviews, users]);

  const importBackupJson = useCallback(
    async (rawJson: string): Promise<ImportResult> => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<{
          categories: Category[];
          products: Product[];
        }>;

        if (!parsed || typeof parsed !== "object") {
          return { ok: false, error: "Format JSON invalide." };
        }

        let importedParts = 0;
        if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
          const rows = parsed.categories.map((c, idx) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            tagline: c.tagline,
            description: c.description,
            image: serializeAssetUrl(c.image),
            featured: c.featured,
            sort_order: idx,
          }));
          const { error } = await supabase.from("categories").upsert(rows, { onConflict: "id" });
          if (error) return { ok: false, error: error.message };
          importedParts++;
        }

        if (Array.isArray(parsed.products) && parsed.products.length > 0) {
          const rows = parsed.products.map((p) => mapProductToDb(normalizeProductStock(p)));
          const { error } = await supabase.from("products").upsert(rows, { onConflict: "id" });
          if (error) return { ok: false, error: error.message };
          importedParts++;
        }

        if (importedParts === 0) {
          return {
            ok: false,
            error: "Aucune collection compatible (catégories/produits) trouvée dans ce JSON.",
          };
        }

        await fetchPublicCatalog();
        return {
          ok: true,
          message: `Catalogue synchronisé dans Supabase (${importedParts} tables mises à jour).`,
        };
      } catch {
        return { ok: false, error: "Impossible de lire le fichier JSON." };
      }
    },
    [fetchPublicCatalog],
  );

  const resetAllDemoData = useCallback(async () => {
    setCart([]);
    setWishlist([]);
    writeJson(LOCAL_KEYS.cart, []);
    writeJson(LOCAL_KEYS.wishlist, []);
    await fetchPublicCatalog();
    if (currentUser) {
      await hydrateUserSessionData(currentUser.id);
    }
  }, [currentUser, fetchPublicCatalog, hydrateUserSessionData]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );
  const cartShippingFee =
    cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD_DT ? 0 : SHIPPING_FEE_DT;
  const cartTotal = cartSubtotal + cartShippingFee;

  const value = useMemo<StudioStoreValue>(
    () => ({
      loadingCatalog,
      authReady,
      categories,
      products,
      createCategory,
      updateCategory,
      deleteCategory,
      createProduct,
      updateProduct,
      deleteProduct,
      users,
      currentUser,
      login,
      register,
      logout,
      updateProfile,
      updateUserRole,
      cart,
      cartCount,
      cartSubtotal,
      cartShippingFee,
      cartTotal,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      quickAddProduct,
      setQuickAddProduct,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      placeOrder,
      updateOrderStatus,
      deleteOrder,
      reviews,
      addReview,
      updateReview,
      deleteReview,
      subscribeNewsletter,
      bundledAssetCount: bundledAssetKeys.length,
      migrateBundledImagesToStorage,
      exportBackupJson,
      importBackupJson,
      resetAllDemoData,
    }),
    [
      loadingCatalog,
      authReady,
      categories,
      products,
      createCategory,
      updateCategory,
      deleteCategory,
      createProduct,
      updateProduct,
      deleteProduct,
      users,
      currentUser,
      login,
      register,
      logout,
      updateProfile,
      updateUserRole,
      cart,
      cartCount,
      cartSubtotal,
      cartShippingFee,
      cartTotal,
      cartOpen,
      searchOpen,
      quickAddProduct,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      orders,
      placeOrder,
      updateOrderStatus,
      deleteOrder,
      reviews,
      addReview,
      updateReview,
      deleteReview,
      subscribeNewsletter,
      bundledAssetKeys.length,
      migrateBundledImagesToStorage,
      exportBackupJson,
      importBackupJson,
      resetAllDemoData,
    ],
  );

  return <StudioStoreContext.Provider value={value}>{children}</StudioStoreContext.Provider>;
}

export function useStudioStore() {
  const ctx = useContext(StudioStoreContext);
  if (!ctx) {
    throw new Error("useStudioStore must be used inside StudioStoreProvider");
  }
  return ctx;
}
