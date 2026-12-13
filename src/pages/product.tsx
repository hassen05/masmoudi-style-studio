import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { FreeShippingBar } from "@/components/free-shipping-bar";
import { OrderLanguageToggle } from "@/components/order-language-toggle";
import { ProductCard } from "@/components/product-card";
import { ProductReviews, StarRow } from "@/components/product-reviews";
import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-chrome";
import { ORDER_COPY, useOrderLang } from "@/data/order-i18n";
import { getSizeStock, type Order } from "@/data/seed";
import {
  FREE_SHIPPING_THRESHOLD_DT,
  SHIPPING_FEE_DT,
  SIZE_EU_MAP,
  TUNISIAN_GOVERNORATES,
  computeDiscountPercent,
  formatDT,
  getGovernorateLabel,
} from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";
import { usePageMeta } from "@/lib/use-page-meta";

const fieldClass =
  "w-full border border-border/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-foreground";

export default function ProductPage({ productId }: { productId: string }) {
  const {
    products,
    categories,
    reviews,
    currentUser,
    isWishlisted,
    toggleWishlist,
    addToCart,
    placeOrder,
  } = useStudioStore();

  const product = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId],
  );

  const category = useMemo(
    () => (product ? (categories.find((c) => c.slug === product.categorySlug) ?? null) : null),
    [categories, product],
  );

  const categoryNameBySlug = useMemo(
    () => new Map(categories.map((c) => [c.slug, c.name])),
    [categories],
  );

  usePageMeta({
    title: product ? `${product.name} — Marco Benucci` : "Pièce introuvable — Marco Benucci",
    description: product?.description ?? "Fiche produit Marco Benucci.",
  });

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const set = new Set<string>([
      product.image,
      ...(product.hoverImage ? [product.hoverImage] : []),
      ...product.gallery,
      ...product.colors.map((c) => c.image).filter((v): v is string => Boolean(v)),
    ]);
    return Array.from(set).filter(Boolean);
  }, [product]);

  const { lang, setLang, isAr } = useOrderLang();
  const t = ORDER_COPY[lang];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [fullName, setFullName] = useState(currentUser?.name ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [governorate, setGovernorate] = useState(currentUser?.governorate ?? "Tunis");
  const [address, setAddress] = useState(currentUser?.address ?? "");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedColor(product.colors[0]?.name ?? "Unique");
    const firstAvailable =
      product.sizes.find((s) => getSizeStock(product, s) > 0) ?? product.sizes[0] ?? "M";
    setSelectedSize(firstAvailable);
    setQuantity(1);
    setConfirmedOrder(null);
    setFormError("");
  }, [product]);

  useEffect(() => {
    if (!currentUser) return;
    setFullName((prev) => prev || currentUser.name);
    setPhone((prev) => prev || currentUser.phone || "");
    setGovernorate((prev) => prev || currentUser.governorate || "Tunis");
    setAddress((prev) => prev || currentUser.address || "");
  }, [currentUser]);

  if (!product) {
    return (
      <main className="min-h-screen bg-background text-foreground flex flex-col">
        <SiteHeader variant="inner" />
        <section className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
          <p className="eyebrow text-muted-foreground">Pièce introuvable</p>
          <h1 className="font-display text-5xl mt-4">Cette pièce n'est plus disponible.</h1>
          <RouterLink
            to="/collections"
            className="mt-8 bg-primary text-primary-foreground px-7 py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
          >
            Retour à la boutique
          </RouterLink>
        </section>
        <SiteFooter />
      </main>
    );
  }

  const liked = isWishlisted(product.id);
  const discount = computeDiscountPercent(product.price, product.oldPrice);
  const selectedSizeStock = getSizeStock(product, selectedSize);
  const maxQty = Math.max(1, selectedSizeStock);
  const productReviews = reviews.filter((r) => r.productId === product.id && r.approved);
  const avgRating =
    productReviews.length > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      : 0;
  const subtotal = product.price * quantity;
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD_DT ? 0 : SHIPPING_FEE_DT;
  const total = subtotal + shippingFee;
  const activeImage = galleryImages[activeImageIdx] ?? product.image;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, 4);

  function handleSelectColor(colorName: string, colorImage?: string) {
    setSelectedColor(colorName);
    if (colorImage) {
      const idx = galleryImages.indexOf(colorImage);
      if (idx >= 0) setActiveImageIdx(idx);
    }
  }

  function handleAddToCart() {
    if (!product) return;
    addToCart(
      {
        productId: product.id,
        name: product.name,
        image: activeImage,
        price: product.price,
        oldPrice: product.oldPrice,
        color: selectedColor || "Unique",
        size: selectedSize || "M",
        quantity,
      },
      true,
    );
  }

  async function handleExpressCodOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setFormError(t.validationError);
      return;
    }
    setFormError("");
    try {
      const order = await placeOrder({
        customer: {
          fullName,
          phone,
          email: currentUser?.email,
          governorate,
          address,
          notes,
        },
        items: [
          {
            productId: product.id,
            name: product.name,
            image: activeImage,
            price: product.price,
            oldPrice: product.oldPrice,
            color: selectedColor || "Unique",
            size: selectedSize || "M",
            quantity,
          },
        ],
        clearCartAfter: false,
      });
      setConfirmedOrder(order);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : t.validationError);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      <section className="px-6 md:px-12 py-8 md:py-12">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumbs */}
          <nav
            aria-label="Fil d'Ariane"
            className="flex flex-wrap items-center gap-2 eyebrow text-[10px] text-muted-foreground mb-8"
          >
            <RouterLink to="/" className="hover:text-foreground transition">
              Accueil
            </RouterLink>
            <ChevronRight className="h-3 w-3" />
            <RouterLink to="/collections" className="hover:text-foreground transition">
              Boutique
            </RouterLink>
            {category ? (
              <>
                <ChevronRight className="h-3 w-3" />
                <RouterLink
                  to={`/collections?category=${encodeURIComponent(category.slug)}`}
                  className="hover:text-foreground transition"
                >
                  {category.name}
                </RouterLink>
              </>
            ) : null}
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground/80 truncate">{product.name}</span>
          </nav>

          {/* Main 2-column PDP grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
            {/* Left: Sticky Media Gallery */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div className="flex flex-col-reverse sm:flex-row gap-3">
                {/* Thumbnail rail */}
                {galleryImages.length > 1 ? (
                  <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={img + idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`relative aspect-[3/4] w-16 sm:w-20 shrink-0 overflow-hidden border transition ${
                          idx === activeImageIdx
                            ? "border-foreground opacity-100"
                            : "border-border/60 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img src={img} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                ) : null}

                {/* Main Portrait Viewer */}
                <div className="relative flex-1 aspect-[3/4] overflow-hidden bg-muted border border-border/60">
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />

                  {discount ? (
                    <span className="absolute top-4 left-4 bg-accent px-2.5 py-1 font-mono text-xs font-semibold text-cream">
                      -{discount}%
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={liked ? "Retirer des favoris" : "Ajouter aux favoris"}
                    className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm border border-border/70 text-foreground hover:border-foreground transition"
                  >
                    <Heart className={`h-4 w-4 ${liked ? "fill-accent text-accent" : ""}`} />
                  </button>

                  {galleryImages.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIdx(
                            (prev) => (prev - 1 + galleryImages.length) % galleryImages.length,
                          )
                        }
                        aria-label="Photo précédente"
                        className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/75 backdrop-blur-sm border border-border/70 text-foreground hover:border-foreground"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev + 1) % galleryImages.length)
                        }
                        aria-label="Photo suivante"
                        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-background/75 backdrop-blur-sm border border-border/70 text-foreground hover:border-foreground"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Right: Product Info + Express COD Checkout Card */}
            <div className="lg:col-span-6 space-y-6">
              <div className="border-b border-border/70 pb-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="eyebrow text-accent">{category?.name ?? product.categorySlug}</p>
                  <span className="font-mono text-xs text-muted-foreground">
                    SKU : {product.sku}
                  </span>
                </div>

                <h1 className="font-display text-4xl md:text-5xl leading-[1.02] mt-3">
                  {product.name}
                </h1>

                {productReviews.length > 0 ? (
                  <a
                    href="#reviews"
                    className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition"
                  >
                    <StarRow rating={avgRating} />
                    <span>
                      {avgRating.toFixed(1).replace(".", ",")}/5 ({productReviews.length} avis)
                    </span>
                  </a>
                ) : null}

                <div className="mt-4 flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-2xl font-semibold text-foreground">
                    {formatDT(product.price)}
                  </span>
                  {product.oldPrice && product.oldPrice > product.price ? (
                    <>
                      <span className="font-mono text-base text-muted-foreground line-through">
                        {formatDT(product.oldPrice)}
                      </span>
                      <span className="border border-accent/40 bg-accent/15 px-2 py-0.5 font-mono text-xs text-accent">
                        Économisez {formatDT(product.oldPrice - product.price)}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>

              {/* Variants */}
              <div className="space-y-5">
                {product.colors.length > 0 ? (
                  <div>
                    <div className="eyebrow text-muted-foreground">
                      Couleur · <span className="text-foreground">{selectedColor}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {product.colors.map((color) => {
                        const active = selectedColor === color.name;
                        return (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => handleSelectColor(color.name, color.image)}
                            className={`flex items-center gap-2 border px-3.5 py-2 text-xs transition ${
                              active
                                ? "border-foreground bg-secondary text-foreground"
                                : "border-border/70 text-foreground/75 hover:border-foreground/60"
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

                {product.sizes.length > 0 ? (
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="eyebrow text-muted-foreground">
                        Taille ·{" "}
                        <span className="text-foreground">
                          {selectedSize}
                          {SIZE_EU_MAP[selectedSize] ? ` (${SIZE_EU_MAP[selectedSize]} EU)` : ""}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[11px] ${
                          selectedSizeStock === 0
                            ? "text-red-300"
                            : selectedSizeStock <= 3
                              ? "text-amber-300"
                              : "text-emerald-300"
                        }`}
                      >
                        {selectedSizeStock === 0
                          ? "Épuisé dans cette taille"
                          : selectedSizeStock <= 3
                            ? `Plus que ${selectedSizeStock} en stock`
                            : `En stock (${selectedSizeStock})`}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {product.sizes.map((size) => {
                        const active = selectedSize === size;
                        const sizeStock = getSizeStock(product, size);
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
                            className={`min-w-12 border px-3.5 py-2.5 font-mono text-xs transition ${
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
              </div>

              {/* Inline Description & Fit */}
              <div className="space-y-3 text-sm text-foreground/75 leading-relaxed">
                <p>{product.description}</p>
                {product.details.length > 0 ? (
                  <ul className="space-y-1.5 pt-1">
                    {product.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {product.modelNote ? (
                  <p className="border-l-2 border-accent/60 pl-3 text-xs text-muted-foreground italic">
                    {product.modelNote}
                  </p>
                ) : null}
              </div>

              {/* Express COD Order Box */}
              {!product.inStock ? (
                <div className="border border-border bg-secondary/40 p-6 text-center">
                  <p className="font-display text-2xl">Pièce momentanément épuisée</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Contactez notre atelier pour connaître le prochain réassort.
                  </p>
                </div>
              ) : confirmedOrder ? (
                <div
                  dir={isAr ? "rtl" : "ltr"}
                  style={isAr ? { fontFamily: "'Cairo', sans-serif" } : undefined}
                  className="border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <p
                          className={
                            isAr
                              ? "text-xs font-semibold text-emerald-300"
                              : "eyebrow text-emerald-300"
                          }
                        >
                          {t.confirmedEyebrow}
                        </p>
                        <h2
                          className={
                            isAr ? "text-2xl font-bold mt-1" : "font-display text-3xl mt-1"
                          }
                        >
                          {t.thanksPrefix} {confirmedOrder.customer.fullName}
                        </h2>
                        <p className="mt-2 text-sm text-foreground/80 leading-relaxed">
                          {t.confirmedBodyPrefix}{" "}
                          <span className="font-mono font-semibold text-foreground" dir="ltr">
                            {confirmedOrder.orderNumber}
                          </span>{" "}
                          {t.confirmedBodyMid}{" "}
                          <strong className="font-mono">
                            {formatDT(confirmedOrder.total, lang)}
                          </strong>{" "}
                          {t.confirmedBodyTo}{" "}
                          {getGovernorateLabel(confirmedOrder.customer.governorate, lang)}.
                        </p>
                      </div>
                    </div>
                    <OrderLanguageToggle lang={lang} onChange={setLang} />
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <RouterLink
                      to="/account?tab=orders"
                      className={`bg-primary text-primary-foreground px-5 py-2.5 hover:bg-accent hover:text-accent-foreground transition ${
                        isAr ? "text-xs font-semibold" : "eyebrow"
                      }`}
                    >
                      {t.trackOrdersCta}
                    </RouterLink>
                    <button
                      type="button"
                      onClick={() => setConfirmedOrder(null)}
                      className={`border border-border px-5 py-2.5 text-foreground/80 hover:border-foreground transition ${
                        isAr ? "text-xs font-semibold" : "eyebrow"
                      }`}
                    >
                      {t.orderAnotherCta}
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleExpressCodOrder}
                  dir={isAr ? "rtl" : "ltr"}
                  style={isAr ? { fontFamily: "'Cairo', sans-serif" } : undefined}
                  className="border border-dashed border-accent/55 bg-secondary/30 p-5 md:p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p
                        className={
                          isAr ? "text-xs font-semibold text-accent" : "eyebrow text-accent"
                        }
                      >
                        {t.expressEyebrow}
                      </p>
                      <h2
                        className={
                          isAr
                            ? "text-2xl font-bold mt-1"
                            : "font-display text-2xl md:text-3xl mt-1"
                        }
                      >
                        {t.expressTitle}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <OrderLanguageToggle lang={lang} onChange={setLang} />
                      <ShieldCheck className="h-5 w-5 text-accent shrink-0 hidden sm:block" />
                    </div>
                  </div>

                  <FreeShippingBar subtotal={subtotal} lang={lang} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="space-y-1.5">
                      <span
                        className={
                          isAr
                            ? "text-xs font-medium text-muted-foreground"
                            : "eyebrow text-[10px] text-muted-foreground"
                        }
                      >
                        {t.fullNameLabel}
                      </span>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={t.fullNamePlaceholder}
                        className={fieldClass}
                        required
                      />
                    </label>

                    <label className="space-y-1.5">
                      <span
                        className={
                          isAr
                            ? "text-xs font-medium text-muted-foreground"
                            : "eyebrow text-[10px] text-muted-foreground"
                        }
                      >
                        {t.phoneLabel}
                      </span>
                      <input
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.phonePlaceholder}
                        className={`${fieldClass} ${isAr ? "text-right" : ""}`}
                        required
                      />
                    </label>

                    <label className="space-y-1.5">
                      <span
                        className={
                          isAr
                            ? "text-xs font-medium text-muted-foreground"
                            : "eyebrow text-[10px] text-muted-foreground"
                        }
                      >
                        {t.governorateLabel}
                      </span>
                      <select
                        value={governorate}
                        onChange={(e) => setGovernorate(e.target.value)}
                        className={fieldClass}
                      >
                        {TUNISIAN_GOVERNORATES.map((gov) => (
                          <option key={gov} value={gov}>
                            {getGovernorateLabel(gov, lang)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-1.5">
                      <span
                        className={
                          isAr
                            ? "text-xs font-medium text-muted-foreground"
                            : "eyebrow text-[10px] text-muted-foreground"
                        }
                      >
                        {t.addressLabel}
                      </span>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={t.addressPlaceholder}
                        className={fieldClass}
                        required
                      />
                    </label>

                    <label className="space-y-1.5 sm:col-span-2">
                      <span
                        className={
                          isAr
                            ? "text-xs font-medium text-muted-foreground"
                            : "eyebrow text-[10px] text-muted-foreground"
                        }
                      >
                        {t.notesLabel}
                      </span>
                      <input
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.notesPlaceholder}
                        className={fieldClass}
                      />
                    </label>
                  </div>

                  {/* Live Order Summary */}
                  <div className="border border-border/70 bg-background/60 p-4 space-y-2 text-sm">
                    <div
                      className={
                        isAr
                          ? "text-xs font-semibold text-muted-foreground mb-2"
                          : "eyebrow text-[10px] text-muted-foreground mb-2"
                      }
                    >
                      {t.summaryHeading}
                    </div>
                    <div className="flex justify-between gap-4 text-foreground/85">
                      <span className="truncate">
                        {quantity} × {product.name} ({selectedColor}, {selectedSize})
                      </span>
                      <span className="font-mono shrink-0">{formatDT(subtotal, lang)}</span>
                    </div>
                    <div className="flex justify-between text-foreground/70">
                      <span>
                        {t.shippingLabel} ({getGovernorateLabel(governorate, lang)})
                      </span>
                      <span className="font-mono">
                        {shippingFee === 0 ? (
                          <span className="text-emerald-300">{t.freeLabel}</span>
                        ) : (
                          formatDT(shippingFee, lang)
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border/70 pt-2.5 font-medium text-base">
                      <span>{t.totalCodLabel}</span>
                      <span className="font-mono text-accent">{formatDT(total, lang)}</span>
                    </div>
                  </div>

                  {formError ? <p className="text-xs text-red-300">{formError}</p> : null}

                  {/* Quantity + COD Submit + Add to Cart */}
                  <div className="space-y-2.5">
                    <div className="flex items-stretch gap-3">
                      <div
                        dir="ltr"
                        className="flex items-center border border-border/80 bg-background"
                      >
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="px-3.5 py-3 text-foreground/75 hover:text-foreground"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center font-mono text-sm">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                          className="px-3.5 py-3 text-foreground/75 hover:text-foreground"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="submit"
                        className={`flex-1 bg-primary text-primary-foreground px-6 py-3.5 hover:bg-accent hover:text-accent-foreground transition ${
                          isAr ? "text-sm font-bold" : "eyebrow"
                        }`}
                      >
                        {t.orderNowCta} · {formatDT(total, lang)}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={`flex w-full items-center justify-center gap-2 border border-foreground/40 py-3.5 text-foreground hover:border-foreground hover:bg-secondary/60 transition ${
                        isAr ? "text-xs font-semibold" : "eyebrow"
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>{t.addToCartCta}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-1">
                    <Truck className="h-3.5 w-3.5 text-accent shrink-0" />
                    <span>{t.deliveryTrust}</span>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Product Customer Reviews */}
          <ProductReviews productId={product.id} />

          {/* Related Products */}
          {relatedProducts.length > 0 ? (
            <div className="mt-20 pt-14 border-t border-border/70">
              <div className="flex items-end justify-between gap-4 mb-10">
                <div>
                  <p className="eyebrow text-muted-foreground">— Dans la même catégorie</p>
                  <h2 className="font-display text-4xl md:text-5xl mt-2">
                    Complétez la silhouette
                  </h2>
                </div>
                <RouterLink
                  to={`/collections?category=${encodeURIComponent(product.categorySlug)}`}
                  className="eyebrow border-b border-foreground/40 pb-1 hover:text-accent transition"
                >
                  Voir tout →
                </RouterLink>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
                {relatedProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    product={item}
                    categoryLabel={categoryNameBySlug.get(item.categorySlug) ?? item.categorySlug}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
