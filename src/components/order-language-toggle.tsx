import type { OrderLang } from "@/data/order-i18n";

export function OrderLanguageToggle({
  lang,
  onChange,
}: {
  lang: OrderLang;
  onChange: (next: OrderLang) => void;
}) {
  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Langue du formulaire de commande"
      className="inline-flex items-center border border-border/80 bg-background/70 p-0.5 text-[11px]"
    >
      <button
        type="button"
        onClick={() => onChange("fr")}
        className={`px-2.5 py-1 font-mono transition ${
          lang === "fr"
            ? "bg-primary text-primary-foreground font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => onChange("ar")}
        style={{ fontFamily: "'Cairo', sans-serif" }}
        className={`px-2.5 py-1 transition ${
          lang === "ar"
            ? "bg-primary text-primary-foreground font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        العربية
      </button>
    </div>
  );
}
