import { useMemo, useState } from "react";
import { CheckCircle2, Star } from "lucide-react";

import { TUNISIAN_GOVERNORATES } from "@/data/tunisia";
import { useStudioStore } from "@/lib/store";

const inputClass =
  "w-full border border-border/80 bg-background/80 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-foreground";

export function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= Math.round(rating) ? "fill-accent text-accent" : "text-border"
          }`}
        />
      ))}
    </div>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const { reviews, currentUser, addReview } = useStudioStore();

  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === productId && r.approved),
    [reviews, productId],
  );

  const avgRating = useMemo(() => {
    if (productReviews.length === 0) return 0;
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / productReviews.length;
  }, [productReviews]);

  const [rating, setRating] = useState(5);
  const [authorName, setAuthorName] = useState(currentUser?.name ?? "");
  const [city, setCity] = useState(currentUser?.governorate ?? "Tunis");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;

    try {
      await addReview({
        productId,
        authorName,
        city,
        rating,
        title: title.trim() || "Avis client",
        comment,
      });

      setTitle("");
      setComment("");
      setRating(5);
      setSubmitted(true);
      window.setTimeout(() => setSubmitted(false), 3500);
    } catch (err) {
      console.error("Failed to submit review:", err);
    }
  }

  return (
    <section id="reviews" className="mt-20 pt-14 border-t border-border/70">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Reviews list */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted-foreground">— Avis clients</p>
              <h2 className="font-display text-4xl md:text-5xl mt-2">Retours sur cette pièce</h2>
            </div>

            {productReviews.length > 0 ? (
              <div className="flex items-center gap-3 border border-border/70 bg-secondary/35 px-4 py-2.5">
                <span className="font-display text-3xl leading-none">
                  {avgRating.toFixed(1).replace(".", ",")}
                </span>
                <div>
                  <StarRow rating={avgRating} />
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {productReviews.length} {productReviews.length > 1 ? "avis" : "avis"}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          {productReviews.length === 0 ? (
            <div className="border border-border/70 bg-secondary/25 p-8 text-sm text-foreground/70">
              Aucun avis pour le moment sur cette pièce. Soyez le premier à partager votre retour !
            </div>
          ) : (
            <div className="space-y-4">
              {productReviews.map((review) => (
                <article
                  key={review.id}
                  className="border border-border/70 bg-secondary/25 p-5 md:p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <StarRow rating={review.rating} />
                      {review.verified ? (
                        <span className="border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 eyebrow text-[9px] text-emerald-300">
                          Achat vérifié
                        </span>
                      ) : null}
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString("fr-FR")}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl leading-snug">{review.title}</h3>
                  <p className="text-sm text-foreground/75 leading-relaxed">{review.comment}</p>
                  <p className="eyebrow text-[10px] text-muted-foreground pt-1">
                    {review.authorName} · {review.city}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Right: Write a review form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 border border-border/80 bg-secondary/30 p-6 space-y-4"
        >
          <div>
            <p className="eyebrow text-accent">— Partager votre avis</p>
            <h3 className="font-display text-3xl mt-1">Écrire un avis</h3>
          </div>

          <div className="space-y-1.5">
            <span className="eyebrow text-[10px] text-muted-foreground">Note *</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`${star} étoiles`}
                  className="p-1 transition hover:scale-110"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating ? "fill-accent text-accent" : "text-border"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 font-mono text-xs text-muted-foreground">{rating}/5</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1">
              <span className="eyebrow text-[10px] text-muted-foreground">Votre nom *</span>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Karim B."
                className={inputClass}
                required
              />
            </label>

            <label className="space-y-1">
              <span className="eyebrow text-[10px] text-muted-foreground">Ville</span>
              <select value={city} onChange={(e) => setCity(e.target.value)} className={inputClass}>
                {TUNISIAN_GOVERNORATES.map((gov) => (
                  <option key={gov} value={gov}>
                    {gov}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="eyebrow text-[10px] text-muted-foreground">Titre court</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Coupe parfaite, tissu de qualité"
              className={inputClass}
            />
          </label>

          <label className="block space-y-1">
            <span className="eyebrow text-[10px] text-muted-foreground">Votre retour *</span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Parlez de la coupe, de la matière, de la taille ou de la livraison..."
              className={`${inputClass} min-h-24 resize-y`}
              required
            />
          </label>

          {submitted ? (
            <div className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Merci ! Votre avis a été publié.</span>
            </div>
          ) : null}

          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground py-3.5 eyebrow hover:bg-accent hover:text-accent-foreground transition"
          >
            Publier mon avis
          </button>
        </form>
      </div>
    </section>
  );
}
