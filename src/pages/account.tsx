import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Heart, LogOut, Package, Shield, User as UserIcon } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-chrome";
import { ORDER_STATUS_META } from "@/data/seed";
import { TUNISIAN_GOVERNORATES, formatDT } from "@/data/tunisia";
import { RouterLink, useSpaRouter } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";
import { usePageMeta } from "@/lib/use-page-meta";

type AccountTab = "orders" | "profile" | "wishlist";

const inputClass =
  "w-full border border-border/80 bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-foreground";

export default function AccountPage() {
  const { searchParams } = useSpaRouter();
  const {
    currentUser,
    login,
    register,
    logout,
    updateProfile,
    orders,
    updateOrderStatus,
    products,
    categories,
    wishlist,
  } = useStudioStore();

  usePageMeta({
    title: currentUser ? `${currentUser.name} — Marco Benucci` : "Mon Compte — Marco Benucci",
    description: "Connectez-vous pour suivre vos commandes, gérer vos adresses et vos favoris.",
  });

  const initialTab = (searchParams.get("tab") as AccountTab) || "orders";
  const [tab, setTab] = useState<AccountTab>(
    ["orders", "profile", "wishlist"].includes(initialTab) ? initialTab : "orders",
  );

  // Auth form state
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regGov, setRegGov] = useState("Tunis");
  const [regAddress, setRegAddress] = useState("");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Profile editor state
  const [profName, setProfName] = useState(currentUser?.name ?? "");
  const [profPhone, setProfPhone] = useState(currentUser?.phone ?? "");
  const [profGov, setProfGov] = useState(currentUser?.governorate ?? "Tunis");
  const [profAddress, setProfAddress] = useState(currentUser?.address ?? "");
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    const paramTab = searchParams.get("tab");
    if (paramTab === "orders" || paramTab === "profile" || paramTab === "wishlist") {
      setTab(paramTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!currentUser) return;
    setProfName(currentUser.name);
    setProfPhone(currentUser.phone ?? "");
    setProfGov(currentUser.governorate ?? "Tunis");
    setProfAddress(currentUser.address ?? "");
  }, [currentUser]);

  const categoryNameBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories],
  );

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    const emailLower = currentUser.email.toLowerCase();
    return orders.filter(
      (o) => o.userId === currentUser.id || o.customer.email?.toLowerCase() === emailLower,
    );
  }, [orders, currentUser]);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist],
  );

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthNotice("");
    setAuthBusy(true);
    try {
      const res = await login(loginEmail, loginPassword);
      if (!res.ok) {
        setAuthError(res.error);
        return;
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthNotice("");
    setAuthBusy(true);
    try {
      const res = await register({
        name: regName,
        email: regEmail,
        password: regPassword,
        phone: regPhone,
        governorate: regGov,
        address: regAddress,
      });
      if (!res.ok) {
        setAuthError(res.error);
        return;
      }
      if (res.notice) {
        setAuthNotice(res.notice);
      }
    } finally {
      setAuthBusy(false);
    }
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    updateProfile({
      name: profName,
      phone: profPhone,
      governorate: profGov,
      address: profAddress,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3000);
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      <section className="flex-1 px-6 md:px-12 py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          {!currentUser ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left: Editorial Intro & Quick Demo Access */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="eyebrow text-muted-foreground">— Espace Client</p>
                  <h1 className="font-display text-5xl md:text-6xl leading-[0.98] mt-3">
                    Votre vestiaire <em className="italic text-accent">personnel.</em>
                  </h1>
                  <p className="mt-4 text-foreground/70 leading-relaxed">
                    Connectez-vous pour suivre vos commandes en temps réel, pré-remplir votre
                    adresse de livraison en Tunisie et retrouver vos pièces favorites.
                  </p>
                </div>

                {/* Account benefits */}
                <div className="border border-border/70 bg-secondary/25 p-5 space-y-3 text-sm text-foreground/75">
                  <p className="eyebrow text-accent">Avantages du compte</p>
                  <ul className="space-y-2 text-xs leading-relaxed">
                    <li>• Suivi de toutes vos commandes COD et de leur statut de livraison.</li>
                    <li>• Coordonnées de livraison en Tunisie pré-remplies automatiquement.</li>
                    <li>• Sauvegarde de vos pièces favorites pour vos prochaines visites.</li>
                  </ul>
                </div>
              </div>

              {/* Right: Login / Register Card */}
              <div className="lg:col-span-7 border border-border/80 bg-secondary/30 p-6 md:p-8">
                <div className="flex border-b border-border/70 mb-7">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setAuthError("");
                    }}
                    className={`flex-1 pb-3.5 eyebrow text-center border-b-2 transition ${
                      authMode === "login"
                        ? "border-accent text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Se connecter
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("register");
                      setAuthError("");
                    }}
                    className={`flex-1 pb-3.5 eyebrow text-center border-b-2 transition ${
                      authMode === "register"
                        ? "border-accent text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Créer un compte
                  </button>
                </div>

                {authMode === "login" ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <label className="block space-y-1.5">
                      <span className="eyebrow text-[10px] text-muted-foreground">Email</span>
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="votre.email@exemple.tn"
                        className={inputClass}
                        required
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="eyebrow text-[10px] text-muted-foreground">
                        Mot de passe
                      </span>
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className={inputClass}
                        required
                      />
                    </label>

                    {authError ? <p className="text-xs text-red-300">{authError}</p> : null}
                    {authNotice ? <p className="text-xs text-emerald-300">{authNotice}</p> : null}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition mt-2 disabled:opacity-60"
                    >
                      {authBusy ? "Connexion..." : "Connexion"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="space-y-1.5 sm:col-span-2">
                        <span className="eyebrow text-[10px] text-muted-foreground">
                          Nom et prénom *
                        </span>
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Amine Mansour"
                          className={inputClass}
                          required
                        />
                      </label>

                      <label className="space-y-1.5">
                        <span className="eyebrow text-[10px] text-muted-foreground">Email *</span>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="amine@exemple.tn"
                          className={inputClass}
                          required
                        />
                      </label>

                      <label className="space-y-1.5">
                        <span className="eyebrow text-[10px] text-muted-foreground">
                          Mot de passe *
                        </span>
                        <input
                          type="password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="6+ caractères"
                          className={inputClass}
                          required
                        />
                      </label>

                      <label className="space-y-1.5">
                        <span className="eyebrow text-[10px] text-muted-foreground">Téléphone</span>
                        <input
                          type="tel"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="+216 XX XXX XXX"
                          className={inputClass}
                        />
                      </label>

                      <label className="space-y-1.5">
                        <span className="eyebrow text-[10px] text-muted-foreground">
                          Gouvernorat
                        </span>
                        <select
                          value={regGov}
                          onChange={(e) => setRegGov(e.target.value)}
                          className={inputClass}
                        >
                          {TUNISIAN_GOVERNORATES.map((gov) => (
                            <option key={gov} value={gov}>
                              {gov}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1.5 sm:col-span-2">
                        <span className="eyebrow text-[10px] text-muted-foreground">
                          Adresse de livraison
                        </span>
                        <input
                          type="text"
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          placeholder="Rue, quartier..."
                          className={inputClass}
                        />
                      </label>
                    </div>

                    {authError ? <p className="text-xs text-red-300">{authError}</p> : null}
                    {authNotice ? <p className="text-xs text-emerald-300">{authNotice}</p> : null}

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="w-full bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition disabled:opacity-60"
                    >
                      {authBusy ? "Création..." : "Créer mon compte"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            /* Authenticated Customer Dashboard */
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/70 pb-7">
                <div>
                  <div className="flex items-center gap-2.5">
                    <p className="eyebrow text-muted-foreground">— Mon compte</p>
                    <span
                      className={`border px-2 py-0.5 eyebrow text-[9px] ${
                        currentUser.role === "admin"
                          ? "border-accent/60 bg-accent/15 text-accent"
                          : "border-border text-foreground/70"
                      }`}
                    >
                      {currentUser.role === "admin" ? "Administrateur" : "Client"}
                    </span>
                  </div>
                  <h1 className="font-display text-5xl md:text-6xl mt-2">{currentUser.name}</h1>
                  <p className="mt-1 text-sm text-muted-foreground font-mono">
                    {currentUser.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {currentUser.role === "admin" ? (
                    <RouterLink
                      to="/admin"
                      className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      <span>Ouvrir l'Admin</span>
                    </RouterLink>
                  ) : null}
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 border border-border/80 px-5 py-2.5 eyebrow text-foreground/75 hover:border-foreground hover:text-foreground transition"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className={`inline-flex items-center gap-2 border px-5 py-2.5 eyebrow transition ${
                    tab === "orders"
                      ? "border-foreground bg-primary text-primary-foreground"
                      : "border-border/80 text-foreground/70 hover:border-foreground"
                  }`}
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>Mes commandes ({myOrders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("profile")}
                  className={`inline-flex items-center gap-2 border px-5 py-2.5 eyebrow transition ${
                    tab === "profile"
                      ? "border-foreground bg-primary text-primary-foreground"
                      : "border-border/80 text-foreground/70 hover:border-foreground"
                  }`}
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>Profil & Adresse</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("wishlist")}
                  className={`inline-flex items-center gap-2 border px-5 py-2.5 eyebrow transition ${
                    tab === "wishlist"
                      ? "border-foreground bg-primary text-primary-foreground"
                      : "border-border/80 text-foreground/70 hover:border-foreground"
                  }`}
                >
                  <Heart className="h-3.5 w-3.5" />
                  <span>Favoris ({wishlistedProducts.length})</span>
                </button>
              </div>

              {/* Tab Content */}
              {tab === "orders" ? (
                myOrders.length === 0 ? (
                  <div className="border border-border/70 bg-secondary/25 p-12 text-center">
                    <p className="font-display text-3xl">Aucune commande pour le moment.</p>
                    <p className="mt-3 text-sm text-foreground/65">
                      Vos commandes passées en COD apparaîtront ici avec leur statut de livraison.
                    </p>
                    <RouterLink
                      to="/collections"
                      className="mt-7 inline-block bg-primary text-primary-foreground px-7 py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
                    >
                      Explorer la boutique
                    </RouterLink>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myOrders.map((order) => {
                      const statusMeta = ORDER_STATUS_META[order.status];
                      return (
                        <div
                          key={order.id}
                          className="border border-border/70 bg-secondary/25 p-5 md:p-6 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
                            <div>
                              <div className="font-mono text-sm font-semibold text-foreground">
                                {order.orderNumber}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5">
                                Passée le{" "}
                                {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                                  day: "2-digit",
                                  month: "long",
                                  year: "numeric",
                                })}{" "}
                                · {order.customer.governorate}
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <span
                                className={`border px-3 py-1 eyebrow text-[10px] ${statusMeta.className}`}
                              >
                                {statusMeta.label}
                              </span>
                              <span className="font-mono text-base font-medium text-accent">
                                {formatDT(order.total)}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${item.productId}-${idx}`}
                                className="flex items-center gap-3.5"
                              >
                                <div className="h-16 w-12 shrink-0 overflow-hidden bg-muted border border-border/60">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <RouterLink
                                    to={`/product/${item.productId}`}
                                    className="font-display text-xl hover:text-accent transition"
                                  >
                                    {item.name}
                                  </RouterLink>
                                  <p className="text-xs text-muted-foreground">
                                    {item.color} · Taille {item.size} · Qté {item.quantity}
                                  </p>
                                </div>
                                <div className="font-mono text-xs text-foreground">
                                  {formatDT(item.price * item.quantity)}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/50 text-xs text-muted-foreground">
                            <span>
                              Livraison : {order.customer.address}, {order.customer.governorate} ·{" "}
                              {order.customer.phone}
                            </span>
                            {order.status === "pending" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm("Annuler cette commande ?")) {
                                    updateOrderStatus(order.id, "cancelled");
                                  }
                                }}
                                className="text-red-300 hover:text-red-200 underline underline-offset-4"
                              >
                                Annuler la commande
                              </button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : null}

              {tab === "profile" ? (
                <form
                  onSubmit={handleSaveProfile}
                  className="max-w-2xl border border-border/70 bg-secondary/25 p-6 md:p-8 space-y-5"
                >
                  <div>
                    <p className="eyebrow text-muted-foreground">— Coordonnées par défaut</p>
                    <h2 className="font-display text-3xl mt-1">Adresse de livraison Tunisie</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ces informations pré-remplissent automatiquement vos commandes Express COD.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="eyebrow text-[10px] text-muted-foreground">Nom complet</span>
                      <input
                        type="text"
                        value={profName}
                        onChange={(e) => setProfName(e.target.value)}
                        className={inputClass}
                        required
                      />
                    </label>

                    <label className="space-y-1.5">
                      <span className="eyebrow text-[10px] text-muted-foreground">Téléphone</span>
                      <input
                        type="tel"
                        value={profPhone}
                        onChange={(e) => setProfPhone(e.target.value)}
                        placeholder="+216 XX XXX XXX"
                        className={inputClass}
                      />
                    </label>

                    <label className="space-y-1.5">
                      <span className="eyebrow text-[10px] text-muted-foreground">Gouvernorat</span>
                      <select
                        value={profGov}
                        onChange={(e) => setProfGov(e.target.value)}
                        className={inputClass}
                      >
                        {TUNISIAN_GOVERNORATES.map((gov) => (
                          <option key={gov} value={gov}>
                            {gov}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1.5 sm:col-span-2">
                      <span className="eyebrow text-[10px] text-muted-foreground">Adresse</span>
                      <input
                        type="text"
                        value={profAddress}
                        onChange={(e) => setProfAddress(e.target.value)}
                        placeholder="Rue, quartier, résidence..."
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="submit"
                      className="bg-primary text-primary-foreground px-7 py-3 eyebrow hover:bg-accent hover:text-accent-foreground transition"
                    >
                      Enregistrer
                    </button>
                    {profileSaved ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Profil mis à jour</span>
                      </span>
                    ) : null}
                  </div>
                </form>
              ) : null}

              {tab === "wishlist" ? (
                wishlistedProducts.length === 0 ? (
                  <div className="border border-border/70 bg-secondary/25 p-12 text-center">
                    <p className="font-display text-3xl">Aucun favori enregistré.</p>
                    <p className="mt-3 text-sm text-foreground/65">
                      Cliquez sur l'icône cœur sur n'importe quelle pièce pour la retrouver ici.
                    </p>
                    <RouterLink
                      to="/collections"
                      className="mt-7 inline-block bg-primary text-primary-foreground px-7 py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
                    >
                      Parcourir les collections
                    </RouterLink>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
                    {wishlistedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        categoryLabel={
                          categoryNameBySlug.get(product.categorySlug) ?? product.categorySlug
                        }
                      />
                    ))}
                  </div>
                )
              ) : null}
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
