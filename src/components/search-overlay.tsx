import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";

import { formatDT } from "@/data/tunisia";
import { RouterLink, useSpaRouter } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, products, categories } = useStudioStore();
  const { navigate } = useSpaRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery("");
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const categoryNameBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories],
  );

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return products.slice(0, 4);
    }
    return products
      .filter((p) => {
        const catName = categoryNameBySlug.get(p.categorySlug) ?? "";
        return (
          p.name.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed) ||
          p.sku.toLowerCase().includes(trimmed) ||
          catName.toLowerCase().includes(trimmed)
        );
      })
      .slice(0, 6);
  }, [products, query, categoryNameBySlug]);

  if (!searchOpen) {
    return null;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    navigate(trimmed ? `/collections?q=${encodeURIComponent(trimmed)}` : "/collections");
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full border-b border-border bg-background/95 px-6 md:px-12 py-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto max-w-4xl">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-4 border-b border-border pb-3"
          >
            <Search className="h-5 w-5 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un manteau, une veste, une maille, un SKU..."
              className="flex-1 bg-transparent text-base md:text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Effacer
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Fermer la recherche"
              className="flex h-8 w-8 items-center justify-center border border-border/70 text-foreground/70 hover:border-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between">
            <p className="eyebrow text-muted-foreground">
              {query.trim()
                ? `Résultats pour « ${query.trim()} » (${results.length})`
                : "Sélection de l'atelier"}
            </p>
            <RouterLink
              to={
                query.trim() ? `/collections?q=${encodeURIComponent(query.trim())}` : "/collections"
              }
              onClick={() => setSearchOpen(false)}
              className="inline-flex items-center gap-1.5 eyebrow text-[10px] text-accent hover:text-foreground transition"
            >
              <span>Tout voir</span>
              <ArrowRight className="h-3 w-3" />
            </RouterLink>
          </div>

          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              Aucune pièce ne correspond à votre recherche.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto">
              {results.map((product) => (
                <RouterLink
                  key={product.id}
                  to={`/product/${product.id}`}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-4 border border-border/60 bg-secondary/40 p-3 hover:border-foreground/50 transition"
                >
                  <div className="h-16 w-12 shrink-0 overflow-hidden bg-muted">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow text-[9px] text-muted-foreground truncate">
                      {categoryNameBySlug.get(product.categorySlug) ?? product.categorySlug}
                    </p>
                    <p className="font-display text-lg leading-tight truncate mt-0.5">
                      {product.name}
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-mono text-xs text-accent">
                        {formatDT(product.price)}
                      </span>
                      {product.oldPrice && product.oldPrice > product.price ? (
                        <span className="font-mono text-[11px] text-muted-foreground line-through">
                          {formatDT(product.oldPrice)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </RouterLink>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
