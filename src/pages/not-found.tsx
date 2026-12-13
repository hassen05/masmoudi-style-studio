import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { RouterLink } from "@/lib/site-router";
import { usePageMeta } from "@/lib/use-page-meta";

export default function NotFoundPage() {
  usePageMeta({
    title: "Page introuvable — Marco Benucci",
    description: "La page demandée est introuvable.",
  });

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      <section className="flex-1 px-6 md:px-12 py-20 md:py-32 flex items-center">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-muted-foreground">404</p>
          <h1 className="font-display text-5xl md:text-7xl mt-4">Page introuvable</h1>
          <p className="mt-6 text-foreground/70 leading-relaxed">
            La page que vous recherchez n&apos;existe plus ou a été déplacée.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <RouterLink
              to="/"
              className="bg-primary px-6 py-3.5 eyebrow text-primary-foreground transition hover:bg-accent hover:text-accent-foreground"
            >
              Retour à l&apos;accueil
            </RouterLink>
            <RouterLink
              to="/collections"
              className="border border-border/70 px-6 py-3.5 eyebrow transition hover:border-foreground"
            >
              Voir la boutique
            </RouterLink>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
