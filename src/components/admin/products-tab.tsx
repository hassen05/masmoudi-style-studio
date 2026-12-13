import { useRef, useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";

import { ImageUploadField } from "@/components/admin/image-upload-field";
import { uploadCatalogImage } from "@/lib/image-upload";
import {
  getDefaultStockForSizes,
  getTotalStock,
  type Product,
  type ProductColor,
} from "@/data/seed";
import { formatDT } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

const ALL_SIZES = ["S", "M", "L", "XL", "XXL", "3XL"];

const inputClass =
  "w-full border border-border/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-foreground";

type ProductFormState = {
  name: string;
  sku: string;
  categorySlug: string;
  price: string;
  oldPrice: string;
  image: string;
  hoverImage: string;
  extraGallery: string[];
  description: string;
  detailsText: string;
  modelNote: string;
  colors: ProductColor[];
  sizes: string[];
  stockBySize: Record<string, number>;
  featured: boolean;
  inStock: boolean;
};

function makeEmptyForm(defaultCategorySlug: string): ProductFormState {
  const defaultSizes = ["S", "M", "L", "XL"];
  return {
    name: "",
    sku: "",
    categorySlug: defaultCategorySlug,
    price: "",
    oldPrice: "",
    image: "",
    hoverImage: "",
    extraGallery: [],
    description: "",
    detailsText: "",
    modelNote: "",
    colors: [{ name: "Noir", hex: "#1B1B1B" }],
    sizes: defaultSizes,
    stockBySize: getDefaultStockForSizes(defaultSizes, true),
    featured: true,
    inStock: true,
  };
}

export function AdminProductsTab() {
  const { products, categories, createProduct, updateProduct, deleteProduct } = useStudioStore();
  const defaultCat = categories[0]?.slug ?? "tailleur";

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(() => makeEmptyForm(defaultCat));
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#7A583B");
  const [filterCat, setFilterCat] = useState("");
  const [error, setError] = useState("");
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const categoryNameBySlug = new Map(categories.map((c) => [c.slug, c.name]));

  const visibleProducts = filterCat
    ? products.filter((p) => p.categorySlug === filterCat)
    : products;

  function startEdit(product: Product) {
    setEditingId(product.id);
    setError("");
    const extraGallery = product.gallery.filter(
      (img) => img !== product.image && img !== product.hoverImage,
    );
    setForm({
      name: product.name,
      sku: product.sku,
      categorySlug: product.categorySlug,
      price: String(product.price),
      oldPrice: product.oldPrice ? String(product.oldPrice) : "",
      image: product.image,
      hoverImage: product.hoverImage ?? "",
      extraGallery,
      description: product.description,
      detailsText: product.details.join("\n"),
      modelNote: product.modelNote ?? "",
      colors: product.colors.length > 0 ? product.colors.map((c) => ({ ...c })) : [],
      sizes: [...product.sizes],
      stockBySize:
        product.stockBySize && Object.keys(product.stockBySize).length > 0
          ? { ...product.stockBySize }
          : getDefaultStockForSizes(product.sizes, product.inStock),
      featured: product.featured,
      inStock: product.inStock,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(makeEmptyForm(defaultCat));
    setNewColorName("");
    setNewColorHex("#7A583B");
    setError("");
  }

  function toggleSize(size: string) {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists ? prev.sizes.filter((s) => s !== size) : [...prev.sizes, size];
      const nextStock = { ...prev.stockBySize };
      if (!exists && typeof nextStock[size] !== "number") {
        nextStock[size] = 5;
      }
      return { ...prev, sizes: nextSizes, stockBySize: nextStock };
    });
  }

  function setStockForSize(size: string, value: number) {
    setForm((prev) => ({
      ...prev,
      stockBySize: {
        ...prev.stockBySize,
        [size]: Math.max(0, Math.floor(Number.isFinite(value) ? value : 0)),
      },
    }));
  }

  function addColorSwatch() {
    const trimmed = newColorName.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { name: trimmed, hex: newColorHex }],
    }));
    setNewColorName("");
  }

  function removeColorSwatch(index: number) {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index),
    }));
  }

  async function handleExtraGalleryFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const encoded: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        encoded.push(await uploadCatalogImage(file, "products"));
      } catch {
        // Skip unreadable or failed image file.
      }
    }
    if (encoded.length > 0) {
      setForm((prev) => ({
        ...prev,
        extraGallery: [...prev.extraGallery, ...encoded],
      }));
    }
    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const priceNum = Number(form.price);
    const oldPriceNum = form.oldPrice.trim() ? Number(form.oldPrice) : undefined;

    if (!name || !Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Veuillez renseigner un nom et un prix valide en DT.");
      return;
    }
    if (!form.image.trim()) {
      setError("Veuillez importer une image principale depuis votre appareil.");
      return;
    }

    const activeSizes = form.sizes.length > 0 ? form.sizes : ["M", "L"];
    const cleanStock: Record<string, number> = {};
    for (const size of activeSizes) {
      cleanStock[size] = Math.max(0, Math.floor(form.stockBySize[size] ?? 0));
    }
    const totalUnits = Object.values(cleanStock).reduce((s, n) => s + n, 0);

    const gallery = Array.from(
      new Set([
        form.image.trim(),
        ...(form.hoverImage.trim() ? [form.hoverImage.trim()] : []),
        ...form.extraGallery,
      ]),
    );

    const payload = {
      name,
      sku: form.sku.trim() || `MB-${Math.floor(100 + Math.random() * 900)}`,
      categorySlug: form.categorySlug || defaultCat,
      price: priceNum,
      oldPrice:
        oldPriceNum && Number.isFinite(oldPriceNum) && oldPriceNum > priceNum
          ? oldPriceNum
          : undefined,
      image: form.image.trim(),
      hoverImage: form.hoverImage.trim() || undefined,
      gallery,
      description: form.description.trim() || "Pièce façonnée dans nos ateliers de Tunis.",
      details: form.detailsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      modelNote: form.modelNote.trim() || undefined,
      colors: form.colors.length > 0 ? form.colors : [{ name: "Unique", hex: "#2A2927" }],
      sizes: activeSizes,
      stockBySize: cleanStock,
      featured: form.featured,
      inStock: form.inStock && totalUnits > 0,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      createProduct(payload);
    }
    resetForm();
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-5 border border-border/80 bg-secondary/30 p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow text-accent">
              {editingId ? "— Modifier la pièce" : "— Nouvelle pièce"}
            </p>
            <h2 className="font-display text-3xl mt-1">
              {editingId ? "Édition produit" : "Ajouter au catalogue"}
            </h2>
          </div>
          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-muted-foreground underline hover:text-foreground"
            >
              Annuler
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="space-y-1 sm:col-span-2">
            <span className="eyebrow text-[10px] text-muted-foreground">Nom *</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Manteau Croisé Laine de Biella"
              className={inputClass}
              required
            />
          </label>

          <label className="space-y-1">
            <span className="eyebrow text-[10px] text-muted-foreground">Catégorie *</span>
            <select
              value={form.categorySlug}
              onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
              className={inputClass}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="eyebrow text-[10px] text-muted-foreground">SKU</span>
            <input
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="MB-TLR-009"
              className={inputClass}
            />
          </label>

          <label className="space-y-1">
            <span className="eyebrow text-[10px] text-muted-foreground">Prix (DT) *</span>
            <input
              type="number"
              min="1"
              step="0.5"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="240"
              className={inputClass}
              required
            />
          </label>

          <label className="space-y-1">
            <span className="eyebrow text-[10px] text-muted-foreground">
              Ancien prix (DT, promo)
            </span>
            <input
              type="number"
              min="1"
              step="0.5"
              value={form.oldPrice}
              onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
              placeholder="290"
              className={inputClass}
            />
          </label>

          <div className="sm:col-span-2">
            <ImageUploadField
              label="Image principale"
              value={form.image}
              onChange={(next) => setForm({ ...form, image: next })}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              label="Image secondaire (au survol, optionnel)"
              value={form.hoverImage}
              onChange={(next) => setForm({ ...form, hoverImage: next })}
            />
          </div>

          {/* Multi-photo gallery upload */}
          <div className="sm:col-span-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow text-[10px] text-muted-foreground">
                Photos supplémentaires de galerie ({form.extraGallery.length})
              </span>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 border border-border/80 px-2.5 py-1 eyebrow text-[9px] text-foreground hover:border-foreground transition"
              >
                <ImagePlus className="h-3 w-3 text-accent" />
                <span>Ajouter photos</span>
              </button>
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handleExtraGalleryFiles(e.target.files)}
                className="sr-only"
              />
            </div>

            {form.extraGallery.length > 0 ? (
              <div className="grid grid-cols-4 gap-2">
                {form.extraGallery.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[3/4] overflow-hidden border border-border/70 bg-muted"
                  >
                    <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          extraGallery: prev.extraGallery.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Supprimer cette photo"
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-background/85 text-foreground hover:text-red-300"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Visual Color Picker */}
          <div className="sm:col-span-2 space-y-2">
            <span className="eyebrow text-[10px] text-muted-foreground">Couleurs disponibles</span>
            <div className="flex gap-2">
              <input
                type="color"
                value={newColorHex}
                onChange={(e) => setNewColorHex(e.target.value)}
                aria-label="Choisir une couleur"
                className="h-10 w-12 shrink-0 cursor-pointer border border-border/80 bg-background p-1"
              />
              <input
                type="text"
                value={newColorName}
                onChange={(e) => setNewColorName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addColorSwatch();
                  }
                }}
                placeholder="Nom de couleur (ex. Tabac, Marine...)"
                className={inputClass}
              />
              <button
                type="button"
                onClick={addColorSwatch}
                className="shrink-0 border border-border/80 bg-background px-3.5 text-xs hover:border-foreground transition"
              >
                Ajouter
              </button>
            </div>

            {form.colors.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {form.colors.map((color, idx) => (
                  <span
                    key={`${color.name}-${idx}`}
                    className="inline-flex items-center gap-2 border border-border/70 bg-background/60 px-2.5 py-1 text-xs"
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-foreground/30"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                    <button
                      type="button"
                      onClick={() => removeColorSwatch(idx)}
                      aria-label={`Retirer ${color.name}`}
                      className="text-muted-foreground hover:text-red-300"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {/* Sizes + Per-Size Stock */}
          <div className="space-y-2 sm:col-span-2">
            <span className="eyebrow text-[10px] text-muted-foreground">
              Tailles & Stock par taille
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ALL_SIZES.map((size) => {
                const active = form.sizes.includes(size);
                return (
                  <div
                    key={size}
                    className={`border p-2 space-y-1.5 text-center transition ${
                      active
                        ? "border-foreground/70 bg-background/80"
                        : "border-border/50 bg-background/30 opacity-60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`w-full py-1 font-mono text-xs transition ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground/70 hover:text-foreground"
                      }`}
                    >
                      {size}
                    </button>
                    {active ? (
                      <input
                        type="number"
                        min="0"
                        value={form.stockBySize[size] ?? 0}
                        onChange={(e) => setStockForSize(size, Number(e.target.value))}
                        aria-label={`Stock taille ${size}`}
                        className="w-full border border-border/70 bg-background px-1 py-1 text-center font-mono text-xs focus:border-foreground focus:outline-none"
                      />
                    ) : (
                      <div className="py-1 font-mono text-[10px] text-muted-foreground">—</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <label className="space-y-1 sm:col-span-2">
            <span className="eyebrow text-[10px] text-muted-foreground">Description</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Coupe, matière, finitions..."
              className={`${inputClass} min-h-20 resize-y`}
            />
          </label>

          <label className="space-y-1 sm:col-span-2">
            <span className="eyebrow text-[10px] text-muted-foreground">
              Points clés (1 par ligne)
            </span>
            <textarea
              value={form.detailsText}
              onChange={(e) => setForm({ ...form, detailsText: e.target.value })}
              placeholder={"100% laine vierge\nConfectionné à La Marsa"}
              className={`${inputClass} min-h-20 resize-y`}
            />
          </label>

          <label className="space-y-1 sm:col-span-2">
            <span className="eyebrow text-[10px] text-muted-foreground">
              Note taille / mannequin
            </span>
            <input
              value={form.modelNote}
              onChange={(e) => setForm({ ...form, modelNote: e.target.value })}
              placeholder="Le mannequin mesure 183 cm et porte du M."
              className={inputClass}
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="accent-accent"
            />
            <span>Afficher sur l'accueil</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
              className="accent-accent"
            />
            <span>En stock</span>
          </label>
        </div>

        {error ? <p className="text-xs text-red-300">{error}</p> : null}

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{editingId ? "Enregistrer les modifications" : "Ajouter la pièce"}</span>
        </button>
      </form>

      {/* Inventory List */}
      <div className="xl:col-span-7 border border-border/80 bg-card/40 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow text-muted-foreground">— Catalogue</p>
            <h2 className="font-display text-3xl mt-1">Produits ({visibleProducts.length})</h2>
          </div>

          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="border border-border/80 bg-background px-3 py-2 text-xs text-foreground focus:outline-none"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {visibleProducts.map((product) => {
            const totalUnits = getTotalStock(product);
            return (
              <div
                key={product.id}
                className="flex flex-col sm:flex-row gap-4 border border-border/70 bg-background/50 p-4"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden bg-muted border border-border/50">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="eyebrow text-[10px] text-muted-foreground">
                        {categoryNameBySlug.get(product.categorySlug) ?? product.categorySlug} ·{" "}
                        <span className="font-mono">{product.sku}</span>
                      </p>
                      <RouterLink
                        to={`/product/${product.id}`}
                        className="font-display text-2xl leading-tight hover:text-accent transition"
                      >
                        {product.name}
                      </RouterLink>
                    </div>

                    <div className="text-right font-mono">
                      <div className="text-sm font-medium text-accent">
                        {formatDT(product.price)}
                      </div>
                      {product.oldPrice ? (
                        <div className="text-xs text-muted-foreground line-through">
                          {formatDT(product.oldPrice)}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`border px-2 py-0.5 font-mono ${
                        !product.inStock || totalUnits === 0
                          ? "border-red-500/40 bg-red-500/10 text-red-300"
                          : totalUnits <= 5
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                            : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      }`}
                    >
                      {!product.inStock || totalUnits === 0
                        ? "Épuisé"
                        : `Stock : ${totalUnits} unités`}
                    </span>
                    {product.featured ? (
                      <span className="border border-accent/40 bg-accent/10 px-2 py-0.5 text-accent">
                        Accueil
                      </span>
                    ) : null}
                    <span className="text-muted-foreground font-mono text-[10px]">
                      {product.sizes
                        .map((s) => `${s}:${product.stockBySize?.[s] ?? 0}`)
                        .join(" · ")}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateProduct(product.id, { inStock: !product.inStock })}
                      className="border border-border/70 px-3 py-1.5 text-xs hover:border-foreground transition"
                    >
                      {product.inStock ? "Marquer épuisé" : "Remettre en stock"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="inline-flex items-center gap-1.5 border border-border/70 px-3 py-1.5 text-xs hover:border-foreground transition"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Modifier</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Supprimer "${product.name}" ?`)) {
                          deleteProduct(product.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 border border-border/70 px-3 py-1.5 text-xs text-red-300 hover:border-red-400 transition"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Supprimer</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
