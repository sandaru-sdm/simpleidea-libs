import { dlManel } from "./dl-manel.js";
import { fm } from "./fm.js";
import { kaputa } from "./kaputa.js";
import type { FontTable } from "./table.js";

/** `fm` covers FM Abhaya, FM Malithi, FM Bindumathi and the other FM fonts. */
export type LegacyFont = "fm" | "dl-manel" | "kaputa";

export const legacyFonts: readonly LegacyFont[] = ["fm", "dl-manel", "kaputa"];

const tables: Record<LegacyFont, FontTable> = { fm, "dl-manel": dlManel, kaputa };

export function tableFor(font: LegacyFont): FontTable {
  const table = Object.hasOwn(tables, font) ? tables[font] : undefined;
  if (!table) throw new TypeError(`Unknown font "${font}". Use one of: ${legacyFonts.join(", ")}`);
  return table;
}
