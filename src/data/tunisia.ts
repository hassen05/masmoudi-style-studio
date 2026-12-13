export const TUNISIAN_GOVERNORATES = [
  "Tunis",
  "Ariana",
  "Ben Arous",
  "Manouba",
  "Nabeul",
  "Zaghouan",
  "Bizerte",
  "Béja",
  "Jendouba",
  "Le Kef",
  "Siliana",
  "Sousse",
  "Monastir",
  "Mahdia",
  "Sfax",
  "Kairouan",
  "Kasserine",
  "Sidi Bouzid",
  "Gabès",
  "Médenine",
  "Tataouine",
  "Gafsa",
  "Tozeur",
  "Kébili",
] as const;

export const TUNISIAN_GOVERNORATES_AR: Record<string, string> = {
  Tunis: "تونس",
  Ariana: "أريانة",
  "Ben Arous": "بن عروس",
  Manouba: "منوبة",
  Nabeul: "نابل",
  Zaghouan: "زغوان",
  Bizerte: "بنزرت",
  Béja: "باجة",
  Jendouba: "جندوبة",
  "Le Kef": "الكاف",
  Siliana: "سليانة",
  Sousse: "سوسة",
  Monastir: "المنستير",
  Mahdia: "المهدية",
  Sfax: "صفاقس",
  Kairouan: "القيروان",
  Kasserine: "القصرين",
  "Sidi Bouzid": "سيدي بوزيد",
  Gabès: "قابس",
  Médenine: "مدنين",
  Tataouine: "تطاوين",
  Gafsa: "قفصة",
  Tozeur: "توزر",
  Kébili: "قبلي",
};

export function getGovernorateLabel(gov: string, lang: "fr" | "ar" = "fr"): string {
  if (lang === "ar") {
    return TUNISIAN_GOVERNORATES_AR[gov] ?? gov;
  }
  return gov;
}

export const SHIPPING_FEE_DT = 8;
export const FREE_SHIPPING_THRESHOLD_DT = 250;

export const SIZE_EU_MAP: Record<string, string> = {
  S: "46",
  M: "48",
  L: "50",
  XL: "52",
  XXL: "54",
  "3XL": "56",
};

export function formatDT(amount: number, lang: "fr" | "ar" = "fr"): string {
  const rounded = Math.round(amount * 100) / 100;
  const formatted = Number.isInteger(rounded)
    ? rounded.toString()
    : rounded.toFixed(2).replace(".", ",");
  return lang === "ar" ? `${formatted} د.ت` : `${formatted} DT`;
}

export function computeDiscountPercent(price: number, oldPrice?: number): number | null {
  if (!oldPrice || oldPrice <= price || price <= 0) {
    return null;
  }
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
