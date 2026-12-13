import { Heart, ShoppingBag } from "lucide-react";

import type { Product } from "@/data/seed";
import { computeDiscountPercent, formatDT } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

type ProductCardProps = {
  product: Product;
  categoryLabel?: string;
};

export function ProductCard({ product, categoryLabel }: ProductCardProps) {
  const { isWishlisted, toggleWishlist, setQuickAddProduct } = useStudioStore();
  const liked = isWishlisted(product.id);
  const discount = computeDiscountPercent(product.price, product.oldPrice);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted border border-border/50">
        <RouterLink to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {product.hoverImage ? (
            <img
              src={product.hoverImage}
              alt=""
              loading="lazy"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          ) : null}
        </RouterLink>

        {/* Top-left discount or stock badge */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {discount ? (
            <span className="bg-accent px-2 py-1 font-mono text-[10px] font-semibold tracking-wider text-cream">
              -{discount}%
            </span>
          ) : null}
          {!product.inStock ? (
            <span className="bg-background/90 px-2 py-1 eyebrow text-[9px] text-foreground/80 border border-border">
              Épuisé
            </span>
          ) : null}
        </div>

        {/* Top-right wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-background/75 backdrop-blur-sm border border-border/60 text-foreground/80 transition hover:border-foreground hover:text-foreground"
        >
          <Heart className={`h-3.5 w-3.5 ${liked ? "fill-accent text-accent" : ""}`} />
        </button>

        {/* Quick-add bar (always visible on mobile, hover reveal on desktop) */}
        {product.inStock ? (
          <button
            type="button"
            onClick={() => setQuickAddProduct(product)}
            className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-background/90 backdrop-blur-md border-t border-border/70 py-3 eyebrow text-[10px] text-foreground transition-all duration-300 md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 hover:bg-primary hover:text-primary-foreground"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Ajouter au panier</span>
          </button>
        ) : null}
      </div>

      {/* Card meta */}
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-[10px] text-muted-foreground truncate">
            {categoryLabel ?? product.categorySlug}
          </p>
          <RouterLink to={`/product/${product.id}`} className="block mt-1">
            <h3 className="font-display text-xl md:text-2xl leading-snug text-foreground group-hover:text-accent transition line-clamp-2">
              {product.name}
            </h3>
          </RouterLink>
          {product.colors.length > 0 ? (
            <div className="mt-2 flex items-center gap-1.5">
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.name}
                  title={color.name}
                  className="h-3 w-3 rounded-full border border-foreground/25"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="text-right shrink-0 pt-0.5">
          <div className="font-mono text-sm font-medium text-foreground whitespace-nowrap">
            {formatDT(product.price)}
          </div>
          {product.oldPrice && product.oldPrice > product.price ? (
            <div className="font-mono text-xs text-muted-foreground line-through whitespace-nowrap">
              {formatDT(product.oldPrice)}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
