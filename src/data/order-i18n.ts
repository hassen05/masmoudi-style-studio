import { useEffect, useState } from "react";

export type OrderLang = "fr" | "ar";

const LANG_KEY = "marco-benucci:order-lang";

export function useOrderLang() {
  const [lang, setLang] = useState<OrderLang>(() => {
    if (typeof window === "undefined") return "fr";
    const stored = window.localStorage.getItem(LANG_KEY);
    return stored === "ar" ? "ar" : "fr";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  return { lang, setLang, isAr: lang === "ar" };
}

export const ORDER_COPY = {
  fr: {
    expressEyebrow: "— Commande Express (COD)",
    expressTitle: "Passer votre commande maintenant",
    checkoutEyebrow: "— Validation",
    checkoutTitle: "Finaliser la commande",
    deliveryEyebrow: "— Coordonnées de livraison",
    deliveryTitle: "Livraison partout en Tunisie",
    fullNameLabel: "Nom et prénom *",
    fullNamePlaceholder: "Votre nom complet",
    phoneLabel: "Téléphone *",
    phonePlaceholder: "+216 XX XXX XXX",
    emailLabel: "Email (suivi)",
    emailPlaceholder: "vous@exemple.tn",
    governorateLabel: "Gouvernorat *",
    addressLabel: "Adresse complète *",
    addressPlaceholder: "Rue, quartier, immeuble...",
    notesLabel: "Note de livraison (optionnel)",
    notesPlaceholder: "Ex. Appeler avant arrivée, créneau préféré...",
    summaryHeading: "Résumé de la commande",
    yourOrderHeading: "Votre commande",
    subtotalLabel: "Sous-total",
    shippingLabel: "Livraison 24/48H",
    freeLabel: "Gratuite",
    totalCodLabel: "Total à payer à la livraison",
    totalCheckoutLabel: "Total à payer",
    codMethodTitle: "Paiement à la livraison (Cash on Delivery)",
    codMethodDesc:
      "Aucun prépaiement requis. Vous réglez en espèces au livreur à la réception de votre colis (24/48H).",
    orderNowCta: "Commander maintenant",
    confirmOrderCta: "Confirmer la commande",
    addToCartCta: "Ajouter au panier",
    deliveryTrust: "Livraison 24/48H partout en Tunisie · Échange gratuit sous 7 jours",
    validationError:
      "Veuillez renseigner votre nom complet, téléphone et adresse de livraison.",
    emptyCartError: "Votre panier est vide.",
    confirmedEyebrow: "— Commande confirmée",
    thanksPrefix: "Merci",
    confirmedBodyPrefix: "Votre commande",
    confirmedBodyMid: "a été enregistrée. Paiement à la livraison de",
    confirmedBodyTo: "vers",
    trackOrdersCta: "Voir mes commandes",
    orderAnotherCta: "Commander une autre pièce",
    backToShopCta: "Retour à la boutique",
    alreadyCustomerCta: "Déjà client ? Se connecter →",
    signedInAs: "Connecté en tant que",
    qtyLabel: "Qté",
    sizeLabel: "Taille",
  },
  ar: {
    expressEyebrow: "— الطلب السريع (الدفع عند الاستلام)",
    expressTitle: "أطلب الآن بكل سهولة",
    checkoutEyebrow: "— تأكيد الطلب",
    checkoutTitle: "إتمام الطلب",
    deliveryEyebrow: "— معلومات التوصيل",
    deliveryTitle: "التوصيل في كامل الجمهورية التونسية",
    fullNameLabel: "الاسم واللقب *",
    fullNamePlaceholder: "مثال: كريم بن علي",
    phoneLabel: "رقم الهاتف *",
    phonePlaceholder: "+216 XX XXX XXX",
    emailLabel: "البريد الإلكتروني (اختياري)",
    emailPlaceholder: "example@email.tn",
    governorateLabel: "الولاية *",
    addressLabel: "العنوان الكامل *",
    addressPlaceholder: "النهج، الحي، رقم العمارة...",
    notesLabel: "ملاحظات للتوصيل (اختياري)",
    notesPlaceholder: "مثال: الاتصال قبل الوصول أو التوقيت المفضل...",
    summaryHeading: "ملخص الطلب",
    yourOrderHeading: "طلبك",
    subtotalLabel: "المجموع الفرعي",
    shippingLabel: "التوصيل 24/48 ساعة",
    freeLabel: "مجاني",
    totalCodLabel: "المجموع للدفع عند الاستلام",
    totalCheckoutLabel: "المجموع الجملي",
    codMethodTitle: "الدفع نقداً عند الاستلام (COD)",
    codMethodDesc:
      "لا يوجد دفع مسبق. تدفع نقداً للموزّع عند استلام طلبك خلال 24 إلى 48 ساعة.",
    orderNowCta: "اشتري الآن",
    confirmOrderCta: "تأكيد الطلب",
    addToCartCta: "أضف إلى السلة",
    deliveryTrust: "توصيل خلال 24/48 ساعة في كامل تونس · تبديل مجاني خلال 7 أيام",
    validationError: "يرجى إدخال الاسم الكامل، رقم الهاتف وعنوان التوصيل.",
    emptyCartError: "سلة التسوق فارغة.",
    confirmedEyebrow: "— تم تأكيد طلبك",
    thanksPrefix: "شكراً لك",
    confirmedBodyPrefix: "تم تسجيل طلبك رقم",
    confirmedBodyMid: "بنجاح. الدفع عند الاستلام بقيمة",
    confirmedBodyTo: "إلى ولاية",
    trackOrdersCta: "متابعة طلباتي",
    orderAnotherCta: "طلب قطعة أخرى",
    backToShopCta: "العودة إلى المتجر",
    alreadyCustomerCta: "لديك حساب؟ تسجيل الدخول ←",
    signedInAs: "مسجل الدخول باسم",
    qtyLabel: "الكمية",
    sizeLabel: "المقاس",
  },
} as const;
