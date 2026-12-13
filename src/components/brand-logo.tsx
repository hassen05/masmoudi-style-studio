import logoImg from "@/assets/logo.jpg";
import { cn } from "@/lib/utils";

type BrandEmblemProps = {
  className?: string;
};

/**
 * Maison Marco Benucci "MB" monogram emblem image from src/assets/logo.jpg.
 */
export function BrandEmblem({ className }: BrandEmblemProps) {
  return (
    <img
      src={logoImg}
      alt="Maison Marco Benucci"
      className={cn(
        "h-9 w-9 shrink-0 rounded-sm border border-accent/30 object-cover bg-noir",
        className,
      )}
    />
  );
}

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  className?: string;
};

export function BrandLogo({ size = "md", showSubtitle = false, className }: BrandLogoProps) {
  const emblemSize =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-9 w-9 md:h-10 md:w-10";
  const wordmarkSize =
    size === "sm"
      ? "text-xl"
      : size === "lg"
        ? "text-3xl md:text-4xl"
        : "text-xl md:text-2xl";

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <BrandEmblem className={emblemSize} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-medium tracking-[0.06em] text-foreground",
            wordmarkSize,
          )}
        >
          MARCO BENUCCI<span className="text-accent">.</span>
        </span>
        {showSubtitle ? (
          <span className="mt-1.5 font-body text-[9px] uppercase tracking-[0.34em] text-accent/90">
            Maison de Tailleur · 1978
          </span>
        ) : null}
      </span>
    </span>
  );
}
