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
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_USERS,
  getDefaultStockForSizes,
  type CartItem,
  type Category,
  type Order,
  type OrderCustomer,
  type OrderStatus,
  type Product,
  type Review,
  type UserAccount,
  type UserRole,
} from "@/data/seed";
import { FREE_SHIPPING_THRESHOLD_DT, SHIPPING_FEE_DT, slugify } from "@/data/tunisia";

const KEYS = {
  categories: "marco-benucci:v4:categories",
  products: "marco-benucci:v4:products",
  users: "marco-benucci:v4:users",
  sessionUserId: "marco-benucci:v4:session-user",
  orders: "marco-benucci:v4:orders",
  reviews: "marco-benucci:v4:reviews",
  cart: "marco-benucci:v4:cart",
  wishlist: "marco-benucci:v4:wishlist",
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

function createOrderNumber(existingCount: number) {
  const year = new Date().getFullYear();
  const seq = 1070 + existingCount + Math.floor(Math.random() * 10);
  return `MB-${year}-${seq}`;
}

export type AuthResult = { ok: true; user: UserAccount } | { ok: false; error: string };
export type ImportResult = { ok: true; message: string } | { ok: false; error: string };

export type StudioStoreValue = {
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
  login: (email: string, password: string) => AuthResult;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    governorate?: string;
    address?: string;
  }) => AuthResult;
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<UserAccount, "name" | "phone" | "governorate" | "address">>,
  ) => void;
  updateUserRole: (userId: string, role: UserRole) => void;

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
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;

  // Reviews
  reviews: Review[];
  addReview: (input: {
    productId: string;
    authorName: string;
    city: string;
    rating: number;
    title: string;
    comment: string;
  }) => Review;
  updateReview: (
    reviewId: string,
    patch: Partial<Pick<Review, "approved" | "featured" | "verified">>,
  ) => void;
  deleteReview: (reviewId: string) => void;

  // Backup & Maintenance
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => ImportResult;
  resetAllDemoData: () => void;
};

const StudioStoreContext = createContext<StudioStoreValue | null>(null);

