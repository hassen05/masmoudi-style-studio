import { useState } from "react";
import {
  ChevronDown,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { SiteFooter, SiteHeader, WhatsAppButton } from "@/components/site-chrome";
import { FREE_SHIPPING_THRESHOLD_DT, SHIPPING_FEE_DT, formatDT } from "@/data/tunisia";
import { usePageMeta } from "@/lib/use-page-meta";

const FAQ_ITEMS = [
  {
    q: "Quels sont les délais et frais de livraison en Tunisie ?",
    a: `La livraison est assurée en 24 à 48H sur les 24 gouvernorats. Les frais standards sont de ${formatDT(SHIPPING_FEE_DT)}, et la livraison est offerte dès ${formatDT(FREE_SHIPPING_THRESHOLD_DT)} d'achat.`,
  },
  {
    q: "Comment fonctionne le paiement à la livraison (COD) ?",
    a: "Vous réglez le montant exact en espèces directement au livreur lors de la réception de votre colis, sans paiement en ligne préalable.",
  },
  {
    q: "Puis-je échanger une taille si la coupe ne me convient pas ?",
    a: "Oui, les échanges de taille ou de modèle sont acceptés sous 7 jours après réception, à condition que la pièce soit non portée et munie de ses étiquettes d'origine. [Complétez ici votre procédure d'échange exacte.]",
  },
  {
    q: "Comment choisir ma taille ?",
    a: "Nos coupes suivent le standard européen (S = 46 EU, M = 48 EU, L = 50 EU, XL = 52 EU, XXL = 54 EU). [Ajoutez ici vos conseils personnalisés ou votre lien de contact atelier.]",
  },
];

export default function InfoPage() {
  usePageMeta({
    title: "Informations & Contact — Marco Benucci",
    description:
      "À propos de la maison, livraison en Tunisie, échanges, FAQ et informations de contact.",
  });

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteHeader variant="inner" />

      {/* Header Banner */}
      <section className="border-b border-border/70 bg-secondary/30 px-6 md:px-12 py-14 md:py-20">
        <div className="mx-auto max-w-5xl">
          <p className="eyebrow text-accent">— Maison Marco Benucci</p>
          <h1 className="font-display text-5xl md:text-7xl leading-[0.98] mt-3">
            Informations <em className="italic text-accent">& Service Client.</em>
          </h1>
          <p className="mt-5 max-w-2xl text-foreground/70 leading-relaxed">
            Retrouvez ici toutes les informations pratiques de la maison : atelier, livraison sur
            toute la Tunisie, retours, questions fréquentes et coordonnées.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {[
              { href: "#apropos", label: "À propos" },
              { href: "#livraison", label: "Livraison & Paiement" },
              { href: "#retours", label: "Retours & Échanges" },
              { href: "#faq", label: "FAQ" },
              { href: "#contact-infos", label: "Contact" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="border border-border/80 bg-background/50 px-4 py-2 eyebrow text-[10px] text-foreground/80 hover:border-foreground hover:text-foreground transition"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="flex-1 px-6 md:px-12 py-14 md:py-20">
        <div className="mx-auto max-w-5xl space-y-16">
          {/* À propos */}
          <section id="apropos" className="scroll-mt-28 space-y-5">
            <p className="eyebrow text-muted-foreground">— 01 · La Maison</p>
            <h2 className="font-display text-4xl md:text-5xl">À propos de notre atelier</h2>
            <div className="border border-border/70 bg-secondary/25 p-6 md:p-8 space-y-4 text-sm md:text-base text-foreground/75 leading-relaxed">
              <p>
                [À compléter — Présentez ici l&apos;histoire de votre maison, votre philosophie
                vestimentaire, vos matières privilégiées et votre savoir-faire local.]
              </p>
              <p className="text-muted-foreground text-sm">
                Modifiez directement le fichier{" "}
                <code className="font-mono text-accent">src/pages/info.tsx</code> pour renseigner
                vos textes définitifs, horaires et coordonnées.
              </p>
            </div>
          </section>

          {/* Livraison & Paiement */}
          <section id="livraison" className="scroll-mt-28 space-y-6">
            <p className="eyebrow text-muted-foreground">— 02 · Expédition</p>
            <h2 className="font-display text-4xl md:text-5xl">Livraison & Paiement</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="border border-border/70 bg-secondary/25 p-6 space-y-2.5">
                <Truck className="h-5 w-5 text-accent" />
                <h3 className="font-display text-2xl">Délais 24 / 48H</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">
                  Expédition rapide partout en Tunisie (24 gouvernorats). [Ajoutez ici vos jours
                  d&apos;expédition et transporteur partenaire.]
                </p>
              </div>
              <div className="border border-border/70 bg-secondary/25 p-6 space-y-2.5">
                <ShieldCheck className="h-5 w-5 text-accent" />
                <h3 className="font-display text-2xl">Paiement à la livraison</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">
                  Frais standards de{" "}
                  <strong className="text-foreground">{formatDT(SHIPPING_FEE_DT)}</strong>.
                  Livraison gratuite dès{" "}
                  <strong className="text-accent">{formatDT(FREE_SHIPPING_THRESHOLD_DT)}</strong>{" "}
                  d&apos;achat.
                </p>
              </div>
              <div className="border border-border/70 bg-secondary/25 p-6 space-y-2.5">
                <Clock className="h-5 w-5 text-accent" />
                <h3 className="font-display text-2xl">Retrait en boutique</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">
                  [À compléter — Indiquez si le retrait sur place ou l&apos;essayage sur rendez-vous
                  est disponible.]
                </p>
              </div>
            </div>
          </section>

          {/* Retours & Échanges */}
          <section id="retours" className="scroll-mt-28 space-y-5">
            <p className="eyebrow text-muted-foreground">— 03 · Garantie</p>
            <h2 className="font-display text-4xl md:text-5xl">Retours & Échanges</h2>
            <div className="border border-border/70 bg-secondary/25 p-6 md:p-8 flex items-start gap-4">
              <RefreshCw className="h-5 w-5 text-accent shrink-0 mt-1" />
              <div className="space-y-3 text-sm md:text-base text-foreground/75 leading-relaxed">
                <p>
                  Vous disposez d&apos;un délai de <strong>7 jours</strong> après réception pour
                  demander un échange de taille ou d&apos;article.
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground/70">
                  <li>Article neuf, non porté, non lavé et dans son emballage d&apos;origine.</li>
                  <li>[À compléter — Conditions des frais de retour ou d&apos;échange.]</li>
                  <li>[À compléter — Canal préféré pour demander un échange : téléphone / DM.]</li>
                </ul>
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-28 space-y-5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <HelpCircle className="h-4 w-4 text-accent" />
              <p className="eyebrow">— 04 · Questions fréquentes</p>
            </div>
            <h2 className="font-display text-4xl md:text-5xl">FAQ</h2>
            <div className="divide-y divide-border/70 border border-border/70 bg-secondary/20">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-secondary/40 transition"
                    >
                      <span className="font-display text-2xl leading-snug">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-accent transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {open ? (
                      <div className="px-6 pb-5 text-sm text-foreground/70 leading-relaxed">
                        {item.a}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Contact & Coordonnées */}
          <section id="contact-infos" className="scroll-mt-28 space-y-6">
            <p className="eyebrow text-muted-foreground">— 05 · Nous joindre</p>
            <h2 className="font-display text-4xl md:text-5xl">Coordonnées & Horaires</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="border border-border/70 bg-secondary/25 p-6 flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[10px] text-muted-foreground">Adresse Boutique</p>
                  <p className="mt-1.5 text-sm text-foreground">
                    [À compléter — Rue, quartier, ville, Tunisie]
                  </p>
                </div>
              </div>

              <div className="border border-border/70 bg-secondary/25 p-6 flex items-start gap-3.5">
                <Clock className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[10px] text-muted-foreground">
                    Horaires d&apos;ouverture
                  </p>
                  <p className="mt-1.5 text-sm text-foreground">
                    [À compléter — Lun – Sam · 10h00 – 19h30]
                  </p>
                </div>
              </div>

              <div className="border border-border/70 bg-secondary/25 p-6 flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[10px] text-muted-foreground">Téléphone / WhatsApp</p>
                  <p className="mt-1.5 font-mono text-sm text-foreground">
                    [À compléter — +216 XX XXX XXX]
                  </p>
                </div>
              </div>

              <div className="border border-border/70 bg-secondary/25 p-6 flex items-start gap-3.5">
                <Mail className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[10px] text-muted-foreground">Email & Réseaux</p>
                  <p className="mt-1.5 font-mono text-sm text-foreground">
                    [À compléter — contact@votre-domaine.tn]
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Instagram / Facebook / TikTok : [@votre-compte]
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
