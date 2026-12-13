import hero from "@/assets/hero.jpg";
import tailoring from "@/assets/collection-lingerie.jpg";
import denim from "@/assets/collection-nightwear.jpg";
import knitwear from "@/assets/collection-loungewear.jpg";
import look1 from "@/assets/lookbook-1.jpg";
import look2 from "@/assets/lookbook-2.jpg";
import story from "@/assets/story.jpg";

import blazerCharcoal from "@/assets/catalog/blazers/31733.jpg";
import blazerOlive from "@/assets/catalog/blazers/31743.jpg";
import blazerBlue from "@/assets/catalog/blazers/31729.jpg";
import blazerBrown from "@/assets/catalog/blazers/31732.jpg";

import jacketSleeveless from "@/assets/catalog/jackets/38155.jpg";
import jacketQuilted from "@/assets/catalog/jackets/22315.jpg";
import jacketGrey from "@/assets/catalog/jackets/24846.jpg";
import jacketGreen from "@/assets/catalog/jackets/19744.jpg";

import shirtPlaid from "@/assets/catalog/shirts/6784.jpg";
import shirtBlue from "@/assets/catalog/shirts/10434.jpg";
import shirtCheckFormal from "@/assets/catalog/shirts/26064.jpg";
import shirtIndigo from "@/assets/catalog/shirts/28492.jpg";

import sweaterStripes from "@/assets/catalog/sweaters/13826.jpg";
import sweaterGrey from "@/assets/catalog/sweaters/16003.jpg";
import sweaterCheck from "@/assets/catalog/sweaters/19962.jpg";

import sweatGreen from "@/assets/catalog/sweatshirts/16905.jpg";
import sweatGrey from "@/assets/catalog/sweatshirts/12049.jpg";

import jeanBlack from "@/assets/catalog/jeans/11345.jpg";
import jeanBlue from "@/assets/catalog/jeans/11343.jpg";
import jeanWashed from "@/assets/catalog/jeans/22784.jpg";

import trouserBeige from "@/assets/catalog/trousers/12344.jpg";
import trouserNavy from "@/assets/catalog/trousers/13888.jpg";
import trouserKhaki from "@/assets/catalog/trousers/16058.jpg";

export type Category = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  featured: boolean;
};

export type ProductColor = {
  name: string;
  hex: string;
  image?: string;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  categorySlug: string;
  price: number;
  oldPrice?: number;
  description: string;
  details: string[];
  modelNote?: string;
  image: string;
  hoverImage?: string;
  gallery: string[];
  colors: ProductColor[];
  sizes: string[];
  stockBySize?: Record<string, number>;
  featured: boolean;
  inStock: boolean;
  createdAt: string;
};

export type Review = {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  approved: boolean;
  featured: boolean;
  createdAt: string;
};

export function getDefaultStockForSizes(sizes: string[], inStock = true): Record<string, number> {
  const map: Record<string, number> = {};
  sizes.forEach((size, idx) => {
    map[size] = inStock ? Math.max(2, 6 - (idx % 4)) : 0;
  });
  return map;
}

export function getSizeStock(product: Product, size: string): number {
  if (!product.inStock) return 0;
  if (product.stockBySize && typeof product.stockBySize[size] === "number") {
    return Math.max(0, product.stockBySize[size]);
  }
  return product.sizes.includes(size) ? 5 : 0;
}

export function getTotalStock(product: Product): number {
  if (!product.inStock) return 0;
  return product.sizes.reduce((sum, size) => sum + getSizeStock(product, size), 0);
}

export type UserRole = "client" | "admin";

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  governorate?: string;
  address?: string;
  createdAt: string;
};

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  oldPrice?: number;
  color: string;
  size: string;
  quantity: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderCustomer = {
  fullName: string;
  phone: string;
  email?: string;
  governorate: string;
  address: string;
  notes?: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  userId?: string;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "cod";
  status: OrderStatus;
  createdAt: string;
};