export function StudioStoreProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(() =>
    readJson(KEYS.categories, SEED_CATEGORIES),
  );
  const [products, setProducts] = useState<Product[]>(() =>
    readJson(KEYS.products, SEED_PRODUCTS).map(normalizeProductStock),
  );
  const [users, setUsers] = useState<UserAccount[]>(() => readJson(KEYS.users, SEED_USERS));
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    readJson<string | null>(KEYS.sessionUserId, null),
  );
  const [orders, setOrders] = useState<Order[]>(() => readJson(KEYS.orders, SEED_ORDERS));
  const [reviews, setReviews] = useState<Review[]>(() => readJson(KEYS.reviews, SEED_REVIEWS));
  const [cart, setCart] = useState<CartItem[]>(() => readJson(KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJson(KEYS.wishlist, []));

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEYS.categories) setCategories(readJson(KEYS.categories, SEED_CATEGORIES));
      if (event.key === KEYS.products)
        setProducts(readJson(KEYS.products, SEED_PRODUCTS).map(normalizeProductStock));
      if (event.key === KEYS.users) setUsers(readJson(KEYS.users, SEED_USERS));
      if (event.key === KEYS.sessionUserId)
        setSessionUserId(readJson<string | null>(KEYS.sessionUserId, null));
      if (event.key === KEYS.orders) setOrders(readJson(KEYS.orders, SEED_ORDERS));
      if (event.key === KEYS.reviews) setReviews(readJson(KEYS.reviews, SEED_REVIEWS));
      if (event.key === KEYS.cart) setCart(readJson(KEYS.cart, []));
      if (event.key === KEYS.wishlist) setWishlist(readJson(KEYS.wishlist, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId],
  );

  // Categories CRUD
  const createCategory = useCallback((input: Omit<Category, "id" | "slug"> & { slug?: string }) => {
    const baseSlug = slugify(input.slug?.trim() || input.name);
    const next: Category = {
      id: createId("cat"),
      slug: baseSlug || createId("cat"),
      name: input.name.trim(),
      tagline: input.tagline.trim(),
      description: input.description.trim(),
      image: input.image.trim(),
      featured: input.featured,
    };
    setCategories((prev) => {
      const updated = [...prev, next];
      writeJson(KEYS.categories, updated);
      return updated;
    });
    return next;
  }, []);

  const updateCategory = useCallback((id: string, patch: Partial<Omit<Category, "id">>) => {
    setCategories((prev) => {
      const updated = prev.map((cat) => {
        if (cat.id !== id) return cat;
        const nextName = patch.name !== undefined ? patch.name.trim() : cat.name;
        const nextSlug = patch.slug !== undefined ? slugify(patch.slug) || cat.slug : cat.slug;
        return {
          ...cat,
          ...patch,
          name: nextName,
          slug: nextSlug,
        };
      });
      writeJson(KEYS.categories, updated);
      return updated;
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      writeJson(KEYS.categories, updated);
      return updated;
    });
  }, []);

  // Products CRUD
  const createProduct = useCallback((input: Omit<Product, "id" | "createdAt">) => {
    const next: Product = normalizeProductStock({
      ...input,
      id: `${slugify(input.name) || "piece"}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    });
    setProducts((prev) => {
      const updated = [next, ...prev];
      writeJson(KEYS.products, updated);
      return updated;
    });
    return next;
  }, []);

  const updateProduct = useCallback(
    (id: string, patch: Partial<Omit<Product, "id" | "createdAt">>) => {
      setProducts((prev) => {
        const updated = prev.map((p) =>
          p.id === id ? normalizeProductStock({ ...p, ...patch }) : p,
        );
        writeJson(KEYS.products, updated);
        return updated;
      });
    },
    [],
  );

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      writeJson(KEYS.products, updated);
      return updated;
    });
  }, []);

  // Auth & Users
  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalized = email.trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === normalized);
      if (!found || found.password !== password) {
        return { ok: false, error: "Email ou mot de passe incorrect." };
      }
      setSessionUserId(found.id);
      writeJson(KEYS.sessionUserId, found.id);
      return { ok: true, user: found };
    },
    [users],
  );

  const register = useCallback(
    (input: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      governorate?: string;
      address?: string;
    }): AuthResult => {
      const normalized = input.email.trim().toLowerCase();
      if (!input.name.trim() || !normalized || input.password.length < 4) {
        return {
          ok: false,
          error: "Veuillez renseigner un nom, un email valide et un mot de passe (4+ caractères).",
        };
      }
      if (users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: "Un compte existe déjà avec cet email." };
      }
      const nextUser: UserAccount = {
        id: createId("usr"),
        name: input.name.trim(),
        email: normalized,
        password: input.password,
        role: "client",
        phone: input.phone?.trim() || undefined,
        governorate: input.governorate?.trim() || "Tunis",
        address: input.address?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => {
        const updated = [nextUser, ...prev];
        writeJson(KEYS.users, updated);
        return updated;
      });
      setSessionUserId(nextUser.id);
      writeJson(KEYS.sessionUserId, nextUser.id);
      return { ok: true, user: nextUser };
    },
    [users],
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    writeJson(KEYS.sessionUserId, null);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserAccount, "name" | "phone" | "governorate" | "address">>) => {
      if (!sessionUserId) return;
      setUsers((prev) => {
        const updated = prev.map((u) =>
          u.id === sessionUserId
            ? {
                ...u,
                name: patch.name !== undefined ? patch.name.trim() || u.name : u.name,
                phone: patch.phone !== undefined ? patch.phone.trim() : u.phone,
                governorate: patch.governorate !== undefined ? patch.governorate : u.governorate,
                address: patch.address !== undefined ? patch.address.trim() : u.address,
              }
            : u,
        );
        writeJson(KEYS.users, updated);
        return updated;
      });
    },
    [sessionUserId],
  );

  const updateUserRole = useCallback((userId: string, role: UserRole) => {
    setUsers((prev) => {
      const updated = prev.map((u) => (u.id === userId ? { ...u, role } : u));
      writeJson(KEYS.users, updated);
      return updated;
    });
  }, []);

  // Cart & Wishlist
  const addToCart = useCallback((item: CartItem, openDrawer = true) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.color === item.color && c.size === item.size,
      );
      const updated =
        idx >= 0
          ? prev.map((c, i) => (i === idx ? { ...c, quantity: c.quantity + item.quantity } : c))
          : [item, ...prev];
      writeJson(KEYS.cart, updated);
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
        writeJson(KEYS.cart, updated);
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
      writeJson(KEYS.cart, updated);
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    writeJson(KEYS.cart, []);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      const updated = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [productId, ...prev];
      writeJson(KEYS.wishlist, updated);
      return updated;
    });
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  // Orders (with automatic per-size stock deduction)
  const placeOrder = useCallback(
    (input: { customer: OrderCustomer; items: CartItem[]; clearCartAfter?: boolean }) => {
      const subtotal = input.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD_DT ? 0 : SHIPPING_FEE_DT;
      const order: Order = {
        id: createId("ord"),
        orderNumber: createOrderNumber(orders.length),
        userId: currentUser?.id,
        customer: {
          fullName: input.customer.fullName.trim(),
          phone: input.customer.phone.trim(),
          email: input.customer.email?.trim() || currentUser?.email,
          governorate: input.customer.governorate,
          address: input.customer.address.trim(),
          notes: input.customer.notes?.trim() || undefined,
        },
        items: input.items.map((item) => ({ ...item })),
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        paymentMethod: "cod",
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => {
        const updated = [order, ...prev];
        writeJson(KEYS.orders, updated);
        return updated;
      });

      // Deduct per-size stock automatically
      setProducts((prev) => {
        const updated = prev.map((prod) => {
          const orderedForProd = input.items.filter((i) => i.productId === prod.id);
          if (orderedForProd.length === 0) return prod;

          const baseStock =
            prod.stockBySize && Object.keys(prod.stockBySize).length > 0
              ? { ...prod.stockBySize }
              : getDefaultStockForSizes(prod.sizes, prod.inStock);

          for (const ordered of orderedForProd) {
            const current = baseStock[ordered.size] ?? 0;
            baseStock[ordered.size] = Math.max(0, current - ordered.quantity);
          }

          const totalRemaining = prod.sizes.reduce((sum, s) => sum + (baseStock[s] ?? 0), 0);
          return {
            ...prod,
            stockBySize: baseStock,
            inStock: totalRemaining > 0,
          };
        });
        writeJson(KEYS.products, updated);
        return updated;
      });

      if (input.clearCartAfter) {
        setCart([]);
        writeJson(KEYS.cart, []);
      }

      return order;
    },
    [currentUser, orders.length],
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => {
      const updated = prev.map((o) => (o.id === orderId ? { ...o, status } : o));
      writeJson(KEYS.orders, updated);
      return updated;
    });
  }, []);

  const deleteOrder = useCallback((orderId: string) => {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      writeJson(KEYS.orders, updated);
      return updated;
    });
  }, []);

  // Reviews CRUD
  const addReview = useCallback(
    (input: {
      productId: string;
      authorName: string;
      city: string;
      rating: number;
      title: string;
      comment: string;
    }) => {
      const hasOrderedProduct = Boolean(
        currentUser &&
        orders.some(
          (o) =>
            (o.userId === currentUser.id ||
              o.customer.email?.toLowerCase() === currentUser.email.toLowerCase()) &&
            o.items.some((i) => i.productId === input.productId),
        ),
      );

      const next: Review = {
        id: createId("rev"),
        productId: input.productId,
        userId: currentUser?.id,
        authorName: input.authorName.trim(),
        city: input.city.trim() || "Tunis",
        rating: Math.min(5, Math.max(1, Math.round(input.rating))),
        title: input.title.trim(),
        comment: input.comment.trim(),
        verified: hasOrderedProduct,
        approved: true,
        featured: false,
        createdAt: new Date().toISOString(),
      };

      setReviews((prev) => {
        const updated = [next, ...prev];
        writeJson(KEYS.reviews, updated);
        return updated;
      });
      return next;
    },
    [currentUser, orders],
  );

  const updateReview = useCallback(
    (reviewId: string, patch: Partial<Pick<Review, "approved" | "featured" | "verified">>) => {
      setReviews((prev) => {
        const updated = prev.map((r) => (r.id === reviewId ? { ...r, ...patch } : r));
        writeJson(KEYS.reviews, updated);
        return updated;
      });
    },
    [],
  );

  const deleteReview = useCallback((reviewId: string) => {
    setReviews((prev) => {
      const updated = prev.filter((r) => r.id !== reviewId);
      writeJson(KEYS.reviews, updated);
      return updated;
    });
  }, []);

  // Backup & Maintenance
  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 4,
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

  const importBackupJson = useCallback((rawJson: string): ImportResult => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<{
        categories: Category[];
        products: Product[];
        orders: Order[];
        reviews: Review[];
        users: UserAccount[];
      }>;

      if (!parsed || typeof parsed !== "object") {
        return { ok: false, error: "Format JSON invalide." };
      }

      let importedParts = 0;
      if (Array.isArray(parsed.categories)) {
        setCategories(parsed.categories);
        writeJson(KEYS.categories, parsed.categories);
        importedParts++;
      }
      if (Array.isArray(parsed.products)) {
        const normalized = parsed.products.map(normalizeProductStock);
        setProducts(normalized);
        writeJson(KEYS.products, normalized);
        importedParts++;
      }
      if (Array.isArray(parsed.orders)) {
        setOrders(parsed.orders);
        writeJson(KEYS.orders, parsed.orders);
        importedParts++;
      }
      if (Array.isArray(parsed.reviews)) {
        setReviews(parsed.reviews);
        writeJson(KEYS.reviews, parsed.reviews);
        importedParts++;
      }
      if (Array.isArray(parsed.users)) {
        setUsers(parsed.users);
        writeJson(KEYS.users, parsed.users);
        importedParts++;
      }

      if (importedParts === 0) {
        return { ok: false, error: "Aucune collection reconnue dans ce fichier JSON." };
      }

      return { ok: true, message: `Sauvegarde restaurée (${importedParts} tables mises à jour).` };
    } catch {
      return { ok: false, error: "Impossible de lire le fichier JSON." };
    }
  }, []);

  const resetAllDemoData = useCallback(() => {
    const normalizedProducts = SEED_PRODUCTS.map(normalizeProductStock);
    setCategories(SEED_CATEGORIES);
    setProducts(normalizedProducts);
    setUsers(SEED_USERS);
    setOrders(SEED_ORDERS);
    setReviews(SEED_REVIEWS);
    setCart([]);
    setWishlist([]);
    writeJson(KEYS.categories, SEED_CATEGORIES);
    writeJson(KEYS.products, normalizedProducts);
    writeJson(KEYS.users, SEED_USERS);
    writeJson(KEYS.orders, SEED_ORDERS);
    writeJson(KEYS.reviews, SEED_REVIEWS);
    writeJson(KEYS.cart, []);
    writeJson(KEYS.wishlist, []);
  }, []);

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
      exportBackupJson,
      importBackupJson,
      resetAllDemoData,
    }),
    [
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
