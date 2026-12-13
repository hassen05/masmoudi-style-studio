import { useMemo, useState } from "react";
import { Check, Eye, EyeOff, Sparkles, Star, Trash2 } from "lucide-react";

import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";

type ReviewFilter = "all" | "approved" | "pending" | "featured";

export function AdminReviewsTab() {
  const { reviews, products, updateReview, deleteReview } = useStudioStore();
  const [filter, setFilter] = useState<ReviewFilter>("all");

  const productById = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (filter === "approved") return r.approved;
      if (filter === "pending") return !r.approved;
      if (filter === "featured") return r.featured && r.approved;
      return true;
    });
  }, [reviews, filter]);

  const pendingCount = reviews.filter((r) => !r.approved).length;
  const featuredCount = reviews.filter((r) => r.featured && r.approved).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-border/70 bg-secondary/25 p-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: `Tous (${reviews.length})` },
              { id: "approved", label: `Publiés (${reviews.length - pendingCount})` },
              { id: "pending", label: `Masqués / En attente (${pendingCount})` },
              { id: "featured", label: `Vedette accueil (${featuredCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`border px-3.5 py-1.5 eyebrow text-[10px] transition ${
                filter === item.id
                  ? "border-foreground bg-primary text-primary-foreground"
                  : "border-border/70 text-foreground/70 hover:border-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          Activez <strong className="text-accent">Vedette accueil</strong> pour afficher un avis sur
          la page d&apos;accueil.
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-border/70 bg-secondary/20 p-10 text-center text-sm text-muted-foreground">
          Aucun avis dans ce filtre.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => {
            const product = productById.get(review.productId);
            return (
              <div
                key={review.id}
                className="border border-border/80 bg-secondary/25 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="inline-flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`h-3.5 w-3.5 ${
                              n <= review.rating ? "fill-accent text-accent" : "text-border"
                            }`}
                          />
                        ))}
                      </div>
                      <span
                        className={`border px-2 py-0.5 eyebrow text-[9px] ${
                          review.approved
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                            : "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        }`}
                      >
                        {review.approved ? "Publié" : "En attente / Masqué"}
                      </span>
                      {review.featured ? (
                        <span className="border border-accent/50 bg-accent/15 px-2 py-0.5 eyebrow text-[9px] text-accent">
                          Vedette accueil
                        </span>
                      ) : null}
                      {review.verified ? (
                        <span className="border border-border px-2 py-0.5 eyebrow text-[9px] text-foreground/70">
                          Achat vérifié
                        </span>
                      ) : null}
                    </div>

                    <h3 className="font-display text-2xl">{review.title}</h3>
                    <p className="text-sm text-foreground/75 leading-relaxed max-w-3xl">
                      {review.comment}
                    </p>
                    <p className="text-xs text-muted-foreground pt-1">
                      <strong>{review.authorName}</strong> · {review.city} ·{" "}
                      {new Date(review.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>

                  {product ? (
                    <RouterLink
                      to={`/product/${product.id}`}
                      className="flex items-center gap-2.5 border border-border/60 bg-background/60 p-2 hover:border-foreground/60 transition max-w-xs"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-12 w-9 object-cover shrink-0 bg-muted"
                      />
                      <span className="text-xs text-foreground/85 line-clamp-2">
                        {product.name}
                      </span>
                    </RouterLink>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/50">
                  <button
                    type="button"
                    onClick={() => updateReview(review.id, { approved: !review.approved })}
                    className="inline-flex items-center gap-1.5 border border-border/80 px-3 py-1.5 text-xs hover:border-foreground transition"
                  >
                    {review.approved ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Masquer</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Approuver & Publier</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateReview(review.id, {
                        featured: !review.featured,
                        approved: !review.featured ? true : review.approved,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition ${
                      review.featured
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-border/80 hover:border-foreground"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {review.featured ? "Retirer de l'accueil" : "Mettre en vedette accueil"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => updateReview(review.id, { verified: !review.verified })}
                    className="inline-flex items-center gap-1.5 border border-border/80 px-3 py-1.5 text-xs hover:border-foreground transition"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{review.verified ? "Retirer vérifié" : "Marquer vérifié"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Supprimer définitivement cet avis ?")) {
                        deleteReview(review.id);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 border border-border/80 px-3 py-1.5 text-xs text-red-300 hover:border-red-400 transition ml-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
