import { useEffect } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

import { FreeShippingBar } from "@/components/free-shipping-bar";
import { SIZE_EU_MAP, formatDT } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartShippingFee,
    cartTotal,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStudioStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={() => setCartOpen(false)}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label="Panier"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <p className="eyebrow text-muted-foreground">— Sélection</p>
            <h2 className="font-display text-3xl leading-none mt-1">
              Panier <span className="text-accent text-2xl">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Fermer le panier"
            className="flex h-9 w-9 items-center justify-center border border-border/70 text-foreground/70 hover:border-foreground hover:text-foreground transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-secondary/40 text-muted-foreground">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <p className="font-display text-3xl mt-6">Votre panier est vide</p>
            <p className="mt-3 text-sm text-foreground/65 max-w-xs leading-relaxed">
              Découvrez nos manteaux, tailleurs, denims bruts et mailles façonnés à Tunis.
            </p>
            <RouterLink
              to="/collections"
              onClick={() => setCartOpen(false)}
              className="mt-8 inline-flex items-center gap-3 bg-primary text-primary-foreground px-7 py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
            >
              <span>Continuer les achats</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </RouterLink>
          </div>
        ) : (
          <>
            <div className="px-6 pt-4">
              <FreeShippingBar subtotal={cartSubtotal} />
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.color}-${item.size}`}
                  className="flex gap-4 border-b border-border/60 pb-4"
                >
                  <RouterLink
                    to={`/product/${item.productId}`}
                    onClick={() => setCartOpen(false)}
                    className="h-24 w-18 shrink-0 overflow-hidden bg-muted border border-border/60"
                  >
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </RouterLink>

                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <RouterLink
                          to={`/product/${item.productId}`}
                          onClick={() => setCartOpen(false)}
                          className="font-display text-xl leading-tight hover:text-accent transition line-clamp-2"
                        >
                          {item.name}
                        </RouterLink>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.color} · Taille {item.size}
                          {SIZE_EU_MAP[item.size] ? ` (${SIZE_EU_MAP[item.size]})` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.color, item.size)}
                        aria-label="Retirer l'article"
                        className="text-muted-foreground hover:text-red-300 transition p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center border border-border/80">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.color, item.size, -1)
                          }
                          className="px-2.5 py-1.5 text-foreground/75 hover:text-foreground"
                          aria-label="Diminuer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.productId, item.color, item.size, 1)
                          }
                          className="px-2.5 py-1.5 text-foreground/75 hover:text-foreground"
                          aria-label="Augmenter"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="font-mono text-sm font-medium text-foreground">
                        {formatDT(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer totals */}
            <div className="border-t border-border bg-secondary/30 px-6 py-5 space-y-3">
              <div className="flex justify-between text-sm text-foreground/75">
                <span>Sous-total</span>
                <span className="font-mono">{formatDT(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-foreground/75">
                <span>Livraison (24/48H Tunisie)</span>
                <span className="font-mono">
                  {cartShippingFee === 0 ? (
                    <span className="text-emerald-300">Gratuite</span>
                  ) : (
                    formatDT(cartShippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-border/70 pt-3 text-base font-medium">
                <span>Total à payer (COD)</span>
                <span className="font-mono text-accent">{formatDT(cartTotal)}</span>
              </div>

              <div className="pt-2 space-y-2.5">
                <RouterLink
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2.5 bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
                >
                  <span>Valider ma commande</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </RouterLink>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center border border-border/80 py-3 eyebrow text-foreground/75 hover:border-foreground hover:text-foreground transition"
                >
                  Continuer les achats
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
