import { AL, JOIN, KOMBU, REPAYA, SANYAKA, type FontTable } from "./fonts/table.js";
import { tableFor, type LegacyFont } from "./fonts/index.js";

export interface ToUnicodeOptions {
  /** The font the old text was typed in. Default `"fm"`. */
  font?: LegacyFont;
  /** Parts that match are left alone. Default: web and email addresses. */
  keep?: RegExp[];
}

const TLD = "(?:lk|com|net|org|edu|gov|info|biz|io|dev|app|me|co)";
/** Web and email addresses, which must not be read as Sinhala. */
export const defaultKeep: readonly RegExp[] = [
  /https?:\/\/[^\s]+/,
  new RegExp(`\\bwww\\.[a-z0-9.-]+\\.${TLD}\\b(?:/[^\\s]*)?`),
  new RegExp(`\\b[a-z0-9][a-z0-9._+-]*@[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.${TLD}\\b`),
];

// Old Word files can hold C1 control codes where the font expects Windows-1252 characters.
const CP1252: Record<number, string> = {
  0x82: "‚", 0x83: "ƒ", 0x84: "„", 0x85: "…", 0x86: "†", 0x87: "‡", 0x88: "ˆ", 0x89: "‰",
  0x8a: "Š", 0x8b: "‹", 0x8c: "Œ", 0x91: "‘", 0x92: "’", 0x93: "“", 0x94: "”", 0x95: "•",
  0x96: "–", 0x97: "—", 0x98: "˜", 0x99: "™", 0x9a: "š", 0x9b: "›", 0x9c: "œ",
};

const CONS = "\u0d9a-\u0dc6";
const SIGNS = "\u0dca\u0dcf-\u0ddf\u0df2\u0df3";
const CLUSTER = `[${CONS}](?:${JOIN}[${CONS}])*`;

const PREFIXED: Record<string, string> = {
  "ග": "ඟ", "ජ": "ඦ", "ඡ": "ඦ", "ඩ": "ඬ", "ද": "ඳ",
  "ධ": "ද" + JOIN + "ධ", "ව": "ද" + JOIN + "ව", "ඨ": "ට" + JOIN + "ඨ",
};

// Old fonts are typed in the order the eye sees. Unicode wants the order the ear hears.
const REORDER: [RegExp, string][] = [
  [new RegExp(`([${SIGNS}]+)(${JOIN}[යර])`, "g"), "$2$1"],
  [new RegExp(`(${CLUSTER})([${SIGNS}ංඃ]*)${REPAYA}`, "g"), "ර" + JOIN + "$1$2"],
  [new RegExp(`${KOMBU}${KOMBU}(${CLUSTER})`, "g"), "$1ෛ"],
  [new RegExp(`${KOMBU}(${CLUSTER})`, "g"), "$1ෙ"],
  [new RegExp(`${KOMBU}එ`, "g"), "ඓ"],
];

const COMPOSE: [string, string][] = [
  ["ෘෘ", "ෲ"], ["අා", "ආ"], ["අැ", "ඇ"], ["අෑ", "ඈ"], ["උෟ", "ඌ"], ["ඍෘ", "ඎ"],
  ["එ" + AL, "ඒ"], ["ඔෟ", "ඖ"], ["ඔ" + AL, "ඕ"],
];

const tokenCache = new WeakMap<FontTable, RegExp>();
function tokensOf(table: FontTable): RegExp {
  let re = tokenCache.get(table);
  if (!re) {
    const keys = Object.keys(table.toUnicode).sort((a, b) => b.length - a.length);
    re = new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\/-]/g, "\\$&")).join("|"), "g");
    tokenCache.set(table, re);
  }
  return re;
}

function convert(text: string, table: FontTable): string {
  let t = text.replace(/[\u0080-\u009f]/g, (c) => CP1252[c.charCodeAt(0)] ?? c);
  t = t.replace(tokensOf(table), (k) => table.toUnicode[k] ?? k);
  t = t.replace(new RegExp(`${SANYAKA}([${CONS}]?)`, "g"), (_, c: string) => PREFIXED[c] ?? "`" + c);
  for (const [re, sub] of REORDER) t = t.replace(re, sub);
  t = t.replaceAll(KOMBU, "ෙ").replaceAll(REPAYA, "");
  for (const [seq, sub] of COMPOSE) t = t.replaceAll(seq, sub);
  return t.normalize("NFC");
}

/** Old Sinhala font text to Unicode. */
export function toUnicode(text: string, options: ToUnicodeOptions = {}): string {
  const table = tableFor(options.font ?? "fm");
  const keep = options.keep ?? defaultKeep;
  if (keep.length === 0) return convert(text, table);
  // Flags such as "i" on one pattern must not change the others, so match them one by one.
  const patterns = keep.map((re) => new RegExp(re.source, re.flags.replace(/[gy]/g, "") + "g"));
  let out = "";
  let at = 0;
  while (at < text.length) {
    let start = -1;
    let found = "";
    for (const re of patterns) {
      re.lastIndex = at;
      let m = re.exec(text);
      while (m && m[0] === "") {
        re.lastIndex = m.index + 1;
        m = re.exec(text);
      }
      if (m && (start < 0 || m.index < start)) {
        start = m.index;
        found = m[0];
      }
    }
    if (start < 0) break;
    out += convert(text.slice(at, start), table) + found;
    at = start + found.length;
  }
  return out + convert(text.slice(at), table);
}
