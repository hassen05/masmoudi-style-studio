import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, ShieldCheck, ShoppingBag, Truck } from "lucide-react";

import { FreeShippingBar } from "@/components/free-shipping-bar";
import { OrderLanguageToggle } from "@/components/order-language-toggle";
import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-chrome";
import { ORDER_COPY, useOrderLang } from "@/data/order-i18n";
import type { Order } from "@/data/seed";
import { SIZE_EU_MAP, TUNISIAN_GOVERNORATES, formatDT, getGovernorateLabel } from "@/data/tunisia";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";
import { usePageMeta } from "@/lib/use-page-meta";

const inputClass =
  "w-full border border-border/80 bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-foreground";

export default function CheckoutPage() {
  usePageMeta({
    title: "Finaliser ma commande — Marco Benucci",
    description: "Validation de commande avec paiement à la livraison partout en Tunisie.",
  });

  const { cart, cartSubtotal, cartShippingFee, cartTotal, currentUser, placeOrder } =
    useStudioStore();
  const { lang, setLang, isAr } = useOrderLang();
  const t = ORDER_COPY[lang];

  const [fullName, setFullName] = useState(currentUser?.name ?? "");
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [phone, setPhone] = useState(currentUser?.phone ?? "");
  const [governorate, setGovernorate] = useState(currentUser?.governorate ?? "Tunis");
  const [address, setAddress] = useState(currentUser?.address ?? "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setFullName((v) => v || currentUser.name);
    setEmail((v) => v || currentUser.email);
    setPhone((v) => v || currentUser.phone || "");
    setGovernorate((v) => v || currentUser.governorate || "Tunis");
    setAddress((v) => v || currentUser.address || "");
  }, [currentUser]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) {
      setError(t.emptyCartError);
      return;
    }
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError(t.validationError);
      return;
    }

    setError("");
    try {
      const order = await placeOrder({
        customer: {
          fullName,
          email,
          phone,
          governorate,
          address,
          notes,
        },
        items: cart,
        clearCartAfter: true,
      });
      setPlacedOrder(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.validationError);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      <section
        dir={isAr ? "rtl" : "ltr"}
        style={isAr ? { fontFamily: "'Cairo', sans-serif" } : undefined}
        className="flex-1 px-6 md:px-12 py-12 md:py-16"
      >
        <div className="mx-auto max-w-6xl">
          {placedOrder ? (
            <div className="mx-auto max-w-2xl border border-emerald-500/40 bg-secondary/35 p-8 md:p-10 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="h-8 w-8 text-emerald-400 shrink-0 mt-1" />
                  <div>
                    <p
                      className={
                        isAr ? "text-xs font-semibold text-emerald-300" : "eyebrow text-emerald-300"
                      }
                    >
                      {t.confirmedEyebrow}
                    </p>
                    <h1
                      className={
                        isAr
                          ? "text-3xl md:text-4xl font-bold mt-2"
                          : "font-display text-4xl md:text-5xl mt-2"
                      }
                    >
                      {t.thanksPrefix}, {placedOrder.customer.fullName}.
                    </h1>
                    <p className="mt-3 text-foreground/75 leading-relaxed">
                      {t.confirmedBodyPrefix}{" "}
                      <span className="font-mono font-semibold text-foreground" dir="ltr">
                        {placedOrder.orderNumber}
                      </span>{" "}
                      {t.confirmedBodyMid}{" "}
                      <strong className="font-mono">{formatDT(placedOrder.total, lang)}</strong>{" "}
                      {t.confirmedBodyTo}{" "}
                      <strong>{getGovernorateLabel(placedOrder.customer.governorate, lang)}</strong>
                      .
                    </p>
                  </div>
                </div>
                <OrderLanguageToggle lang={lang} onChange={setLang} />
              </div>

              <div className="border border-border/70 bg-background/60 p-5 space-y-3 text-sm">
                <div
                  className={
                    isAr
                      ? "text-xs font-semibold text-muted-foreground"
                      : "eyebrow text-muted-foreground"
                  }
                >
                  {t.summaryHeading}
                </div>
                {placedOrder.items.map((item, i) => (
                  <div
                    key={`${item.productId}-${i}`}
                    className="flex items-center justify-between gap-4 border-b border-border/50 pb-2.5"
                  >
                    <span>
                      {item.quantity} × {item.name}{" "}
                      <span className="text-muted-foreground">
                        ({item.color}, {item.size})
                      </span>
                    </span>
                    <span className="font-mono">{formatDT(item.price * item.quantity, lang)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-foreground/70">
                  <span>{t.shippingLabel}</span>
                  <span className="font-mono">
                    {placedOrder.shippingFee === 0
                      ? t.freeLabel
                      : formatDT(placedOrder.shippingFee, lang)}
                  </span>
                </div>
                <div className="flex justify-between font-medium text-base pt-2 border-t border-border/70">
                  <span>{t.totalCodLabel}</span>
                  <span className="font-mono text-accent">{formatDT(placedOrder.total, lang)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <RouterLink
                  to="/account?tab=orders"
                  className={`inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3.5 hover:bg-accent hover:text-accent-foreground transition ${
                    isAr ? "text-xs font-semibold" : "eyebrow"
                  }`}
                >
                  <span>{t.trackOrdersCta}</span>
                  <ArrowRight className={`h-3.5 w-3.5 ${isAr ? "rotate-180" : ""}`} />
                </RouterLink>
                <RouterLink
                  to="/collections"
                  className={`border border-border/80 px-6 py-3.5 text-foreground/80 hover:border-foreground transition ${
                    isAr ? "text-xs font-semibold" : "eyebrow"
                  }`}
                >
                  {t.backToShopCta}
                </RouterLink>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="mx-auto max-w-xl border border-border/70 bg-secondary/30 p-12 text-center">
              <ShoppingBag className="h-10 w-10 mx-auto text-muted-foreground" />
              <h1 className={isAr ? "text-3xl font-bold mt-5" : "font-display text-4xl mt-5"}>
                {isAr ? "سلة التسوق فارغة" : "Votre panier est vide"}
              </h1>
              <p className="mt-3 text-sm text-foreground/70">
                {isAr
                  ? "أضف بعض القطع من المتجر قبل إتمام طلبك."
                  : "Ajoutez des pièces depuis la boutique avant de valider votre commande."}
              </p>
              <RouterLink
                to="/collections"
                className={`mt-8 inline-flex items-center gap-2 bg-primary text-primary-foreground px-7 py-3.5 hover:bg-accent hover:text-accent-foreground transition ${
                  isAr ? "text-xs font-semibold" : "eyebrow"
                }`}
              >
                <span>{t.backToShopCta}</span>
                <ArrowRight className={`h-3.5 w-3.5 ${isAr ? "rotate-180" : ""}`} />
              </RouterLink>
            </div>
          ) : (
            <>
              <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p
                    className={
                      isAr
                        ? "text-xs font-semibold text-muted-foreground"
                        : "eyebrow text-muted-foreground"
                    }
                  >
                    {t.checkoutEyebrow}
                  </p>
                  <h1
                    className={
                      isAr
                        ? "text-4xl md:text-5xl font-bold mt-2"
                        : "font-display text-5xl md:text-6xl mt-2"
                    }
                  >
                    {t.checkoutTitle}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <OrderLanguageToggle lang={lang} onChange={setLang} />
                  {!currentUser ? (
                    <RouterLink
                      to="/account"
                      className={`text-accent border-b border-accent/50 pb-1 hover:border-accent ${
                        isAr ? "text-xs font-semibold" : "eyebrow"
                      }`}
                    >
                      {t.alreadyCustomerCta}
                    </RouterLink>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {t.signedInAs} <strong className="text-foreground">{currentUser.name}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="lg:col-span-7 border border-border/70 bg-secondary/30 p-6 md:p-8 space-y-6"
                >
                  <div>
                    <p
                      className={isAr ? "text-xs font-semibold text-accent" : "eyebrow text-accent"}
                    >
                      {t.deliveryEyebrow}
                    </p>
                    <h2 className={isAr ? "text-2xl font-bold mt-2" : "font-display text-3xl mt-2"}>
                      {t.deliveryTitle}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="space-y-1.5 sm:col-span-2">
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
                        className={inputClass}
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
                        className={`${inputClass} ${isAr ? "text-right" : ""}`}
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
                        {t.emailLabel}
                      </span>
                      <input
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.emailPlaceholder}
                        className={`${inputClass} ${isAr ? "text-right" : ""}`}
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
                        className={inputClass}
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
                        className={inputClass}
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
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t.notesPlaceholder}
                        className={`${inputClass} min-h-24 resize-y`}
                      />
                    </label>
                  </div>

                  {/* Payment Method */}
                  <div className="border border-accent/50 bg-background/60 p-4 flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{t.codMethodTitle}</p>
                      <p className="text-xs text-muted-foreground mt-1">{t.codMethodDesc}</p>
                    </div>
                  </div>

                  {error ? <p className="text-xs text-red-300">{error}</p> : null}

                  <button
                    type="submit"
                    className={`w-full bg-primary text-primary-foreground py-4 hover:bg-accent hover:text-accent-foreground transition ${
                      isAr ? "text-sm font-bold" : "eyebrow"
                    }`}
                  >
                    {t.confirmOrderCta} · {formatDT(cartTotal, lang)}
                  </button>
                </form>

                {/* Order Summary */}
                <aside className="lg:col-span-5 lg:sticky lg:top-28 border border-border/70 bg-card/50 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className={isAr ? "text-2xl font-bold" : "font-display text-3xl"}>
                      {t.yourOrderHeading}
                    </h2>
                    <span className="font-mono text-xs text-muted-foreground">
                      {cart.length} {isAr ? "قطع" : "réf."}
                    </span>
                  </div>

                  <FreeShippingBar subtotal={cartSubtotal} lang={lang} />

                  <div className="space-y-3.5 max-h-80 overflow-y-auto pe-1">
                    {cart.map((item) => (
                      <div
                        key={`${item.productId}-${item.color}-${item.size}`}
                        className="flex gap-3.5 border-b border-border/60 pb-3.5"
                      >
                        <div className="h-20 w-15 shrink-0 overflow-hidden bg-muted border border-border/50">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg leading-tight line-clamp-2">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {item.color} · {t.sizeLabel} {item.size}
                            {SIZE_EU_MAP[item.size] ? ` (${SIZE_EU_MAP[item.size]})` : ""} ·{" "}
                            {t.qtyLabel} {item.quantity}
                          </p>
                          <p className="font-mono text-xs text-foreground mt-1.5">
                            {formatDT(item.price * item.quantity, lang)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2.5 text-sm pt-2">
                    <div className="flex justify-between text-foreground/75">
                      <span>{t.subtotalLabel}</span>
                      <span className="font-mono">{formatDT(cartSubtotal, lang)}</span>
                    </div>
                    <div className="flex justify-between text-foreground/75">
                      <span className="inline-flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-accent" />
                        <span>
                          {t.shippingLabel} ({getGovernorateLabel(governorate, lang)})
                        </span>
                      </span>
                      <span className="font-mono">
                        {cartShippingFee === 0 ? (
                          <span className="text-emerald-300">{t.freeLabel}</span>
                        ) : (
                          formatDT(cartShippingFee, lang)
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border/70 pt-3 text-base font-medium">
                      <span>{t.totalCheckoutLabel}</span>
                      <span className="font-mono text-accent">{formatDT(cartTotal, lang)}</span>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>
      </section>

      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
