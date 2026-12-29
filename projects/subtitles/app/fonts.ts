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
 * Inter Black (900)
 */
export const interBlack: FontSource = {
  family: "Inter",
  src: `${GOOGLE_FONTS_BASE}/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuBWYMZg.ttf`,
  weight: 900,
};
