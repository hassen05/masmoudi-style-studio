import { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  CloudUpload,
  Download,
  FolderTree,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Package,
  Printer,
  RotateCcw,
  Shield,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

import { AdminCategoriesTab } from "@/components/admin/categories-tab";
import { AdminProductsTab } from "@/components/admin/products-tab";
import { AdminReviewsTab } from "@/components/admin/reviews-tab";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ORDER_STATUS_META, type OrderStatus } from "@/data/seed";
import { formatDT } from "@/data/tunisia";
import { downloadJsonFile, downloadOrdersCsv, printDeliverySlip } from "@/lib/admin-exports";
import { useStudioStore } from "@/lib/store";
import { usePageMeta } from "@/lib/use-page-meta";

type AdminTab = "overview" | "orders" | "products" | "categories" | "reviews" | "users";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminPage() {
  usePageMeta({
    title: "Admin Studio — Marco Benucci",
    description:
      "Tableau de bord administrateur Marco Benucci : commandes COD, produits, catégories, avis et utilisateurs.",
  });

  const {
    currentUser,
    login,
    orders,
    updateOrderStatus,
    deleteOrder,
    products,
    categories,
    reviews,
    users,
    updateUserRole,
    bundledAssetCount,
    migrateBundledImagesToStorage,
    exportBackupJson,
    importBackupJson,
    resetAllDemoData,
  } = useStudioStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | "all">("all");
  const [orderQuery, setOrderQuery] = useState("");
  const [backupNotice, setBackupNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [migratingImages, setMigratingImages] = useState(false);
  const [migrationProgress, setMigrationProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [migrationNotice, setMigrationNotice] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const backupInputRef = useRef<HTMLInputElement>(null);

  // Clean admin gate (no pre-filled credentials exposed)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const isAdmin = currentUser?.role === "admin";

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    const pendingReviews = reviews.filter((r) => !r.approved).length;
    return {
      revenue,
      totalOrders: orders.length,
      pendingCount,
      productsCount: products.length,
      categoriesCount: categories.length,
      reviewsCount: reviews.length,
      pendingReviews,
      usersCount: users.length,
    };
  }, [orders, products.length, categories.length, reviews, users.length]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== "all" && o.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.governorate.toLowerCase().includes(q)
      );
    });
  }, [orders, orderStatusFilter, orderQuery]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await login(email, password);
    if (!res.ok) {
      setLoginError(res.error);
      return;
    }
    if (res.user.role !== "admin") {
      setLoginError("Ce compte n'a pas les droits administrateur.");
      return;
    }
  }

  async function handleMigrateImages() {
    setMigratingImages(true);
    setMigrationNotice(null);
    setMigrationProgress({ done: 0, total: bundledAssetCount });
    try {
      const res = await migrateBundledImagesToStorage((done, total) => {
        setMigrationProgress({ done, total });
      });
      if (res.ok) {
        setMigrationNotice({
          ok: true,
          text: `${res.uploaded} image(s) transférée(s) vers Supabase Storage (catalog-images).`,
        });
      } else {
        setMigrationNotice({
          ok: false,
          text: res.error || "Erreur lors de la migration vers Supabase Storage.",
        });
      }
    } finally {
      setMigratingImages(false);
      setMigrationProgress(null);
    }
  }

  function handleExportBackup() {
    const json = exportBackupJson();
    downloadJsonFile(`marco-benucci-backup-${new Date().toISOString().slice(0, 10)}.json`, json);
    setBackupNotice({ ok: true, text: "Sauvegarde JSON téléchargée." });
    window.setTimeout(() => setBackupNotice(null), 4000);
  }

  async function handleImportBackup(file: File | undefined) {
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importBackupJson(text);
      if (res.ok) {
        setBackupNotice({ ok: true, text: res.message });
      } else {
        setBackupNotice({ ok: false, text: res.error });
      }
    } catch {
      setBackupNotice({ ok: false, text: "Impossible de lire le fichier sélectionné." });
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      <section className="flex-1 px-6 md:px-12 py-10 md:py-14">
        <div className="mx-auto max-w-7xl">
          {!isAdmin ? (
            /* Role-protected Admin Gate */
            <div className="mx-auto max-w-md border border-border/80 bg-secondary/30 p-7 md:p-9 space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center border border-accent/50 bg-accent/15 text-accent">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <p className="eyebrow text-accent">— Accès restreint</p>
                  <h1 className="font-display text-3xl leading-none mt-1">Administration</h1>
                </div>
              </div>

              <p className="text-sm text-foreground/70 leading-relaxed">
                {currentUser
                  ? `Vous êtes connecté en tant que client (${currentUser.email}). Connectez-vous avec un compte administrateur pour accéder à cet espace.`
                  : "Veuillez vous authentifier avec un compte administrateur pour gérer la boutique."}
              </p>

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="eyebrow text-[10px] text-muted-foreground">Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@domaine.tn"
                    className="w-full border border-border/80 bg-background/80 px-4 py-3 text-sm outline-none focus:border-foreground"
                    required
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="eyebrow text-[10px] text-muted-foreground">Mot de passe</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full border border-border/80 bg-background/80 px-4 py-3 text-sm outline-none focus:border-foreground"
                    required
                  />
                </label>

                {loginError ? <p className="text-xs text-red-300">{loginError}</p> : null}

                <button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
                >
                  Se connecter
                </button>
              </form>
            </div>
          ) : (
            /* Full Admin Studio */
            <div className="space-y-8">
              {/* Top header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/70 pb-7">
                <div>
                  <p className="eyebrow text-accent">— Studio de Gestion</p>
                  <h1 className="font-display text-5xl md:text-6xl mt-2">Administration Maison</h1>
                  <p className="mt-2 text-sm text-foreground/65">
                    Commandes COD, catalogue produits, stocks par taille, catégories, avis clients
                    et sauvegardes JSON.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void resetAllDemoData()}
                  className="inline-flex items-center gap-2 border border-border/80 px-4 py-2.5 eyebrow text-[10px] text-foreground/75 hover:border-foreground hover:text-foreground transition self-start md:self-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Actualiser Supabase</span>
                </button>
              </div>

              {/* Tab navigation */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "overview", label: "Aperçu", icon: LayoutDashboard },
                    { id: "orders", label: `Commandes (${orders.length})`, icon: Package },
                    { id: "products", label: `Produits (${products.length})`, icon: ShoppingBag },
                    {
                      id: "categories",
                      label: `Catégories (${categories.length})`,
                      icon: FolderTree,
                    },
                    { id: "reviews", label: `Avis (${reviews.length})`, icon: MessageSquare },
                    { id: "users", label: `Utilisateurs (${users.length})`, icon: Users },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`inline-flex items-center gap-2 border px-4 py-2.5 eyebrow text-[10px] transition ${
                        active
                          ? "border-foreground bg-primary text-primary-foreground"
                          : "border-border/80 text-foreground/70 hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* OVERVIEW TAB */}
              {activeTab === "overview" ? (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    <div className="border border-border/80 bg-secondary/35 p-5 col-span-2 lg:col-span-1">
                      <p className="eyebrow text-muted-foreground">Revenus</p>
                      <p className="font-mono text-2xl font-semibold text-accent mt-3">
                        {formatDT(metrics.revenue)}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-1">Hors annulées</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="border border-border/80 bg-secondary/35 p-5 text-left hover:border-foreground/60 transition"
                    >
                      <p className="eyebrow text-muted-foreground">Commandes</p>
                      <p className="font-display text-4xl mt-3">{metrics.totalOrders}</p>
                      <p className="text-[11px] text-amber-300 mt-1">
                        {metrics.pendingCount} en attente →
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("products")}
                      className="border border-border/80 bg-secondary/35 p-5 text-left hover:border-foreground/60 transition"
                    >
                      <p className="eyebrow text-muted-foreground">Produits</p>
                      <p className="font-display text-4xl mt-3">{metrics.productsCount}</p>
                      <p className="text-[11px] text-muted-foreground mt-1">Stocks & fiches →</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("categories")}
                      className="border border-border/80 bg-secondary/35 p-5 text-left hover:border-foreground/60 transition"
                    >
                      <p className="eyebrow text-muted-foreground">Catégories</p>
                      <p className="font-display text-4xl mt-3">{metrics.categoriesCount}</p>
                      <p className="text-[11px] text-accent mt-1">Voir & créer →</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("reviews")}
                      className="border border-border/80 bg-secondary/35 p-5 text-left hover:border-foreground/60 transition"
                    >
                      <p className="eyebrow text-muted-foreground">Avis</p>
                      <p className="font-display text-4xl mt-3">{metrics.reviewsCount}</p>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {metrics.pendingReviews > 0
                          ? `${metrics.pendingReviews} en attente →`
                          : "Modérer →"}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("users")}
                      className="border border-border/80 bg-secondary/35 p-5 text-left hover:border-foreground/60 transition"
                    >
                      <p className="eyebrow text-muted-foreground">Utilisateurs</p>
                      <p className="font-display text-4xl mt-3">{metrics.usersCount}</p>
                      <p className="text-[11px] text-muted-foreground mt-1">Comptes →</p>
                    </button>
                  </div>

                  {/* Supabase Storage Image Migration Strip (auto-hides once complete) */}
                  {bundledAssetCount > 0 || migrationNotice ? (
                    <div className="border border-accent/40 bg-accent/10 p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="eyebrow text-accent">— Supabase Storage</p>
                        <h2 className="font-display text-2xl md:text-3xl mt-1">
                          {bundledAssetCount > 0
                            ? `${bundledAssetCount} photos locales à migrer vers le cloud`
                            : "Toutes les photos du catalogue sont sur Supabase Storage"}
                        </h2>
                        <p className="text-xs text-foreground/75 mt-1">
                          {bundledAssetCount > 0
                            ? "Transférez les photos initiales du catalogue dans le bucket catalog-images et mettez à jour toutes les fiches produits et catégories en un clic."
                            : "Chaque produit et catégorie pointe désormais vers une URL publique Supabase Storage."}
                        </p>
                        {migrationNotice ? (
                          <p
                            className={`mt-2 inline-flex items-center gap-1.5 text-xs ${
                              migrationNotice.ok ? "text-emerald-300" : "text-red-300"
                            }`}
                          >
                            {migrationNotice.ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                            <span>{migrationNotice.text}</span>
                          </p>
                        ) : null}
                      </div>

                      {bundledAssetCount > 0 ? (
                        <button
                          type="button"
                          disabled={migratingImages}
                          onClick={() => void handleMigrateImages()}
                          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 eyebrow text-[10px] hover:bg-accent hover:text-accent-foreground transition shrink-0 disabled:opacity-60"
                        >
                          <CloudUpload className="h-3.5 w-3.5" />
                          <span>
                            {migratingImages && migrationProgress
                              ? `Transfert ${migrationProgress.done}/${migrationProgress.total}...`
                              : "Migrer vers Supabase Storage"}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  {/* JSON Backup & Export Strip */}
                  <div className="border border-border/80 bg-secondary/25 p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <p className="eyebrow text-accent">— Sauvegarde & Transfert</p>
                      <h2 className="font-display text-2xl md:text-3xl mt-1">
                        Exporter ou restaurer vos données locales
                      </h2>
                      <p className="text-xs text-muted-foreground mt-1">
                        Téléchargez un fichier JSON complet (catalogue, catégories, commandes, avis)
                        ou exportez directement vos commandes en CSV pour vos livreurs.
                      </p>
                      {backupNotice ? (
                        <p
                          className={`mt-2 inline-flex items-center gap-1.5 text-xs ${
                            backupNotice.ok ? "text-emerald-300" : "text-red-300"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{backupNotice.text}</span>
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => downloadOrdersCsv(orders)}
                        className="inline-flex items-center gap-2 border border-border/80 bg-background/70 px-4 py-2.5 eyebrow text-[10px] hover:border-foreground transition"
                      >
                        <Download className="h-3.5 w-3.5 text-accent" />
                        <span>Commandes CSV</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="inline-flex items-center gap-2 border border-border/80 bg-background/70 px-4 py-2.5 eyebrow text-[10px] hover:border-foreground transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Backup JSON</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => backupInputRef.current?.click()}
                        className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 eyebrow text-[10px] hover:bg-accent hover:text-accent-foreground transition"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Importer JSON</span>
                      </button>
                      <input
                        ref={backupInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={(e) => void handleImportBackup(e.target.files?.[0])}
                        className="sr-only"
                      />
                    </div>
                  </div>

                  {/* Recent orders table */}
                  <div className="border border-border/80 bg-card/40 p-6 space-y-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="eyebrow text-muted-foreground">— Activité récente</p>
                        <h2 className="font-display text-3xl mt-1">Dernières commandes COD</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="eyebrow text-accent border-b border-accent/50 pb-0.5 hover:border-accent"
                      >
                        Tout gérer →
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-border/70 eyebrow text-[10px] text-muted-foreground">
                          <tr>
                            <th className="py-3 pr-4">N° Commande</th>
                            <th className="py-3 pr-4">Client</th>
                            <th className="py-3 pr-4">Gouvernorat</th>
                            <th className="py-3 pr-4">Total</th>
                            <th className="py-3 pr-4">Statut</th>
                            <th className="py-3 text-right">Bon</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {orders.slice(0, 6).map((order) => (
                            <tr key={order.id}>
                              <td className="py-3.5 pr-4 font-mono text-xs">{order.orderNumber}</td>
                              <td className="py-3.5 pr-4">
                                <div className="font-medium">{order.customer.fullName}</div>
                                <div className="text-xs text-muted-foreground font-mono">
                                  {order.customer.phone}
                                </div>
                              </td>
                              <td className="py-3.5 pr-4 text-foreground/75">
                                {order.customer.governorate}
                              </td>
                              <td className="py-3.5 pr-4 font-mono text-accent">
                                {formatDT(order.total)}
                              </td>
                              <td className="py-3.5 pr-4">
                                <select
                                  value={order.status}
                                  onChange={(e) =>
                                    updateOrderStatus(order.id, e.target.value as OrderStatus)
                                  }
                                  className="border border-border/80 bg-background px-2.5 py-1 text-xs text-foreground"
                                >
                                  {STATUS_OPTIONS.map((st) => (
                                    <option key={st} value={st}>
                                      {ORDER_STATUS_META[st].label}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => printDeliverySlip(order)}
                                  title="Imprimer le bon de livraison"
                                  className="inline-flex items-center gap-1 border border-border/70 px-2.5 py-1 text-xs hover:border-foreground transition"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* ORDERS TAB */}
              {activeTab === "orders" ? (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-border/70 bg-secondary/25 p-4">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setOrderStatusFilter("all")}
                        className={`border px-3 py-1.5 eyebrow text-[10px] transition ${
                          orderStatusFilter === "all"
                            ? "border-foreground bg-primary text-primary-foreground"
                            : "border-border/70 text-foreground/70"
                        }`}
                      >
                        Toutes ({orders.length})
                      </button>
                      {STATUS_OPTIONS.map((st) => {
                        const count = orders.filter((o) => o.status === st).length;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setOrderStatusFilter(st)}
                            className={`border px-3 py-1.5 eyebrow text-[10px] transition ${
                              orderStatusFilter === st
                                ? "border-foreground bg-primary text-primary-foreground"
                                : "border-border/70 text-foreground/70"
                            }`}
                          >
                            {ORDER_STATUS_META[st].label} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                      <input
                        type="text"
                        value={orderQuery}
                        onChange={(e) => setOrderQuery(e.target.value)}
                        placeholder="Rechercher n°, nom, téléphone, ville..."
                        className="flex-1 sm:w-64 border border-border/80 bg-background px-3.5 py-2 text-xs outline-none focus:border-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => downloadOrdersCsv(filteredOrders)}
                        className="inline-flex items-center gap-1.5 border border-accent/60 bg-accent/15 px-3.5 py-2 eyebrow text-[10px] text-accent hover:bg-accent hover:text-cream transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Exporter CSV</span>
                      </button>
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="border border-border/70 bg-secondary/20 p-10 text-center text-sm text-muted-foreground">
                      Aucune commande dans ce filtre.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((order) => {
                        const meta = ORDER_STATUS_META[order.status];
                        return (
                          <div
                            key={order.id}
                            className="border border-border/80 bg-secondary/25 p-5 md:p-6 space-y-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-4">
                              <div>
                                <div className="flex items-center gap-3">
                                  <span className="font-mono text-sm font-semibold">
                                    {order.orderNumber}
                                  </span>
                                  <span
                                    className={`border px-2.5 py-0.5 eyebrow text-[9px] ${meta.className}`}
                                  >
                                    {meta.label}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(order.createdAt).toLocaleString("fr-FR")} · Paiement à
                                  la livraison (COD)
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => printDeliverySlip(order)}
                                  className="inline-flex items-center gap-1.5 border border-border/80 bg-background/60 px-3 py-1.5 text-xs hover:border-foreground transition"
                                >
                                  <Printer className="h-3.5 w-3.5 text-accent" />
                                  <span>Bon de livraison</span>
                                </button>
                                <select
                                  value={order.status}
                                  onChange={(e) =>
                                    updateOrderStatus(order.id, e.target.value as OrderStatus)
                                  }
                                  className="border border-border/80 bg-background px-3 py-1.5 text-xs text-foreground"
                                >
                                  {STATUS_OPTIONS.map((st) => (
                                    <option key={st} value={st}>
                                      {ORDER_STATUS_META[st].label}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`Supprimer la commande ${order.orderNumber} ?`)) {
                                      deleteOrder(order.id);
                                    }
                                  }}
                                  aria-label="Supprimer la commande"
                                  className="border border-border/70 p-2 text-red-300 hover:border-red-400 transition"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                              <div className="md:col-span-5 space-y-1.5 text-sm">
                                <p className="eyebrow text-[10px] text-muted-foreground">
                                  Client & Livraison
                                </p>
                                <p className="font-medium text-foreground">
                                  {order.customer.fullName}
                                </p>
                                <p className="font-mono text-xs text-accent">
                                  {order.customer.phone}
                                </p>
                                {order.customer.email ? (
                                  <p className="text-xs text-muted-foreground">
                                    {order.customer.email}
                                  </p>
                                ) : null}
                                <p className="text-xs text-foreground/80 pt-1">
                                  {order.customer.address},{" "}
                                  <strong>{order.customer.governorate}</strong>
                                </p>
                                {order.customer.notes ? (
                                  <p className="text-xs italic text-muted-foreground border-l-2 border-accent/50 pl-2 mt-2">
                                    « {order.customer.notes} »
                                  </p>
                                ) : null}
                              </div>

                              <div className="md:col-span-7 space-y-3">
                                <p className="eyebrow text-[10px] text-muted-foreground">
                                  Articles ({order.items.length})
                                </p>
                                {order.items.map((item, idx) => (
                                  <div
                                    key={`${item.productId}-${idx}`}
                                    className="flex items-center justify-between gap-3 text-sm border-b border-border/50 pb-2.5"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        className="h-12 w-9 object-cover bg-muted shrink-0"
                                      />
                                      <div className="min-w-0">
                                        <p className="truncate font-medium">{item.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                          {item.color} · {item.size} · Qté {item.quantity}
                                        </p>
                                      </div>
                                    </div>
                                    <span className="font-mono text-xs shrink-0">
                                      {formatDT(item.price * item.quantity)}
                                    </span>
                                  </div>
                                ))}
                                <div className="flex justify-between text-xs text-muted-foreground pt-1">
                                  <span>
                                    Sous-total : {formatDT(order.subtotal)} · Livraison :{" "}
                                    {order.shippingFee === 0
                                      ? "Gratuite"
                                      : formatDT(order.shippingFee)}
                                  </span>
                                  <span className="font-mono text-sm font-semibold text-accent">
                                    Total : {formatDT(order.total)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : null}

              {/* PRODUCTS TAB */}
              {activeTab === "products" ? <AdminProductsTab /> : null}

              {/* CATEGORIES TAB */}
              {activeTab === "categories" ? <AdminCategoriesTab /> : null}

              {/* REVIEWS TAB */}
              {activeTab === "reviews" ? <AdminReviewsTab /> : null}

              {/* USERS TAB */}
              {activeTab === "users" ? (
                <div className="border border-border/80 bg-card/40 p-6 space-y-5">
                  <div>
                    <p className="eyebrow text-muted-foreground">— Comptes enregistrés</p>
                    <h2 className="font-display text-3xl mt-1">
                      Utilisateurs & Rôles ({users.length})
                    </h2>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border/70 eyebrow text-[10px] text-muted-foreground">
                        <tr>
                          <th className="py-3 pr-4">Utilisateur</th>
                          <th className="py-3 pr-4">Téléphone & Ville</th>
                          <th className="py-3 pr-4">Commandes</th>
                          <th className="py-3 pr-4">Dépensé</th>
                          <th className="py-3">Rôle</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {users.map((u) => {
                          const userOrders = orders.filter(
                            (o) =>
                              o.userId === u.id ||
                              o.customer.email?.toLowerCase() === u.email.toLowerCase(),
                          );
                          const spent = userOrders
                            .filter((o) => o.status !== "cancelled")
                            .reduce((s, o) => s + o.total, 0);
                          const isSelf = u.id === currentUser?.id;

                          return (
                            <tr key={u.id}>
                              <td className="py-4 pr-4">
                                <div className="font-medium text-foreground">{u.name}</div>
                                <div className="font-mono text-xs text-muted-foreground">
                                  {u.email}
                                </div>
                              </td>
                              <td className="py-4 pr-4 text-xs text-foreground/75">
                                <div>{u.phone || "—"}</div>
                                <div className="text-muted-foreground">{u.governorate || "—"}</div>
                              </td>
                              <td className="py-4 pr-4 font-mono text-xs">{userOrders.length}</td>
                              <td className="py-4 pr-4 font-mono text-xs text-accent">
                                {formatDT(spent)}
                              </td>
                              <td className="py-4">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1 border px-2.5 py-1 eyebrow text-[9px] ${
                                      u.role === "admin"
                                        ? "border-accent/60 bg-accent/15 text-accent"
                                        : "border-border text-foreground/75"
                                    }`}
                                  >
                                    {u.role === "admin" ? <Shield className="h-3 w-3" /> : null}
                                    <span>{u.role}</span>
                                  </span>
                                  {!isSelf ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateUserRole(
                                          u.id,
                                          u.role === "admin" ? "client" : "admin",
                                        )
                                      }
                                      className="text-xs text-muted-foreground underline hover:text-foreground"
                                    >
                                      Passer en {u.role === "admin" ? "client" : "admin"}
                                    </button>
                                  ) : (
                                    <span className="text-[11px] text-muted-foreground">
                                      (Vous)
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
