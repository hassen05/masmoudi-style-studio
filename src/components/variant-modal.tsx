import { useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";

import { getSizeStock } from "@/data/seed";
import { SIZE_EU_MAP, formatDT } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

export function VariantQuickAddModal() {
  const { quickAddProduct, setQuickAddProduct, addToCart } = useStudioStore();
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!quickAddProduct) return;
    setSelectedColor(quickAddProduct.colors[0]?.name ?? "Unique");
    const firstAvailable =
      quickAddProduct.sizes.find((s) => getSizeStock(quickAddProduct, s) > 0) ??
      quickAddProduct.sizes[0] ??
      "M";
    setSelectedSize(firstAvailable);
    setQuantity(1);
  }, [quickAddProduct]);

  useEffect(() => {
    if (!quickAddProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuickAddProduct(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickAddProduct, setQuickAddProduct]);

  if (!quickAddProduct) {
    return null;
  }

  const activeColorObj = quickAddProduct.colors.find((c) => c.name === selectedColor);
  const previewImage = activeColorObj?.image || quickAddProduct.image;

  function handleConfirm() {
    if (!quickAddProduct) return;
    addToCart(
      {
        productId: quickAddProduct.id,
        name: quickAddProduct.name,
        image: previewImage,
        price: quickAddProduct.price,
        oldPrice: quickAddProduct.oldPrice,
        color: selectedColor || "Unique",
        size: selectedSize || "M",
        quantity,
      },
      true,
    );
    setQuickAddProduct(null);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setQuickAddProduct(null)}
    >
      <div
        className="relative w-full max-w-lg border border-border bg-background p-6 md:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickAddProduct(null)}
          aria-label="Fermer"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center border border-border/70 text-foreground/70 hover:border-foreground hover:text-foreground transition"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="eyebrow text-muted-foreground">— Sélection rapide</p>

        <div className="mt-4 flex gap-4">
          <div className="h-28 w-22 shrink-0 overflow-hidden bg-muted border border-border/60">
            <img
              src={previewImage}
              alt={quickAddProduct.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 pr-6">
            <h3 className="font-display text-2xl leading-tight">{quickAddProduct.name}</h3>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="font-mono text-base font-medium text-foreground">
                {formatDT(quickAddProduct.price)}
              </span>
              {quickAddProduct.oldPrice && quickAddProduct.oldPrice > quickAddProduct.price ? (
                <span className="font-mono text-xs text-muted-foreground line-through">
                  {formatDT(quickAddProduct.oldPrice)}
                </span>
              ) : null}
            </div>
            <RouterLink
              to={`/product/${quickAddProduct.id}`}
              onClick={() => setQuickAddProduct(null)}
              className="mt-2 inline-block eyebrow text-[10px] text-accent border-b border-accent/50 pb-0.5 hover:border-accent"
            >
              Voir la fiche complète →
            </RouterLink>
          </div>
        </div>

        {/* Color selection */}
        {quickAddProduct.colors.length > 0 ? (
          <div className="mt-6">
            <div className="eyebrow text-muted-foreground">
              Couleur · <span className="text-foreground">{selectedColor}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {quickAddProduct.colors.map((color) => {
                const active = color.name === selectedColor;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    className={`flex items-center gap-2 border px-3 py-1.5 text-xs transition ${
                      active
                        ? "border-foreground bg-secondary text-foreground"
                        : "border-border/70 text-foreground/70 hover:border-foreground/60"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-foreground/30"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Size selection */}
        {quickAddProduct.sizes.length > 0 ? (
          <div className="mt-6">
            <div className="eyebrow text-muted-foreground">
              Taille ·{" "}
              <span className="text-foreground">
                {selectedSize}
                {SIZE_EU_MAP[selectedSize] ? ` (${SIZE_EU_MAP[selectedSize]} EU)` : ""}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {quickAddProduct.sizes.map((size) => {
                const active = size === selectedSize;
                const sizeStock = getSizeStock(quickAddProduct, size);
                const soldOut = sizeStock === 0;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={soldOut}
                    onClick={() => {
                      setSelectedSize(size);
                      setQuantity((q) => Math.min(q, Math.max(1, sizeStock)));
                    }}
                    className={`min-w-12 border px-3 py-2 font-mono text-xs transition ${
                      soldOut
                        ? "border-border/40 text-muted-foreground/40 line-through cursor-not-allowed"
                        : active
                          ? "border-foreground bg-primary text-primary-foreground"
                          : "border-border/70 text-foreground/75 hover:border-foreground"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Quantity + Confirm */}
        <div className="mt-7 flex items-center gap-3">
          <div className="flex items-center border border-border/80">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-3 text-foreground/75 hover:text-foreground"
              aria-label="Diminuer la quantité"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-9 text-center font-mono text-sm">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="px-3 py-3 text-foreground/75 hover:text-foreground"
              aria-label="Augmenter la quantité"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 inline-flex items-center justify-center gap-2.5 bg-primary text-primary-foreground px-6 py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Confirmer · {formatDT(quickAddProduct.price * quantity)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
