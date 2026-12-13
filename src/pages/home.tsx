import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Award, CheckCircle2, RefreshCw, Star, Truck } from "lucide-react";

import hero from "@/assets/hero.jpg";
import look1 from "@/assets/lookbook-1.jpg";
import look2 from "@/assets/lookbook-2.jpg";
import story from "@/assets/story.jpg";

import { ProductCard } from "@/components/product-card";
import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-chrome";
import { RouterLink } from "@/lib/site-router";
import { useStudioStore } from "@/lib/store";
import { usePageMeta } from "@/lib/use-page-meta";

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
};

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0">
        <img
          src={hero}
          alt="Marco Benucci — manteau en laine"
          className="h-full w-full object-cover kenburns"
          width={1280}
          height={1600}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/20 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/75 via-background/15 to-transparent" />
      </motion.div>

      <motion.div
        style={{ opacity }}
        className="relative h-full flex flex-col justify-end px-6 md:px-12 pb-16 md:pb-24 pt-28"
      >
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.35 }}
          className="eyebrow text-foreground/75"
        >
          Collection Hiver — 2026
        </motion.p>

        <motion.h1
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.45 } },
          }}
          className="font-display text-[14vw] md:text-[9.2vw] leading-[0.95] tracking-tight mt-4 max-w-[14ch]"
        >
          {["Taillé", "pour", "durer."].map((word, i) => (
            <motion.span
              key={i}
              variants={{
                hidden: { opacity: 0, y: 60 },
                show: { opacity: 1, y: 0, transition: { duration: 1.1, ease } },
              }}
              className="inline-block mr-[0.25em]"
            >
              {i === 2 ? <em className="italic text-accent">{word}</em> : word}
            </motion.span>
          ))}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 1.0 }}
          className="mt-8 flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <p className="max-w-md text-foreground/75 leading-relaxed">
            Une maison tunisienne dédiée au vestiaire masculin. Tailleur, denim brut, maille lourde
            — coupés à la main à La Marsa, livrés partout en Tunisie.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <RouterLink
              to="/collections"
              className="group relative inline-flex items-center gap-3 bg-primary text-primary-foreground px-7 py-4 eyebrow overflow-hidden"
            >
              <span className="relative z-10">Découvrir la boutique</span>
              <span className="relative z-10 transition-transform group-hover:translate-x-1">
                →
              </span>
              <span className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </RouterLink>
            <a
              href="#story"
              className="eyebrow border-b border-foreground/30 pb-1 hover:border-foreground transition"
            >
              L'atelier
            </a>
          </div>
        </motion.div>
      </motion.div>

      <div className="absolute top-1/2 right-6 -translate-y-1/2 hidden lg:flex flex-col items-center gap-3 rotate-90 origin-center eyebrow text-foreground/50">
        <span className="h-12 w-px bg-foreground/30" />
        <span>Scroll</span>
      </div>
    </section>
  );
}

