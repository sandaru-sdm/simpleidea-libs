export const ZWJ = "\u200d";
export const AL = "\u0dca";
/** Al-lakuna + ZWJ: joins yansaya, rakaransaya, repaya and touching letters. */
export const JOIN = AL + ZWJ;

// Private-use placeholders for glyphs that are typed in a different order from Unicode.
export const KOMBU = "\ue000";
export const REPAYA = "\ue001";
export const SANYAKA = "\ue002";

/** Everything the converter needs to know about one family of old fonts. */
export interface FontTable {
  /** Old text to Unicode. Keys may be several characters; the longest match wins. */
  toUnicode: Record<string, string>;
  /** Unicode letter to old text. */
  letters: Record<string, string>;
  /** Unicode vowel sign to old text. */
  signs: Record<string, string>;
  /** Letter plus sign drawn as one glyph. */
  ligatures: Record<string, string>;
  /** Two joined letters with their own glyph. */
  conjuncts: Record<string, string>;
  /** First half of a touching pair. */
  halves: Record<string, string>;
  punctuation: Record<string, string>;
  yansaya: string;
  rakaransaya: string;
  /** Typed after the letter it sits on. Absent when the font has no such glyph. */
  repaya?: string;
  /** Whole syllables with their own glyph. */
  syllables: Record<string, string>;
}

/** Swap keys and values. The first key wins when a value repeats. */
export function invert(map: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(map)) out[v] ??= k;
  return out;
}
