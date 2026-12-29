import { loadFonts as loadFontFiles } from "@effing/canvas";
import type { Fonts, FontSource } from "@effing/canvas";

export type { FontSource };

const loaded = new Map<string, Promise<Fonts>>();

/**
 * Loads fonts to give to `createCanvas`. It keeps them, so the next render
 * with the same ones doesn't have to wait.
 */
export function loadFonts(fonts: FontSource[]): Promise<Fonts> {
  const key = JSON.stringify(fonts);
  let loading = loaded.get(key);
  if (!loading) {
    loading = loadFontFiles(fonts);
    loaded.set(key, loading);
    // A download that failed is tried again the next time
    loading.catch(() => loaded.delete(key));
  }
  return loading;
}

// Google Fonts URLs - fetched from Google Fonts CSS2 API
const GOOGLE_FONTS_BASE = "https://fonts.gstatic.com/s";


/**
 * Poppins SemiBold (600) — headings and the big rating/price numbers.
 */
export const poppinsSemiBold: FontSource = {
  family: "Poppins",
  src: `${GOOGLE_FONTS_BASE}/poppins/v24/pxiByp8kv8JHgFVrLEj6Z1xlEA.ttf`,
  weight: 600,
};

/**
 * Poppins Bold (700) — the boldest display weight, for hero numbers and the CTA.
 */
export const poppinsBold: FontSource = {
  family: "Poppins",
  src: `${GOOGLE_FONTS_BASE}/poppins/v24/pxiByp8kv8JHgFVrLCz7Z1xlEA.ttf`,
  weight: 700,
};

/**
 * DM Sans Regular (400)
 */
export const dmSansRegular: FontSource = {
  family: "DM Sans",
  src: `${GOOGLE_FONTS_BASE}/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAopxhTg.ttf`,
  weight: 400,
};

/**
 * DM Sans Medium (500)
 */
export const dmSansMedium: FontSource = {
  family: "DM Sans",
  src: `${GOOGLE_FONTS_BASE}/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAkJxhTg.ttf`,
  weight: 500,
};

/**
 * DM Sans Bold (700)
 */
export const dmSansBold: FontSource = {
  family: "DM Sans",
  src: `${GOOGLE_FONTS_BASE}/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwARZthTg.ttf`,
  weight: 700,
};

/**
 * Caveat Semi-Bold (600) — handwritten accent for postcard greetings.
 */
export const caveatSemiBold: FontSource = {
  family: "Caveat",
  src: `${GOOGLE_FONTS_BASE}/caveat/v23/WnznHAc5bAfYB2QRah7pcpNvOx-pjSx6SII.ttf`,
  weight: 600,
};

/**
 * Caveat Bold (700) — handwritten accent for postcard greetings.
 */
export const caveatBold: FontSource = {
  family: "Caveat",
  src: `${GOOGLE_FONTS_BASE}/caveat/v23/WnznHAc5bAfYB2QRah7pcpNvOx-pjRV6SII.ttf`,
  weight: 700,
};
