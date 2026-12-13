import { useMemo, useState } from "react";
import { ChevronRight, Grid2x2, Grid3x3, SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-chrome";
import { RouterLink, useSpaRouter } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";
import { usePageMeta } from "@/lib/use-page-meta";

type SortMode = "newest" | "price-asc" | "price-desc" | "name-asc";

const SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];

export default function CollectionsPage() {
  const { searchParams, navigate } = useSpaRouter();
  const { products, categories } = useStudioStore();

  const activeCategorySlug = searchParams.get("category") ?? "";
  const urlQuery = searchParams.get("q") ?? "";

  const [sizeFilter, setSizeFilter] = useState<string>("");
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("newest");
  const [denseGrid, setDenseGrid] = useState(true);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === activeCategorySlug) ?? null,
    [categories, activeCategorySlug],
  );

  usePageMeta({
    title: activeCategory
      ? `${activeCategory.name} — Marco Benucci`
      : "Boutique & Collections — Marco Benucci",
    description:
      activeCategory?.description ??
      "Parcourez toutes les pièces de la maison Marco Benucci. Paiement à la livraison partout en Tunisie.",
  });

  const categoryNameBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const q = urlQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (activeCategorySlug && p.categorySlug !== activeCategorySlug) {
        return false;
      }
      if (sizeFilter && !p.sizes.includes(sizeFilter)) {
        return false;
      }
      if (onlyDeals && !(p.oldPrice && p.oldPrice > p.price)) {
        return false;
      }
      if (q) {
        const catName = categoryNameBySlug.get(p.categorySlug) ?? "";
        const match =
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return a.name.localeCompare(b.name, "fr");
        case "newest":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [products, activeCategorySlug, sizeFilter, onlyDeals, urlQuery, sortBy, categoryNameBySlug]);

  function selectCategory(slug: string) {
    const next = new URLSearchParams();
    if (slug) next.set("category", slug);
    if (urlQuery) next.set("q", urlQuery);
    const qs = next.toString();
    navigate(qs ? `/collections?${qs}` : "/collections");
  }

  function clearSearch() {
    const next = new URLSearchParams();
    if (activeCategorySlug) next.set("category", activeCategorySlug);
    const qs = next.toString();
    navigate(qs ? `/collections?${qs}` : "/collections");
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      {/* Editorial Category Banner */}
      <section className="border-b border-border/70 bg-secondary/30 px-6 md:px-12 py-12 md:py-16">
        <div className="mx-auto max-w-7xl">
          <nav
            aria-label="Fil d'Ariane"
            className="flex items-center gap-2 eyebrow text-[10px] text-muted-foreground"
          >
            <RouterLink to="/" className="hover:text-foreground transition">
              Accueil
            </RouterLink>
            <ChevronRight className="h-3 w-3" />
            <RouterLink to="/collections" className="hover:text-foreground transition">
              Boutique
            </RouterLink>
            {activeCategory ? (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-accent">{activeCategory.name}</span>
              </>
            ) : null}
          </nav>

          <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h1 className="font-display text-5xl md:text-7xl leading-[0.98]">
                {activeCategory ? activeCategory.name : "Toutes les pièces"}
              </h1>
              <p className="mt-4 max-w-2xl text-foreground/70 leading-relaxed">
                {activeCategory
                  ? activeCategory.description
                  : "L'intégralité du vestiaire Marco Benucci — tailleur, denim selvedge, maille lourde et essentiels coupés à Tunis."}
              </p>
            </div>
            <div className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
              {filteredProducts.length}{" "}
              {filteredProducts.length > 1 ? "pièces disponibles" : "pièce disponible"}
            </div>
          </div>

          {/* Category filter pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectCategory("")}
              className={`border px-4 py-2 eyebrow text-[10px] transition ${
                !activeCategorySlug
                  ? "border-foreground bg-primary text-primary-foreground"
                  : "border-border/80 text-foreground/70 hover:border-foreground hover:text-foreground"
              }`}
            >
              Toutes ({products.length})
            </button>
            {categories.map((cat) => {
              const count = products.filter((p) => p.categorySlug === cat.slug).length;
              const active = activeCategorySlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.slug)}
                  className={`border px-4 py-2 eyebrow text-[10px] transition ${
                    active
                      ? "border-foreground bg-primary text-primary-foreground"
                      : "border-border/80 text-foreground/70 hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filter & Sort Toolbar + Grid */}
      <section className="flex-1 px-6 md:px-12 py-10 md:py-14">
        <div className="mx-auto max-w-7xl">
          {/* Toolbar */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-border/70 bg-secondary/25 px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 eyebrow text-[10px] text-muted-foreground">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Taille :</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SIZES.map((size) => {
                  const active = sizeFilter === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSizeFilter(active ? "" : size)}
                      className={`border px-2.5 py-1 font-mono text-[11px] transition ${
                        active
                          ? "border-accent bg-accent/20 text-foreground"
                          : "border-border/70 text-foreground/65 hover:border-foreground/60"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setOnlyDeals((v) => !v)}
                className={`border px-3 py-1 eyebrow text-[10px] transition ${
                  onlyDeals
                    ? "border-accent bg-accent text-cream"
                    : "border-border/70 text-foreground/70 hover:border-foreground/60"
                }`}
              >
                Promotions
              </button>

              {urlQuery ? (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="inline-flex items-center gap-1.5 border border-accent/60 bg-accent/15 px-3 py-1 text-xs text-foreground"
                >
                  <span>« {urlQuery} »</span>
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label="Trier les produits"
                className="border border-border/80 bg-background px-3 py-1.5 text-xs text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="newest">Les plus récents</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="name-asc">Nom A–Z</option>
              </select>

              <div className="hidden lg:flex items-center border border-border/80">
                <button
                  type="button"
                  onClick={() => setDenseGrid(false)}
                  aria-label="Grille 3 colonnes"
                  className={`p-1.5 transition ${
                    !denseGrid ? "bg-secondary text-foreground" : "text-muted-foreground"
                  }`}
                >
                  <Grid2x2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDenseGrid(true)}
                  aria-label="Grille 4 colonnes"
                  className={`p-1.5 transition ${
                    denseGrid ? "bg-secondary text-foreground" : "text-muted-foreground"
                  }`}
                >
                  <Grid3x3 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="border border-border/70 bg-secondary/25 p-12 text-center">
              <p className="font-display text-3xl">Aucune pièce trouvée.</p>
              <p className="mt-3 text-sm text-foreground/65">
                Essayez d'élargir vos filtres ou de parcourir toutes les collections.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSizeFilter("");
                  setOnlyDeals(false);
                  navigate("/collections");
                }}
                className="mt-6 bg-primary text-primary-foreground px-6 py-3 eyebrow hover:bg-accent hover:text-accent-foreground transition"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 gap-5 md:gap-7 ${
                denseGrid ? "lg:grid-cols-4" : "lg:grid-cols-3"
              }`}
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryLabel={
                    categoryNameBySlug.get(product.categorySlug) ?? product.categorySlug
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