export const ASSET_PRESETS = [
  { label: "Manteau Laine (Hero)", url: hero },
  { label: "Tailleur Atelier", url: tailoring },
  { label: "Blazer Anthracite", url: blazerCharcoal },
  { label: "Blazer Olive", url: blazerOlive },
  { label: "Veste Matelassée", url: jacketQuilted },
  { label: "Doudoune Sans Manches", url: jacketSleeveless },
  { label: "Chemise Carreaux", url: shirtPlaid },
  { label: "Chemise Formelle", url: shirtCheckFormal },
  { label: "Pull Mérinos Gris", url: sweaterGrey },
  { label: "Sweat Vert Forêt", url: sweatGreen },
  { label: "Denim Brut", url: denim },
  { label: "Jean Noir Rinse", url: jeanBlack },
  { label: "Jean Bleu Chicago", url: jeanBlue },
  { label: "Pantalon Beige", url: trouserBeige },
  { label: "Chino Marine", url: trouserNavy },
  { label: "Lookbook 01", url: look1 },
  { label: "Lookbook 02", url: look2 },
  { label: "Atelier La Marsa", url: story },
] as const;

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: "En attente",
    className: "border-amber-500/40 bg-amber-500/15 text-amber-200",
  },
  confirmed: {
    label: "Confirmée",
    className: "border-sky-500/40 bg-sky-500/15 text-sky-200",
  },
  preparing: {
    label: "En préparation",
    className: "border-violet-500/40 bg-violet-500/15 text-violet-200",
  },
  shipped: {
    label: "Expédiée",
    className: "border-cyan-500/40 bg-cyan-500/15 text-cyan-200",
  },
  delivered: {
    label: "Livrée",
    className: "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
  },
  cancelled: {
    label: "Annulée",
    className: "border-red-500/40 bg-red-500/15 text-red-200",
  },
};

export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-tailleur",
    slug: "tailleur",
    name: "Tailleur & Blazers",
    tagline: "Blazers, vestes structurées et manteaux en laine",
    description:
      "Coupes structurées en laine de Biella et blazers semi-entoilés montés à la main dans notre atelier de La Marsa.",
    image: tailoring,
    featured: true,
  },
  {
    id: "cat-vestes",
    slug: "vestes",
    name: "Vestes & Blousons",
    tagline: "Suédine, matelassées, doudounes et mi-saison",
    description:
      "Blousons urbains, vestes matelassées légères et doudounes sans manches pensés pour la mi-saison et l'hiver.",
    image: denim,
    featured: true,
  },
  {
    id: "cat-chemises",
    slug: "chemises",
    name: "Chemises",
    tagline: "Coton peigné, carreaux fins, surchemises",
    description:
      "Chemises formelles et casual en coton respirant, coupées droit avec col structuré et coutures anglaises.",
    image: shirtPlaid,
    featured: true,
  },
  {
    id: "cat-maille",
    slug: "maille",
    name: "Maille & Sweats",
    tagline: "Cols roulés, cardigans, pulls et sweats lourds",
    description:
      "Laine mérinos extra-fine, grosses mailles hivernales et sweats en molleton lourd au tombé net.",
    image: knitwear,
    featured: true,
  },
  {
    id: "cat-denim",
    slug: "denim",
    name: "Denim & Jeans",
    tagline: "Selvedge brut, jeans noirs et bleus délavés",
    description:
      "Toiles selvedge 14oz et jeans coupe droite pensés pour gagner en caractère saison après saison.",
    image: look2,
    featured: true,
  },
  {
    id: "cat-pantalons",
    slug: "pantalons",
    name: "Pantalons & Chinos",
    tagline: "Double pinces flanelle, chinos beige, marine et kaki",
    description:
      "Pantalons tailleur à pinces et chinos en gabardine de coton pour un aplomb impeccable au quotidien.",
    image: trouserBeige,
    featured: true,
  },
];

