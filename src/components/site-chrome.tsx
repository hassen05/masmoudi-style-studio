import { useState } from "react";
import {
  ChevronDown,
  Heart,
  Menu,
  MessageCircle,
  Search,
  Shield,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { FREE_SHIPPING_THRESHOLD_DT, formatDT } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  variant?: "home" | "inner";
};

export function BrandMark({
  className,
  size = "md",
  showSubtitle = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
}) {
  return (
    <RouterLink
      to="/"
      className={cn("inline-flex items-center group", className)}
      aria-label="Marco Benucci accueil"
    >
      <BrandLogo
        size={size}
        showSubtitle={showSubtitle}
        className="transition-opacity group-hover:opacity-90"
      />
    </RouterLink>
  );
}

export function SiteHeader({ variant = "inner" }: SiteHeaderProps) {
  const { categories, currentUser, cartCount, wishlist, setCartOpen, setSearchOpen } =
    useStudioStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsMenuOpen, setCollectionsMenuOpen] = useState(false);

  const isHome = variant === "home";

  return (
    <>
      <header className={cn(isHome ? "fixed top-0 inset-x-0 z-40" : "sticky top-0 z-40")}>
        {/* Subtle dark editorial announcement ribbon */}
        <div className="border-b border-border/50 bg-noir/95 text-foreground/75 px-4 md:px-12 py-1.5 text-[11px]">
          <div className="mx-auto flex items-center justify-between gap-4">
            <span className="text-[10px] uppercase tracking-widest text-accent whitespace-nowrap">
              Atelier La Marsa
            </span>
            <p className="hidden sm:block text-center tracking-wider uppercase text-[10px] text-foreground/70 truncate">
              Maison Tunisienne depuis 1978 · Paiement à la livraison · Livraison gratuite dès{" "}
              <span className="text-accent font-medium">
                {formatDT(FREE_SHIPPING_THRESHOLD_DT)}
              </span>
            </p>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground whitespace-nowrap">
              Tunis · 24/48H
            </span>
          </div>
        </div>

        {/* Main navigation bar */}
        <div
          className={cn(
            "border-b border-border/60 backdrop-blur-md",
            isHome ? "bg-background/75" : "bg-background/92",
          )}
        >
          <div className="mx-auto flex items-center justify-between gap-4 px-5 md:px-12 py-4">
            {/* Left: Mobile Menu + Brand */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Ouvrir le menu"
                className="lg:hidden flex h-9 w-9 items-center justify-center border border-border/70 text-foreground/80 hover:border-foreground hover:text-foreground transition"
              >
                <Menu className="h-4 w-4" />
              </button>
              <BrandMark size="md" />
            </div>

            {/* Center: Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8 eyebrow text-foreground/70">
              <RouterLink
                to="/"
                exact
                className="hover:text-foreground transition"
                activeClassName="text-foreground"
              >
                Accueil
              </RouterLink>

              {/* Categories dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCollectionsMenuOpen(true)}
                onMouseLeave={() => setCollectionsMenuOpen(false)}
              >
                <RouterLink
                  to="/collections"
                  className="inline-flex items-center gap-1 hover:text-foreground transition py-1"
                  activeClassName="text-foreground"
                >
                  <span>Boutique</span>
                  <ChevronDown className="h-3 w-3 opacity-70" />
                </RouterLink>

                {collectionsMenuOpen ? (
                  <div className="absolute left-0 top-full pt-2 w-64">
                    <div className="border border-border bg-background/98 p-2 shadow-2xl backdrop-blur-md">
                      <RouterLink
                        to="/collections"
                        onClick={() => setCollectionsMenuOpen(false)}
                        className="block px-3 py-2.5 text-xs tracking-[0.18em] uppercase text-foreground hover:bg-secondary/60 transition"
                      >
                        Toutes les pièces
                      </RouterLink>
                      <div className="my-1 h-px bg-border/60" />
                      {categories.map((cat) => (
                        <RouterLink
                          key={cat.id}
                          to={`/collections?category=${encodeURIComponent(cat.slug)}`}
                          onClick={() => setCollectionsMenuOpen(false)}
                          className="block px-3 py-2 hover:bg-secondary/60 transition"
                        >
                          <div className="font-display text-lg normal-case tracking-normal text-foreground leading-tight">
                            {cat.name}
                          </div>
                          <div className="text-[11px] normal-case tracking-normal text-muted-foreground truncate mt-0.5">
                            {cat.tagline}
                          </div>
                        </RouterLink>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <RouterLink to="/#lookbook" className="hover:text-foreground transition">
                Lookbook
              </RouterLink>
              <RouterLink to="/#story" className="hover:text-foreground transition">
                Atelier
              </RouterLink>
              <RouterLink
                to="/info"
                className="hover:text-foreground transition"
                activeClassName="text-foreground"
              >
                Infos
              </RouterLink>

              {currentUser?.role === "admin" ? (
                <RouterLink
                  to="/admin"
                  className="inline-flex items-center gap-1.5 hover:text-foreground transition"
                  activeClassName="text-accent"
                >
                  <Shield className="h-3 w-3" />
                  <span>Admin</span>
                </RouterLink>
              ) : null}
            </nav>

            {/* Right: Utilities */}
            <div className="flex items-center gap-3 md:gap-5 eyebrow text-foreground/75">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Rechercher"
                className="inline-flex items-center gap-1.5 hover:text-foreground transition"
              >
                <Search className="h-4 w-4" />
                <span className="hidden xl:inline">Rechercher</span>
              </button>

              <RouterLink
                to="/account"
                aria-label="Mon compte"
                className="inline-flex items-center gap-1.5 hover:text-foreground transition"
                activeClassName="text-accent"
              >
                <User className="h-4 w-4" />
                <span className="hidden md:inline max-w-[110px] truncate">
                  {currentUser ? currentUser.name.split(" ")[0] : "Compte"}
                </span>
              </RouterLink>

              <RouterLink
                to="/account?tab=wishlist"
                aria-label="Favoris"
                className="relative hidden sm:inline-flex items-center hover:text-foreground transition"
              >
                <Heart className="h-4 w-4" />
                {wishlist.length > 0 ? (
                  <span className="ml-1 font-mono text-[10px] text-accent">
                    ({wishlist.length})
                  </span>
                ) : null}
              </RouterLink>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label="Ouvrir le panier"
                className="inline-flex items-center gap-1.5 hover:text-foreground transition"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="hidden sm:inline">Panier</span>
                <span className="font-mono text-accent">({cartCount})</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[85vw] flex-col border-r border-border bg-background p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <BrandMark size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Fermer le menu"
                className="flex h-8 w-8 items-center justify-center border border-border/70 text-foreground/75"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
              <RouterLink
                to="/"
                exact
                onClick={() => setMobileOpen(false)}
                className="block py-3 font-display text-2xl border-b border-border/40"
              >
                Accueil
              </RouterLink>
              <RouterLink
                to="/collections"
                onClick={() => setMobileOpen(false)}
                className="block py-3 font-display text-2xl border-b border-border/40"
              >
                Toute la Boutique
              </RouterLink>

              <div className="pt-4 pb-2 eyebrow text-muted-foreground">Catégories</div>
              {categories.map((cat) => (
                <RouterLink
                  key={cat.id}
                  to={`/collections?category=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 pl-2 text-sm text-foreground/80 hover:text-accent transition"
                >
                  {cat.name}
                </RouterLink>
              ))}

              <div className="pt-5 mt-4 border-t border-border/60 space-y-2">
                <RouterLink
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 py-2.5 text-sm text-foreground/85"
                >
                  <User className="h-4 w-4 text-accent" />
                  <span>
                    {currentUser ? `${currentUser.name} (Mon compte)` : "Connexion / Inscription"}
                  </span>
                </RouterLink>
                <RouterLink
                  to="/checkout"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 py-2.5 text-sm text-foreground/85"
                >
                  <ShoppingBag className="h-4 w-4 text-accent" />
                  <span>Commande ({cartCount})</span>
                </RouterLink>
                <RouterLink
                  to="/info"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 py-2.5 text-sm text-foreground/85"
                >
                  <MessageCircle className="h-4 w-4 text-accent" />
                  <span>Informations & Contact</span>
                </RouterLink>
                {currentUser?.role === "admin" ? (
                  <RouterLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 py-2.5 text-sm text-foreground/85"
                  >
                    <Shield className="h-4 w-4 text-accent" />
                    <span>Espace Admin</span>
                  </RouterLink>
                ) : null}
              </div>
            </nav>

            <div className="border-t border-border/60 pt-4 text-xs text-muted-foreground">
              Maison Marco Benucci · La Marsa, Tunis
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function SiteFooter() {
  const { categories, currentUser } = useStudioStore();

  return (
    <footer className="px-6 md:px-12 py-16 bg-background border-t border-border">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <BrandMark size="md" showSubtitle />
            <p className="mt-4 text-foreground/60 max-w-xs text-sm leading-relaxed">
              Maison de tailleur. Vestiaire masculin. Façonné à La Marsa, Tunis, depuis 1978.
            </p>
          </div>

          <div>
            <div className="eyebrow text-foreground/50 mb-5">Collections</div>
            <ul className="space-y-3 text-foreground/80 text-sm">
              <li>
                <RouterLink to="/collections" className="hover:text-accent transition">
                  Toutes les pièces
                </RouterLink>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <RouterLink
                    to={`/collections?category=${encodeURIComponent(cat.slug)}`}
                    className="hover:text-accent transition"
                  >
                    {cat.name}
                  </RouterLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="eyebrow text-foreground/50 mb-5">Client</div>
            <ul className="space-y-3 text-foreground/80 text-sm">
              <li>
                <RouterLink to="/account" className="hover:text-accent transition">
                  Mon compte & Commandes
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/account?tab=wishlist" className="hover:text-accent transition">
                  Mes favoris
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/checkout" className="hover:text-accent transition">
                  Finaliser ma commande
                </RouterLink>
              </li>
              {currentUser?.role === "admin" ? (
                <li>
                  <RouterLink to="/admin" className="hover:text-accent transition">
                    Espace Admin
                  </RouterLink>
                </li>
              ) : null}
            </ul>
          </div>

          <div>
            <div className="eyebrow text-foreground/50 mb-5">Informations</div>
            <ul className="space-y-3 text-foreground/75 text-sm">
              <li>
                <RouterLink to="/info#apropos" className="hover:text-accent transition">
                  À propos de la maison
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/info#livraison" className="hover:text-accent transition">
                  Livraison & Paiement (COD)
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/info#retours" className="hover:text-accent transition">
                  Retours & Échanges
                </RouterLink>
              </li>
              <li>
                <RouterLink to="/info#faq" className="hover:text-accent transition">
                  FAQ & Contact
                </RouterLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border flex flex-col md:flex-row justify-between gap-4 eyebrow text-foreground/50">
          <span>© 2026 Maison Marco Benucci</span>
          <span>Tunis · Paris · Milano</span>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppButton() {
  return (
    <RouterLink
      to="/info#contact-infos"
      aria-label="Informations et contact de l'atelier"
      className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-accent/50 bg-secondary/95 text-accent shadow-xl backdrop-blur-sm transition hover:scale-105 hover:border-foreground hover:text-foreground"
    >
      <MessageCircle className="h-5 w-5" />
    </RouterLink>
  );
}
