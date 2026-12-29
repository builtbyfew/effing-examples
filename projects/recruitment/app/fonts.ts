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
 * Space Grotesk Medium (500) — secondary display text (taglines, footers).
 */
export const spaceGroteskMedium: FontSource = {
  family: "Space Grotesk",
  src: `${GOOGLE_FONTS_BASE}/spacegrotesk/v22/V8mQoQDjQSkFtoMM3T6r8E7mF71Q-gOoraIAEj7aUUsj.ttf`,
  weight: 500,
};

/**
 * Space Grotesk Bold (700) — the big kinetic words and job titles.
 */
export const spaceGroteskBold: FontSource = {
  family: "Space Grotesk",
  src: `${GOOGLE_FONTS_BASE}/spacegrotesk/v22/V8mQoQDjQSkFtoMM3T6r8E7mF71Q-gOoraIAEj4PVksj.ttf`,
  weight: 700,
};

/**
 * Baloo 2 ExtraBold (800) — rounded and bouncy, for the playful intro line.
 */
export const baloo2ExtraBold: FontSource = {
  family: "Baloo 2",
  src: `${GOOGLE_FONTS_BASE}/baloo2/v23/wXK0E3kTposypRydzVT08TS3JnAmtdiayqpv.ttf`,
  weight: 800,
};

/**
 * Caveat Bold (700) — handwritten accent for the "Apply now" CTA.
 */
export const caveatBold: FontSource = {
  family: "Caveat",
  src: `${GOOGLE_FONTS_BASE}/caveat/v23/WnznHAc5bAfYB2QRah7pcpNvOx-pjRV6SII.ttf`,
  weight: 700,
};