function Marquee() {
  const words = [
    "Laine de Biella",
    "·",
    "Selvedge du Japon",
    "·",
    "Cuir tanné végétal",
    "·",
    "Savoir-faire 1978",
    "·",
    "Tunis — Milano",
    "·",
  ];

  return (
    <div className="py-8 md:py-12 border-y border-border overflow-hidden bg-secondary/40">
      <div className="marquee-track font-display italic text-4xl md:text-6xl text-foreground/70 whitespace-nowrap">
        {[...words, ...words, ...words, ...words].map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
    </div>
  );
}

function CollectionsSection() {
  const { categories, products } = useStudioStore();
  const featuredCategories = categories.filter((c) => c.featured);
  const displayCategories = featuredCategories.length > 0 ? featuredCategories : categories;

  return (
    <section id="collections" className="px-6 md:px-12 py-24 md:py-32">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14 md:mb-20">
        <div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="eyebrow text-muted-foreground"
          >
            — Les Catégories
          </motion.p>
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="font-display text-5xl md:text-7xl leading-[1] mt-4 max-w-3xl"
          >
            Nos vestiaires, <em className="italic text-accent">une même rigueur.</em>
          </motion.h2>
        </div>
        <p className="text-foreground/70 max-w-sm leading-relaxed">
          Chaque pièce est coupée pour tenir l'épaule, tomber juste, et vieillir avec celui qui la
          porte. Rien de superflu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {displayCategories.map((c, i) => {
          const count = products.filter((p) => p.categorySlug === c.slug).length;
          return (
            <motion.div
              key={c.id}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              variants={fadeUp}
              transition={{ duration: 0.9, ease, delay: i * 0.1 }}
              className="group block"
            >
              <RouterLink
                to={`/collections?category=${encodeURIComponent(c.slug)}`}
                className="block"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-muted border border-border/50">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    width={900}
                    height={1100}
                    className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
                  />
                  <div className="absolute top-4 left-4 eyebrow text-foreground mix-blend-difference">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-background/85 backdrop-blur-sm eyebrow border border-border/60">
                    {count} {count > 1 ? "pièces" : "pièce"}
                  </div>
                </div>
                <div className="flex items-end justify-between mt-5">
                  <div>
                    <h3 className="font-display text-3xl md:text-4xl leading-none">{c.name}</h3>
                    <p className="text-sm text-muted-foreground mt-2">{c.tagline}</p>
                  </div>
                  <span className="eyebrow border-b border-foreground/40 pb-0.5 group-hover:border-foreground group-hover:text-foreground transition">
                    Voir
                  </span>
                </div>
              </RouterLink>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function FeaturedProductsSection() {
  const { products, categories } = useStudioStore();
  const categoryMap = new Map(categories.map((c) => [c.slug, c.name]));
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const itemsToShow = featured.length > 0 ? featured : products.slice(0, 8);

  return (
    <section className="px-6 md:px-12 py-20 md:py-28 border-t border-border/70">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
        <div>
          <p className="eyebrow text-muted-foreground">— Sélection 2026</p>
          <h2 className="font-display text-5xl md:text-6xl leading-[1] mt-4">
            Pièces de <em className="italic text-accent">l'atelier.</em>
          </h2>
        </div>
        <RouterLink
          to="/collections"
          className="eyebrow border-b border-foreground/40 pb-1 self-start md:self-auto hover:border-foreground hover:text-accent transition"
        >
          Voir toute la boutique ({products.length}) →
        </RouterLink>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
        {itemsToShow.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            categoryLabel={categoryMap.get(product.categorySlug) ?? product.categorySlug}
          />
        ))}
      </div>
    </section>
  );
}

function Lookbook() {
  return (
    <section
      id="lookbook"
      className="px-6 md:px-12 py-24 md:py-32 bg-secondary/40 border-y border-border relative overflow-hidden"
    >
      <div className="grid grid-cols-12 gap-6 md:gap-10 items-end">
        <div className="col-span-12 md:col-span-5">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="eyebrow text-muted-foreground"
          >
            — Lookbook 2026
          </motion.p>
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="font-display text-5xl md:text-7xl leading-[1] mt-5"
          >
            La matière, <em className="italic text-accent">le geste, l'ombre.</em>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mt-8 text-foreground/70 max-w-md leading-relaxed"
          >
            Photographié entre Tunis et Milan, le lookbook hiver met en avant les laines lourdes,
            les cuirs patinés et le détail d'un poignet bien coupé.
          </motion.p>
          <RouterLink
            to="/collections"
            className="inline-flex items-center gap-3 mt-10 eyebrow border-b border-foreground/40 pb-1 hover:border-foreground hover:text-accent transition"
          >
            Explorer la collection <span>→</span>
          </RouterLink>
        </div>

        <div className="col-span-12 md:col-span-7 grid grid-cols-2 gap-4 md:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease }}
            className="aspect-[4/5] overflow-hidden mt-12 border border-border/50"
          >
            <img
              src={look1}
              alt="Lookbook Marco Benucci 01"
              loading="lazy"
              width={800}
              height={1000}
              className="h-full w-full object-cover"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease, delay: 0.15 }}
            className="aspect-[4/5] overflow-hidden border border-border/50"
          >
            <img
              src={look2}
              alt="Lookbook Marco Benucci 02"
              loading="lazy"
              width={800}
              height={1000}
              className="h-full w-full object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Story() {
  return (
    <section id="story" className="px-6 md:px-12 py-24 md:py-32">
      <div className="grid grid-cols-12 gap-8 md:gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, scale: 1.02 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease }}
          className="col-span-12 md:col-span-6 aspect-[4/5] overflow-hidden border border-border/50"
        >
          <img
            src={story}
            alt="Atelier Marco Benucci"
            loading="lazy"
            width={1200}
            height={1400}
            className="h-full w-full object-cover"
          />
        </motion.div>

        <div className="col-span-12 md:col-span-6 md:pl-8">
          <p className="eyebrow text-muted-foreground">— L'atelier</p>
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="font-display text-5xl md:text-6xl leading-[1.02] mt-5"
          >
            Depuis 1978, le tailleur <em className="italic text-accent">se transmet</em> à Tunis.
          </motion.h2>
          <div className="mt-8 space-y-5 text-foreground/70 leading-relaxed max-w-lg">
            <p>
              Fondée par Lasaad Masmoudi dans la médina, notre maison cultive le même geste depuis
              trois générations : tracer la craie, monter l'épaule à la main, ajuster l'aplomb d'une
              veste sur l'homme qui la portera.
            </p>
            <p>
              Aujourd'hui, nos ateliers de La Marsa réunissent trente-deux tailleurs. Nous ne
              travaillons qu'avec des laines de Biella, du denim selvedge japonais et des cuirs
              tannés végétal.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {[
              { k: "48", l: "Années" },
              { k: "32", l: "Tailleurs" },
              { k: "100%", l: "Fait main" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-4xl md:text-5xl">{s.k}</div>
                <div className="eyebrow text-muted-foreground mt-2">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CustomerReviewsSection() {
  const { reviews, products } = useStudioStore();
  const approved = reviews.filter((r) => r.approved);
  const featured = approved.filter((r) => r.featured);
  const displayed = (featured.length > 0 ? featured : approved).slice(0, 4);

  if (approved.length === 0) {
    return null;
  }

  const avg = approved.reduce((sum, r) => sum + r.rating, 0) / approved.length;
  const productById = new Map(products.map((p) => [p.id, p]));

  return (
    <section
      id="avis"
      className="px-6 md:px-12 py-20 md:py-28 border-t border-border/70 bg-secondary/25"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
        <div>
          <p className="eyebrow text-muted-foreground">— Avis Clients</p>
          <h2 className="font-display text-5xl md:text-6xl leading-[1] mt-4">
            Approuvé par <em className="italic text-accent">nos clients.</em>
          </h2>
        </div>

        <div className="flex items-center gap-4 border border-border/80 bg-background/60 px-5 py-3.5 self-start md:self-auto">
          <div className="font-display text-4xl leading-none">
            {avg.toFixed(1).replace(".", ",")}
            <span className="text-xl text-muted-foreground">/5</span>
          </div>
          <div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`h-3.5 w-3.5 ${
                    n <= Math.round(avg) ? "fill-accent text-accent" : "text-border"
                  }`}
                />
              ))}
            </div>
            <p className="eyebrow text-[10px] text-muted-foreground mt-1">
              Basé sur {approved.length} avis vérifiés
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {displayed.map((review) => {
          const prod = productById.get(review.productId);
          return (
            <article
              key={review.id}
              className="flex flex-col justify-between border border-border/70 bg-background/60 p-6 space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3.5 w-3.5 ${
                          n <= review.rating ? "fill-accent text-accent" : "text-border"
                        }`}
                      />
                    ))}
                  </div>
                  {review.verified ? (
                    <span className="eyebrow text-[9px] text-emerald-300">Vérifié</span>
                  ) : null}
                </div>

                <h3 className="font-display text-2xl leading-snug">{review.title}</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">« {review.comment} »</p>
              </div>

              <div className="pt-4 border-t border-border/50 space-y-3">
                <p className="eyebrow text-[10px] text-muted-foreground">
                  {review.authorName} · {review.city}
                </p>

                {prod ? (
                  <RouterLink
                    to={`/product/${prod.id}`}
                    className="flex items-center gap-2.5 border border-border/60 bg-secondary/40 p-2 hover:border-foreground/50 transition"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="h-10 w-8 object-cover shrink-0 bg-muted"
                    />
                    <span className="text-xs text-foreground/85 truncate">{prod.name}</span>
                  </RouterLink>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Guarantees() {
  const items = [
    {
      icon: Truck,
      title: "Livraison 24/48H",
      desc: "Expédition rapide sur les 24 gouvernorats. Gratuite dès 250 DT.",
    },
    {
      icon: RefreshCw,
      title: "Paiement à la livraison",
      desc: "Réglez en espèces à la réception. Échange de taille facile sous 7 jours.",
    },
    {
      icon: Award,
      title: "Confection Tunisienne",
      desc: "Pièces coupées et assemblées dans nos ateliers de La Marsa depuis 1978.",
    },
  ];

  return (
    <section className="px-6 md:px-12 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-4 border border-border/70 bg-secondary/35 p-6"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-accent/40 bg-accent/10 text-accent">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-2xl leading-tight">{item.title}</h3>
                <p className="mt-2 text-sm text-foreground/65 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Newsletter() {
  const { subscribeNewsletter } = useStudioStore();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    const res = await subscribeNewsletter(email);
    if (res.ok) {
      setSubscribed(true);
      setEmail("");
    }
  }

  return (
    <section
      id="contact"
      className="px-6 md:px-12 py-24 md:py-32 bg-secondary/40 border-y border-border"
    >
      <div className="max-w-3xl mx-auto text-center">
        <p className="eyebrow text-muted-foreground">— Le journal</p>
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="font-display text-5xl md:text-7xl leading-[1] mt-5"
        >
          Le carnet de <em className="italic text-accent">l'atelier.</em>
        </motion.h2>
        <p className="mt-6 text-foreground/70 max-w-lg mx-auto">
          Nouvelles coupes, essayages privés, éditoriaux. Une lettre par mois, jamais plus.
        </p>

        {subscribed ? (
          <div className="mt-10 inline-flex items-center gap-2.5 border border-emerald-500/40 bg-emerald-500/10 px-6 py-3.5 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Merci, votre inscription au carnet de l'atelier est confirmée.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-10 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@maison.com"
              className="flex-1 bg-transparent border-b border-foreground/40 px-1 py-3 focus:outline-none focus:border-foreground placeholder:text-foreground/40"
              required
            />
            <button
              type="submit"
              className="group relative bg-primary text-primary-foreground px-7 py-3 eyebrow overflow-hidden"
            >
              <span className="relative z-10">S'inscrire</span>
              <span className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  usePageMeta({
    title: "Marco Benucci — Maison de Tailleur",
    description:
      "Marco Benucci — maison tunisienne de prêt-à-porter masculin. Tailleur, denim et maille taillés à la main depuis 1978.",
  });

  return (
    <main className="bg-background text-foreground">
      <SiteHeader variant="home" />
      <Hero />
      <Marquee />
      <CollectionsSection />
      <FeaturedProductsSection />
      <Lookbook />
      <Story />
      <CustomerReviewsSection />
      <Guarantees />
      <Newsletter />
      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
