import { AL, JOIN, ZWJ, type FontTable } from "./fonts/table.js";
import { tableFor, type LegacyFont } from "./fonts/index.js";

export interface FromUnicodeOptions {
  /** The font the result will be shown in. Default `"fm"`. */
  font?: LegacyFont;
}

/** A piece of text and the kind of font it needs. */
export interface Run {
  text: string;
  /** `legacy` needs the old Sinhala font. `other` needs a normal font. */
  kind: "legacy" | "other";
}

const isConsonant = (c: string | undefined): c is string => c !== undefined && c >= "ක" && c <= "ෆ";
const isSign = (c: string | undefined): c is string => c !== undefined && /[\u0dca\u0dcf-\u0ddf\u0df2\u0df3\u0d82\u0d83]/.test(c);
const isSinhala = (c: string) => /[\u0d80-\u0dff]/.test(c);

function cluster(letters: string[], font: FontTable): string {
  const key = (c: string) => font.letters[c] ?? c;
  let out = key(letters[0]!);
  for (let i = 1; i < letters.length; i++) {
    const prev = letters[i - 1]!;
    const c = letters[i]!;
    const prevKey = key(prev);
    const pair = font.conjuncts[prev + JOIN + c];
    const half = font.halves[prev];
    if (pair && out.endsWith(prevKey)) out = out.slice(0, -prevKey.length) + pair;
    else if (c === "ය") out += font.yansaya;
    else if (c === "ර") out += font.rakaransaya;
    else if (half && out.endsWith(prevKey)) out = out.slice(0, -prevKey.length) + half + key(c);
    // No joined glyph: show the al-lakuna. It reads the same.
    else out += (font.signs[AL] ?? "") + key(c);
  }
  return out;
}

function convert(text: string, font: FontTable): string {
  // NFD splits ේ ො ෝ ෞ into the kombuva and the part after the letter.
  const t = text.normalize("NFD");
  const sign = (s: string) => [...s].map((c) => font.signs[c] ?? c).join("");
  let out = "";
  let i = 0;
  outer: while (i < t.length) {
    for (const [syllable, glyph] of Object.entries(font.syllables)) {
      if (t.startsWith(syllable, i)) {
        out += glyph;
        i += syllable.length;
        continue outer;
      }
    }
    const ch = t[i]!;
    if (!isConsonant(ch)) {
      if (ch !== ZWJ) out += font.letters[ch] ?? font.signs[ch] ?? font.punctuation[ch] ?? ch;
      i++;
      continue;
    }

    let prefix = "";
    let suffix = "";
    // ර්‍ before a letter is a repaya, except ර්‍ය, which is ර with a yansaya.
    if (ch === "ර" && t.startsWith(JOIN, i + 1) && isConsonant(t[i + 3]) && t[i + 3] !== "ය" && t[i + 3] !== "ර") {
      if (font.repaya) suffix = font.repaya;
      else prefix = (font.ligatures["ර" + AL] ?? (font.letters["ර"] ?? "") + (font.signs[AL] ?? ""));
      i += 3;
    }
    const letters = [t[i++]!];
    while (t.startsWith(JOIN, i) && isConsonant(t[i + 2])) {
      letters.push(t[i + 2]!);
      i += 3;
    }
    let signs = "";
    while (isSign(t[i])) signs += t[i++];

    const base = cluster(letters, font);
    const joined = (s: string) => (letters.length === 1 ? font.ligatures[letters[0]! + s] : undefined);
    const kombuva = signs[0] === "ෙ" || signs[0] === "ෛ" ? signs[0] : "";
    if (kombuva) {
      const rest = signs.slice(1);
      const body = rest.startsWith(AL) ? (joined(AL) ?? base + sign(AL)) + sign(rest.slice(1)) : base + sign(rest);
      out += prefix + sign(kombuva) + body + suffix;
    } else {
      const glyph = signs ? joined(signs[0]!) : undefined;
      out += prefix + (glyph ? glyph + sign(signs.slice(1)) : base + sign(signs)) + suffix;
    }
  }
  return out;
}

/** Remove joiners in places where they change nothing but break matching. */
const tidy = (text: string) => text.replaceAll(ZWJ + AL, AL).replaceAll("\u200c", "");

/** True when a character has no Sinhala reading in the old font, so it must keep a normal font. */
function needsOtherFont(c: string, font: FontTable): boolean {
  if (isSinhala(c) || c === ZWJ || /[\s\d]/.test(c)) return false;
  if (font.letters[c] !== undefined || font.punctuation[c] !== undefined) return false;
  if (/\p{L}/u.test(c)) return true;
  // Anything the old font would draw as something else, or may not have at all.
  return font.toUnicode[c] !== undefined || c.codePointAt(0)! > 0x7e;
}

/**
 * Unicode to old font text, split by the font each piece needs. English stays as it is.
 * Joining the pieces gives the same string as `fromUnicode`.
 */
export function fromUnicodeRuns(text: string, options: FromUnicodeOptions = {}): Run[] {
  const font = tableFor(options.font ?? "fm");
  const chars = [...tidy(text.normalize("NFC"))];
  const kinds = chars.map((c) => (isSinhala(c) || c === ZWJ ? "legacy" : needsOtherFont(c, font) ? "other" : null));

  // Spaces, digits and punctuation between two English words belong to the English.
  let previous: Run["kind"] | null = null;
  for (let i = 0; i < kinds.length; i++) {
    if (kinds[i]) {
      previous = kinds[i]!;
      continue;
    }
    let end = i;
    while (end < kinds.length && !kinds[end]) end++;
    const kind = previous === "other" && kinds[end] === "other" ? "other" : "legacy";
    kinds.fill(kind, i, end);
    i = end - 1;
  }

  const runs: Run[] = [];
  let i = 0;
  while (i < chars.length) {
    const kind = kinds[i]!;
    let end = i;
    while (end < chars.length && kinds[end] === kind) end++;
    const raw = chars.slice(i, end).join("");
    runs.push({ kind, text: kind === "legacy" ? convert(raw, font) : raw });
    i = end;
  }
  return runs;
}

/** Unicode to old font text. Use `fromUnicodeRuns` when the text may hold English. */
export function fromUnicode(text: string, options: FromUnicodeOptions = {}): string {
  return fromUnicodeRuns(text, options).map((r) => r.text).join("");
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`).replace(/\r?\n/g, "<br>").replace(/ {2}/g, " &#160;");

/** Font names go inside a style attribute, so allow only the characters real names use. */
const fontName = (s: string) => s.replace(/[^\p{L}\p{N} _.-]/gu, "").trim();

/** HTML that keeps the right font on each piece when pasted into Word. */
export function runsToHtml(runs: Run[], options: { legacyFamily: string; otherFamily: string }): string {
  return runs
    .map((r) => {
      const family = fontName(r.kind === "legacy" ? options.legacyFamily : options.otherFamily);
      return `<span style="font-family:'${family}'">${escapeHtml(r.text)}</span>`;
    })
    .join("");
}
