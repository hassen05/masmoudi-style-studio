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

export const BUNDLED_ASSETS: Record<string, string> = {
  hero,
  tailoring,
  denim,
  knitwear,
  look1,
  look2,
  story,
  blazerCharcoal,
  blazerOlive,
  blazerBlue,
  blazerBrown,
  jacketSleeveless,
  jacketQuilted,
  jacketGrey,
  jacketGreen,
  shirtPlaid,
  shirtBlue,
  shirtCheckFormal,
  shirtIndigo,
  sweaterStripes,
  sweaterGrey,
  sweaterCheck,
  sweatGreen,
  sweatGrey,
  jeanBlack,
  jeanBlue,
  jeanWashed,
  trouserBeige,
  trouserNavy,
  trouserKhaki,
};

const REVERSE_ASSET_MAP = new Map<string, string>(
  Object.entries(BUNDLED_ASSETS).map(([key, url]) => [url, `asset:${key}`]),
);

/**
 * Resolves a stored image reference (either `asset:<key>` for bundled Vite assets
 * or a full `https://...` Supabase Storage URL / `data:...` URI) into a renderable URL.
 */
export function resolveAssetUrl(value?: string | null): string {
  if (!value) return "";
  if (value.startsWith("asset:")) {
    const key = value.slice("asset:".length);
    return BUNDLED_ASSETS[key] ?? "";
  }
  return value;
}

/**
 * Converts a resolved Vite asset URL back into a portable `asset:<key>` token
 * before writing to Postgres so builds with different asset hashes stay valid.
 */
export function serializeAssetUrl(value?: string | null): string {
  if (!value) return "";
  if (value.startsWith("asset:")) return value;
  return REVERSE_ASSET_MAP.get(value) ?? value;
}

/**
 * Returns the bundled asset key if `value` references a local Vite asset,
 * or `null` if it is already an external/Supabase Storage URL.
 */
export function getBundledAssetKey(value?: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("asset:")) {
    const key = value.slice("asset:".length);
    return key in BUNDLED_ASSETS ? key : null;
  }
  const serialized = REVERSE_ASSET_MAP.get(value);
  return serialized ? serialized.slice("asset:".length) : null;
}
