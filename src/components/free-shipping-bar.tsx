import { CheckCircle2, Truck } from "lucide-react";

import type { OrderLang } from "@/data/order-i18n";
import { FREE_SHIPPING_THRESHOLD_DT, formatDT } from "@/data/tunisia";

export function FreeShippingBar({
  subtotal,
  lang = "fr",
}: {
  subtotal: number;
  lang?: OrderLang;
}) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_DT - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD_DT) * 100));
  const unlocked = remaining === 0 && subtotal > 0;
  const isAr = lang === "ar";

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={isAr ? { fontFamily: "'Cairo', sans-serif" } : undefined}
      className="border border-border/80 bg-background/60 p-3.5"
    >
      <div className="flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-foreground/85">
          {unlocked ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <Truck className="h-4 w-4 shrink-0 text-accent" />
          )}
          <span>
            {unlocked ? (
              <span className="text-emerald-300 font-medium">
                {isAr
                  ? "التوصيل مجاني في كامل الجمهورية التونسية"
                  : "Livraison gratuite débloquée partout en Tunisie"}
              </span>
            ) : isAr ? (
              <>
                أضف <strong className="text-foreground">{formatDT(remaining, "ar")}</strong> للحصول
                على <span className="text-accent">توصيل مجاني</span>
              </>
            ) : (
              <>
                Encore <strong className="text-foreground">{formatDT(remaining)}</strong> pour la{" "}
                <span className="text-accent">livraison gratuite</span>
              </>
            )}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground shrink-0">{progress}%</span>
      </div>
      <div className="mt-2.5 h-1 w-full overflow-hidden bg-border/60">
        <div
          className={`h-full transition-all duration-500 ${
            unlocked ? "bg-emerald-400" : "bg-accent"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