export const SEED_PRODUCTS: Product[] = [
  // --- TAILLEUR & BLAZERS ---
  {
    id: "mb-manteau-biella",
    sku: "MB-TLR-001",
    name: "Manteau Croisé Laine de Biella",
    categorySlug: "tailleur",
    price: 420,
    oldPrice: 495,
    description:
      "Manteau long croisé taillé dans une laine vierge italienne 540g/m². Revers en pointe, doublure respirante et finitions surpiquées main.",
    details: [
      "100% laine vierge de Biella (540g/m²)",
      "Coupe droite structurée, épaules semi-entoilées",
      "Boutons en corne naturelle foncée",
      "Confectionné à La Marsa, Tunisie",
    ],
    modelNote: "Le mannequin mesure 184 cm pour 78 kg et porte la taille M.",
    image: hero,
    hoverImage: tailoring,
    gallery: [hero, tailoring, story],
    colors: [
      { name: "Noir Encre", hex: "#191817", image: hero },
      { name: "Anthracite", hex: "#3B3A38", image: tailoring },
      { name: "Tabac", hex: "#7A583B", image: story },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-28T10:00:00.000Z",
  },
  {
    id: "mb-veste-tailleur-medina",
    sku: "MB-TLR-002",
    name: "Veste Tailleur Médina — Semi-Entoilée",
    categorySlug: "tailleur",
    price: 340,
    description:
      "Notre veste signature deux boutons à l'aplomb net. Pensée pour se porter aussi bien sur une chemise blanche que sur un col roulé fin.",
    details: [
      "Laine froide Super 120s",
      "Montage semi-entoilé respirant",
      "Double fente dos & poches passepoilées",
    ],
    modelNote: "Coupe ajustée. Prenez votre taille habituelle.",
    image: tailoring,
    hoverImage: blazerCharcoal,
    gallery: [tailoring, blazerCharcoal, hero],
    colors: [
      { name: "Charbon", hex: "#262524", image: tailoring },
      { name: "Anthracite", hex: "#3B3A38", image: blazerCharcoal },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-27T10:00:00.000Z",
  },
  {
    id: "mb-blazer-anthracite",
    sku: "MB-TLR-003",
    name: "Blazer Droit Gris Anthracite",
    categorySlug: "tailleur",
    price: 295,
    oldPrice: 345,
    description:
      "Blazer formel deux boutons en laine peignée anthracite. Épaule nette, revers cranté classique et doublure satinée ton sur ton.",
    details: [
      "Laine peignée infroissable",
      "Revers cranté & poches à rabats",
      "Deux poches intérieures passepoilées",
    ],
    modelNote: "Coupe droite classique. Choisissez votre taille habituelle.",
    image: blazerCharcoal,
    hoverImage: blazerBlue,
    gallery: [blazerCharcoal, blazerBlue, blazerOlive],
    colors: [
      { name: "Anthracite", hex: "#38383A", image: blazerCharcoal },
      { name: "Bleu Marine", hex: "#24344D", image: blazerBlue },
      { name: "Olive", hex: "#5A5A3E", image: blazerOlive },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-26T10:00:00.000Z",
  },
  {
    id: "mb-blazer-olive",
    sku: "MB-TLR-004",
    name: "Blazer Semi-Formel Olive",
    categorySlug: "tailleur",
    price: 280,
    description:
      "Blazer semi-formel teinte olive profonde, parfait sur un chino beige ou un denim brut. Finition douce et tombé fluide.",
    details: [
      "Drap de laine léger toutes saisons",
      "Boutonnage simple deux boutons",
      "Fente arrière pour plus d'aisance",
    ],
    modelNote: "Coupe moderne légèrement cintrée.",
    image: blazerOlive,
    hoverImage: blazerBrown,
    gallery: [blazerOlive, blazerBrown, blazerCharcoal],
    colors: [
      { name: "Olive", hex: "#5A5A3E", image: blazerOlive },
      { name: "Brun Tabac", hex: "#5E4332", image: blazerBrown },
    ],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-25T10:00:00.000Z",
  },
  {
    id: "mb-blazer-marine",
    sku: "MB-TLR-005",
    name: "Blazer Croisé Bleu Marine",
    categorySlug: "tailleur",
    price: 310,
    description:
      "Un incontournable du vestiaire masculin en bleu marine profond, facile à associer avec une chemise claire ou un pull fin.",
    details: [
      "Tissu tailleur respirant",
      "Doublure jacquard discrète",
      "Poignets boutonnés 4 boutons",
    ],
    image: blazerBlue,
    hoverImage: blazerCharcoal,
    gallery: [blazerBlue, blazerCharcoal],
    colors: [
      { name: "Bleu Marine", hex: "#21324A", image: blazerBlue },
      { name: "Brun", hex: "#5E4332", image: blazerBrown },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-24T10:00:00.000Z",
  },

  // --- VESTES & BLOUSONS ---
  {
    id: "mb-blouson-suedine-carthage",
    sku: "MB-VST-001",
    name: "Blouson Suédine Carthage",
    categorySlug: "vestes",
    price: 260,
    oldPrice: 310,
    description:
      "Blouson col chemise en suédine souple au toucher velouté. Doublure satinée ton sur ton et fermeture zippée brossée.",
    details: [
      "Suédine premium toucher velours",
      "Fermeture double zip laiton brossé",
      "Poches intérieures zippées",
    ],
    modelNote: "Coupe droite légèrement boxy.",
    image: denim,
    hoverImage: look2,
    gallery: [denim, look2, hero],
    colors: [
      { name: "Tabac", hex: "#8B6242", image: denim },
      { name: "Noir", hex: "#1B1B1B", image: look2 },
      { name: "Sable", hex: "#B9A58B", image: story },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-23T10:00:00.000Z",
  },
  {
    id: "mb-veste-matelassee-noire",
    sku: "MB-VST-002",
    name: "Veste Matelassée Légère — Noir",
    categorySlug: "vestes",
    price: 185,
    oldPrice: 220,
    description:
      "Veste matelassée poids plume offrant chaleur et liberté de mouvement. Col montant protecteur et poches latérales zippées.",
    details: [
      "Matelassage thermique respirant",
      "Tissu extérieur déperlant mat",
      "Poches zippées discrètes",
    ],
    modelNote: "Prenez votre taille habituelle.",
    image: jacketQuilted,
    hoverImage: jacketSleeveless,
    gallery: [jacketQuilted, jacketSleeveless, jacketGrey],
    colors: [
      { name: "Noir Mat", hex: "#1B1B1B", image: jacketQuilted },
      { name: "Gris Orage", hex: "#6B7075", image: jacketGrey },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-22T10:00:00.000Z",
  },
  {
    id: "mb-doudoune-sans-manches",
    sku: "MB-VST-003",
    name: "Doudoune Sans Manches — Noir",
    categorySlug: "vestes",
    price: 145,
    description:
      "Gilet matelassé sans manches idéal en superposition sur un pull col roulé ou un sweat en coton lourd.",
    details: ["Garnissage isolant léger", "Col montant doublé doux", "Fermeture éclair intégrale"],
    image: jacketSleeveless,
    hoverImage: jacketQuilted,
    gallery: [jacketSleeveless, jacketQuilted],
    colors: [{ name: "Noir", hex: "#1B1B1B", image: jacketSleeveless }],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-21T10:00:00.000Z",
  },
  {
    id: "mb-veste-mi-saison-grise",
    sku: "MB-VST-004",
    name: "Veste Coupe-Vent Urbaine — Gris",
    categorySlug: "vestes",
    price: 165,
    description:
      "Veste technique légère conçue pour la mi-saison tunisienne. Coupe nette, poignets élastiqués et finition coupe-vent.",
    details: [
      "Toile technique coupe-vent",
      "Doublure filet respirante",
      "Idéale pour la mi-saison",
    ],
    image: jacketGrey,
    hoverImage: jacketGreen,
    gallery: [jacketGrey, jacketGreen],
    colors: [
      { name: "Gris Perle", hex: "#8B8F94", image: jacketGrey },
      { name: "Vert Forêt", hex: "#2E5A44", image: jacketGreen },
    ],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-20T10:00:00.000Z",
  },

  // --- CHEMISES ---
  {
    id: "mb-surchemise-flanelle",
    sku: "MB-CHM-001",
    name: "Surchemise Flanelle de Laine",
    categorySlug: "chemises",
    price: 155,
    description:
      "Entre la chemise et la veste légère, coupée dans une flanelle brossée douce avec deux poches poitrine boutonnées.",
    details: [
      "Flanelle coton-laine 310g/m²",
      "Coutures anglaises rabattues",
      "Boutons nacrés teintés fumé",
    ],
    modelNote: "Coupe droite polyvalente.",
    image: story,
    hoverImage: tailoring,
    gallery: [story, tailoring, look1],
    colors: [
      { name: "Taupe", hex: "#76685C", image: story },
      { name: "Noir Mat", hex: "#1E1D1C", image: tailoring },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-19T10:00:00.000Z",
  },
  {
    id: "mb-chemise-carreaux-bleu",
    sku: "MB-CHM-002",
    name: "Chemise Carreaux — Bleu & Marine",
    categorySlug: "chemises",
    price: 115,
    oldPrice: 135,
    description:
      "Chemise casual en coton peigné tissé teint à carreaux bleu profond. Col boutonné discret et coupe droite confortable.",
    details: [
      "100% coton peigné tissé teint",
      "Poche poitrine alignée sur le motif",
      "Lavage doux pour un toucher souple",
    ],
    modelNote: "Le mannequin porte la taille M.",
    image: shirtPlaid,
    hoverImage: shirtBlue,
    gallery: [shirtPlaid, shirtBlue, shirtIndigo],
    colors: [
      { name: "Carreaux Bleu", hex: "#2E4C6D", image: shirtPlaid },
      { name: "Bleu Nuit", hex: "#1F2E46", image: shirtBlue },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-18T10:00:00.000Z",
  },
  {
    id: "mb-chemise-formelle-carreaux",
    sku: "MB-CHM-003",
    name: "Chemise Formelle Carreaux Fins",
    categorySlug: "chemises",
    price: 120,
    description:
      "Chemise habillée en popeline de coton double retors à micro-carreaux bleus. Col italien semi-rigide idéal sous un blazer.",
    details: [
      "Popeline 100% coton double retors",
      "Col italien avec baleines amovibles",
      "Repassage facilité",
    ],
    image: shirtCheckFormal,
    hoverImage: shirtIndigo,
    gallery: [shirtCheckFormal, shirtIndigo],
    colors: [
      { name: "Bleu Ciel", hex: "#7CA2C4", image: shirtCheckFormal },
      { name: "Indigo", hex: "#2C3E5A", image: shirtIndigo },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-17T10:00:00.000Z",
  },
  {
    id: "mb-chemise-coton-indigo",
    sku: "MB-CHM-004",
    name: "Chemise Coton Lavé — Indigo",
    categorySlug: "chemises",
    price: 110,
    description:
      "Chemise décontractée en coton lavé indigo, coupe moderne à porter rentrée ou libre sur un pantalon chino.",
    details: ["Coton respirant 160g", "Poignets ajustables", "Coupe droite"],
    image: shirtIndigo,
    hoverImage: shirtBlue,
    gallery: [shirtIndigo, shirtBlue],
    colors: [
      { name: "Indigo", hex: "#2C3E5A", image: shirtIndigo },
      { name: "Bleu Clair", hex: "#5C83AC", image: shirtBlue },
    ],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-16T10:00:00.000Z",
  },

  // --- MAILLE & SWEATS ---
  {
    id: "mb-pull-torsade-ecru",
    sku: "MB-MLL-001",
    name: "Pull Col Roulé Torsadé — Écru",
    categorySlug: "maille",
    price: 165,
    description:
      "Maille lourde torsadée tricotée en laine mérinos. Col roulé généreux et bords-côtes denses qui gardent leur tenue saison après saison.",
    details: [
      "85% laine mérinos, 15% cachemire",
      "Jauge 5 lourde, tricotage sans couture",
      "Lavage à froid ou nettoyage à sec",
    ],
    modelNote: "Le mannequin mesure 183 cm et porte la taille M.",
    image: look1,
    hoverImage: knitwear,
    gallery: [look1, knitwear, story],
    colors: [
      { name: "Écru", hex: "#E5DDD0", image: look1 },
      { name: "Espresso", hex: "#3A2C23", image: knitwear },
      { name: "Noir", hex: "#1A1A1A", image: hero },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-15T10:00:00.000Z",
  },
  {
    id: "mb-cardigan-atelier-merinos",
    sku: "MB-MLL-002",
    name: "Cardigan Col Châle Mérinos",
    categorySlug: "maille",
    price: 190,
    oldPrice: 230,
    description:
      "Cardigan enveloppant à col châle côtelé, boutons en corne véritable et poches plaquées. Idéal en superposition d'hiver.",
    details: [
      "100% laine mérinos peignée",
      "Col châle structuré & boutons corne",
      "Finitions remaillées à la main",
    ],
    modelNote: "Coupe confortable, idéal sur chemise ou tee-shirt.",
    image: knitwear,
    hoverImage: look1,
    gallery: [knitwear, look1, tailoring],
    colors: [
      { name: "Fumée", hex: "#43403D", image: knitwear },
      { name: "Crème", hex: "#DDD5C7", image: look1 },
    ],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-14T10:00:00.000Z",
  },
  {
    id: "mb-pull-merinos-gris",
    sku: "MB-MLL-003",
    name: "Pull Maille Fine — Gris Chiné",
    categorySlug: "maille",
    price: 135,
    description:
      "Pull col rond en maille fine gris chiné. Facile à glisser sous un blazer ou à porter seul sur une chemise.",
    details: ["Laine mérinos & coton peigné", "Bords-côtes fins", "Coupe ajustée"],
    image: sweaterGrey,
    hoverImage: sweaterCheck,
    gallery: [sweaterGrey, sweaterCheck, sweaterStripes],
    colors: [
      { name: "Gris Chiné", hex: "#7A7C80", image: sweaterGrey },
      { name: "Marine Rayé", hex: "#202F45", image: sweaterStripes },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-13T10:00:00.000Z",
  },
  {
    id: "mb-pull-raye-marine",
    sku: "MB-MLL-004",
    name: "Pull Tricot Rayé — Marine",
    categorySlug: "maille",
    price: 140,
    oldPrice: 165,
    description:
      "Pull tricoté à rayures marines contrastées, toucher doux et coupe équilibrée pour l'automne et l'hiver.",
    details: ["Tricot coton-laine doux", "Col rond renforcé", "Finition bords-côtes"],
    image: sweaterStripes,
    hoverImage: sweaterGrey,
    gallery: [sweaterStripes, sweaterGrey],
    colors: [{ name: "Marine", hex: "#1F2D42", image: sweaterStripes }],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-12T10:00:00.000Z",
  },
  {
    id: "mb-sweat-molleton-vert",
    sku: "MB-MLL-005",
    name: "Sweat Molleton Lourd — Vert Forêt",
    categorySlug: "maille",
    price: 115,
    description:
      "Sweatshirt essentiel en molleton de coton brossé 380g/m², teinte vert forêt profonde et coupe droite nette.",
    details: ["100% coton molleton 380g", "Intérieur gratté doux", "Col rond avec V d'aisance"],
    image: sweatGreen,
    hoverImage: sweatGrey,
    gallery: [sweatGreen, sweatGrey],
    colors: [
      { name: "Vert Forêt", hex: "#29543D", image: sweatGreen },
      { name: "Gris Chiné", hex: "#8E9196", image: sweatGrey },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-11T10:00:00.000Z",
  },

  // --- DENIM & JEANS ---
  {
    id: "mb-veste-denim-selvedge",
    sku: "MB-DNM-001",
    name: "Veste Denim Selvedge Brut 14oz",
    categorySlug: "denim",
    price: 215,
    oldPrice: 255,
    description:
      "Veste camionneur en denim selvedge brut japonais non lavé, surpiqûres contrastées couleur tabac et rivets en laiton vieilli.",
    details: [
      "100% coton selvedge 14oz",
      "Boutons métalliques gravés Marco Benucci",
      "Deux poches poitrine & deux poches passepoilées",
    ],
    modelNote: "Le mannequin mesure 182 cm et porte la taille L.",
    image: look2,
    hoverImage: denim,
    gallery: [look2, denim, story],
    colors: [
      { name: "Indigo Brut", hex: "#202A3A", image: look2 },
      { name: "Noir Lavé", hex: "#232323", image: denim },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-10T10:00:00.000Z",
  },
  {
    id: "mb-jean-noir-rinse",
    sku: "MB-DNM-002",
    name: "Jean Coupe Droite — Noir Rinse",
    categorySlug: "denim",
    price: 135,
    oldPrice: 160,
    description:
      "Jean cinq poches en toile denim noire profonde, coupe droite équilibrée qui s'accorde aussi bien avec un blazer qu'avec un blouson.",
    details: ["Denim 13oz coton majoritaire", "Coupe droite intemporelle", "Rivets métal noir mat"],
    modelNote: "Prenez votre taille habituelle.",
    image: jeanBlack,
    hoverImage: jeanBlue,
    gallery: [jeanBlack, jeanBlue, jeanWashed],
    colors: [
      { name: "Noir Rinse", hex: "#1B1B1D", image: jeanBlack },
      { name: "Bleu Brut", hex: "#2A4263", image: jeanBlue },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-09T10:00:00.000Z",
  },
  {
    id: "mb-jean-bleu-chicago",
    sku: "MB-DNM-003",
    name: "Jean Droit — Indigo Chicago",
    categorySlug: "denim",
    price: 130,
    description:
      "Denim bleu indigo légèrement rincé pour un confort immédiat dès le premier port. Surpiqûres contrastées ocre.",
    details: ["100% coton denim robuste", "5 poches classiques", "Jambe droite"],
    image: jeanBlue,
    hoverImage: jeanWashed,
    gallery: [jeanBlue, jeanWashed, jeanBlack],
    colors: [
      { name: "Indigo", hex: "#294163", image: jeanBlue },
      { name: "Bleu Délavé", hex: "#506F96", image: jeanWashed },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-08T10:00:00.000Z",
  },
  {
    id: "mb-jean-delave-brut",
    sku: "MB-DNM-004",
    name: "Jean Délavé Naturel — Bleu",
    categorySlug: "denim",
    price: 125,
    description:
      "Jean casual au délavage subtil, toile souple et résistante pensée pour le quotidien.",
    details: ["Denim confort légèrement stretch", "Coupe droite moderne", "Finitions renforcées"],
    image: jeanWashed,
    hoverImage: jeanBlue,
    gallery: [jeanWashed, jeanBlue],
    colors: [{ name: "Bleu Délavé", hex: "#4D6C91", image: jeanWashed }],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-07T10:00:00.000Z",
  },

  // --- PANTALONS & CHINOS ---
  {
    id: "mb-pantalon-pinces-flanelle",
    sku: "MB-PNT-001",
    name: "Pantalon Double Pinces — Flanelle",
    categorySlug: "pantalons",
    price: 145,
    oldPrice: 175,
    description:
      "Pantalon taille moyenne à double pinces italiennes, pattes de serrage latérales et revers de 4 cm en bas de jambe.",
    details: [
      "Flanelle de laine stretch 340g",
      "Pattes de serrage latérales sans passants",
      "Tomber droit et fluide",
    ],
    modelNote: "Coupe droite. Prenez votre taille habituelle.",
    image: tailoring,
    hoverImage: trouserNavy,
    gallery: [tailoring, trouserNavy, trouserBeige],
    colors: [
      { name: "Gris Fumée", hex: "#4D4B48", image: tailoring },
      { name: "Bleu Marine", hex: "#212D40", image: trouserNavy },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-06T10:00:00.000Z",
  },
  {
    id: "mb-pantalon-tailleur-beige",
    sku: "MB-PNT-002",
    name: "Pantalon Tailleur — Beige Sable",
    categorySlug: "pantalons",
    price: 135,
    description:
      "Pantalon habillé beige sable à pli marqué. Parfait pour éclaircir un vestiaire hivernal ou accompagner un blazer marine.",
    details: [
      "Gabardine fine infroissable",
      "Poches italiennes & poches dos boutonnées",
      "Coupe droite élégante",
    ],
    image: trouserBeige,
    hoverImage: trouserKhaki,
    gallery: [trouserBeige, trouserKhaki, trouserNavy],
    colors: [
      { name: "Beige Sable", hex: "#C8B89D", image: trouserBeige },
      { name: "Kaki", hex: "#7C7458", image: trouserKhaki },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    createdAt: "2026-10-05T10:00:00.000Z",
  },
  {
    id: "mb-chino-marine-essentiel",
    sku: "MB-PNT-003",
    name: "Chino Gabardine — Marine",
    categorySlug: "pantalons",
    price: 120,
    oldPrice: 140,
    description:
      "Chino en twill de coton peigné bleu marine. Coupe légèrement fuselée et toucher peau de pêche.",
    details: ["98% coton, 2% élasthanne", "Coupe semi-slim confortable", "Teinture grand teint"],
    image: trouserNavy,
    hoverImage: trouserBeige,
    gallery: [trouserNavy, trouserBeige],
    colors: [
      { name: "Marine", hex: "#202E44", image: trouserNavy },
      { name: "Beige", hex: "#C8B89D", image: trouserBeige },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-04T10:00:00.000Z",
  },
  {
    id: "mb-chino-kaki-atelier",
    sku: "MB-PNT-004",
    name: "Chino Coton — Kaki Atelier",
    categorySlug: "pantalons",
    price: 120,
    description:
      "Chino kaki polyvalent en sergé de coton résistant, pensé pour accompagner nos chemises et vestes de mi-saison.",
    details: ["Sergé de coton 280g", "Coutures renforcées", "Coupe droite moderne"],
    image: trouserKhaki,
    hoverImage: trouserBeige,
    gallery: [trouserKhaki, trouserBeige],
    colors: [{ name: "Kaki", hex: "#7C7458", image: trouserKhaki }],
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    createdAt: "2026-10-03T10:00:00.000Z",
  },
];

export const SEED_USERS: UserAccount[] = [
  {
    id: "usr-admin-1",
    name: "Lasaad Masmoudi",
    email: "admin@marcobenucci.tn",
    password: "admin123",
    role: "admin",
    phone: "+216 00 000 000",
    governorate: "Tunis",
    address: "Atelier La Marsa, Tunis",
    createdAt: "2026-01-15T09:00:00.000Z",
  },
  {
    id: "usr-client-1",
    name: "Karim Ben Ali",
    email: "karim@client.tn",
    password: "client123",
    role: "client",
    phone: "+216 00 000 001",
    governorate: "Tunis",
    address: "Adresse exemple, Tunis",
    createdAt: "2026-09-12T14:30:00.000Z",
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: "ord-1001",
    orderNumber: "MB-2026-1042",
    userId: "usr-client-1",
    customer: {
      fullName: "Karim Ben Ali",
      phone: "+216 00 000 001",
      email: "karim@client.tn",
      governorate: "Tunis",
      address: "Adresse exemple, Tunis",
      notes: "Livraison de préférence après 17h.",
    },
    items: [
      {
        productId: "mb-manteau-biella",
        name: "Manteau Croisé Laine de Biella",
        image: hero,
        price: 420,
        oldPrice: 495,
        color: "Noir Encre",
        size: "M",
        quantity: 1,
      },
    ],
    subtotal: 420,
    shippingFee: 0,
    total: 420,
    paymentMethod: "cod",
    status: "delivered",
    createdAt: "2026-11-18T11:20:00.000Z",
  },
  {
    id: "ord-1002",
    orderNumber: "MB-2026-1058",
    userId: "usr-client-1",
    customer: {
      fullName: "Karim Ben Ali",
      phone: "+216 00 000 001",
      email: "karim@client.tn",
      governorate: "Tunis",
      address: "Adresse exemple, Tunis",
    },
    items: [
      {
        productId: "mb-pull-torsade-ecru",
        name: "Pull Col Roulé Torsadé — Écru",
        image: look1,
        price: 165,
        color: "Écru",
        size: "L",
        quantity: 1,
      },
    ],
    subtotal: 165,
    shippingFee: 8,
    total: 173,
    paymentMethod: "cod",
    status: "shipped",
    createdAt: "2026-12-09T16:45:00.000Z",
  },
  {
    id: "ord-1003",
    orderNumber: "MB-2026-1064",
    customer: {
      fullName: "Youssef Trabelsi",
      phone: "+216 00 000 002",
      email: "youssef.demo@example.tn",
      governorate: "Sousse",
      address: "Adresse exemple, Sousse",
      notes: "Appeler 15 min avant arrivée.",
    },
    items: [
      {
        productId: "mb-veste-denim-selvedge",
        name: "Veste Denim Selvedge Brut 14oz",
        image: look2,
        price: 215,
        oldPrice: 255,
        color: "Indigo Brut",
        size: "L",
        quantity: 1,
      },
      {
        productId: "mb-pantalon-pinces-flanelle",
        name: "Pantalon Double Pinces — Flanelle",
        image: tailoring,
        price: 145,
        oldPrice: 175,
        color: "Gris Fumée",
        size: "L",
        quantity: 1,
      },
    ],
    subtotal: 360,
    shippingFee: 0,
    total: 360,
    paymentMethod: "cod",
    status: "pending",
    createdAt: "2026-12-13T10:15:00.000Z",
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: "rev-101",
    productId: "mb-manteau-biella",
    userId: "usr-client-1",
    authorName: "Karim Ben Ali",
    city: "Tunis",
    rating: 5,
    title: "Tombé impeccable et laine lourde",
    comment:
      "J'ai commandé le manteau croisé en taille M. L'épaule tient parfaitement, la doublure est très propre et la livraison a pris moins de 24h sur Tunis.",
    verified: true,
    approved: true,
    featured: true,
    createdAt: "2026-11-22T14:15:00.000Z",
  },
  {
    id: "rev-102",
    productId: "mb-blazer-anthracite",
    authorName: "Mehdi Gharbi",
    city: "Sousse",
    rating: 5,
    title: "Qualité tailleur rare en ligne",
    comment:
      "Le blazer anthracite taille juste. On sent tout de suite la différence au niveau des coutures et du tissu par rapport au prêt-à-porter classique.",
    verified: true,
    approved: true,
    featured: true,
    createdAt: "2026-11-28T18:30:00.000Z",
  },
  {
    id: "rev-103",
    productId: "mb-pull-torsade-ecru",
    authorName: "Sami Khelifi",
    city: "Sfax",
    rating: 5,
    title: "Maille chaude et très douce",
    comment:
      "Col roulé bien dense qui ne gratte pas du tout. Paiement à la livraison simple et colis soigné.",
    verified: true,
    approved: true,
    featured: true,
    createdAt: "2026-12-03T11:10:00.000Z",
  },
  {
    id: "rev-104",
    productId: "mb-veste-denim-selvedge",
    authorName: "Amine Jaziri",
    city: "Nabeul",
    rating: 4,
    title: "Denim brut authentique",
    comment:
      "Toile épaisse 14oz magnifique et finitions laiton superbes. Un peu rigide au début comme tout vrai selvedge, puis elle se fait vite.",
    verified: true,
    approved: true,
    featured: true,
    createdAt: "2026-12-06T16:40:00.000Z",
  },
  {
    id: "rev-105",
    productId: "mb-pantalon-tailleur-beige",
    authorName: "Oussama Dridi",
    city: "Bizerte",
    rating: 5,
    title: "Coupe droite élégante",
    comment:
      "Le pantalon beige sable va avec tout. Tissu fluide qui ne se froisse presque pas pendant la journée.",
    verified: true,
    approved: true,
    featured: false,
    createdAt: "2026-12-10T09:20:00.000Z",
  },
  {
    id: "rev-106",
    productId: "mb-chemise-carreaux-bleu",
    authorName: "Walid Miled",
    city: "Monastir",
    rating: 5,
    title: "Coton très agréable",
    comment:
      "Très belle chemise, finitions propres et livraison rapide. Hâte de voir les prochaines couleurs.",
    verified: false,
    approved: false,
    featured: false,
    createdAt: "2026-12-13T12:00:00.000Z",
  },
];
