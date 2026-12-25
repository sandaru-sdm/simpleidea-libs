// FM Abhaya and the other FM fonts.
// Glyph table adapted from legacy-fonts-to-unicode (c) 2026 Osama Mumtaz, which takes it from
// Pandukabhaya (c) 2024 akuruAI and sinhala-unicode-converter (Janaka Chathuranga / UCSC LTRL).
// All MIT. See NOTICE.
import { AL, JOIN, KOMBU, REPAYA, SANYAKA, invert, type FontTable } from "./table.js";

export const consonants: Record<string, string> = {
  l: "ක", L: "ඛ", ".": "ග", ">": "ඝ", X: "ඞ", "Õ": "ඟ", p: "ච", P: "ඡ", c: "ජ", "®": "ඣ",
  "[": "ඤ", "Ø": "ඤ", "{": "ඥ", "×": "ඥ", g: "ට", G: "ඨ", v: "ඩ", V: "ඪ", K: "ණ", "~": "ඬ",
  ";": "ත", ":": "ථ", o: "ද", O: "ධ", k: "න", "|": "ඳ", m: "ප", M: "ඵ", n: "බ", N: "භ",
  u: "ම", U: "ඹ", h: "ය", r: "ර", ",": "ල", j: "ව", Y: "ශ", I: "ෂ", i: "ස", y: "හ",
  "<": "ළ", "*": "ෆ",
};

export const vowels: Record<string, string> = {
  "අ": "w", "ආ": "wd", "ඇ": "we", "ඈ": "wE", "ඉ": "b", "ඊ": "B", "උ": "W", "ඌ": "W!",
  "ඍ": "R", "ඎ": "RD", "ඏ": "Ì", "ඐ": "Ï", "එ": "t", "ඒ": "ta", "ඓ": "ft", "ඔ": "T",
  "ඕ": "´", "ඖ": "T!",
};

export const signs: Record<string, string> = {
  [AL]: "a", "ා": "d", "ැ": "e", "ෑ": "E", "ි": "s", "ී": "S", "ු": "q", "ූ": "Q", "ෘ": "D",
  "ෲ": "DD", "ෟ": "!", "ං": "x", "ඃ": "#", "ෙ": "f", "ෛ": "ff",
};

/** Letters, half letters and signs shared by FM and DL-Manel. */
export const common: Record<string, string> = {
  w: "අ", b: "ඉ", B: "ඊ", W: "උ", R: "ඍ", t: "එ", T: "ඔ", "´": "ඕ", CO: "ඣ",
  C: "ක" + JOIN, F: "ත" + JOIN, J: "න" + JOIN,
  H: JOIN + "ය", "%": JOIN + "ර", "¾": "ර" + AL, "ø": "ද" + JOIN + "ර", "“": "ර" + JOIN + "ණ",
  f: KOMBU, a: AL, d: "ා", e: "ැ", E: "ෑ", s: "ි", S: "ී", q: "ු", "=": "ු", Q: "ූ",
  "+": "ූ", D: "ෘ", "!": "ෟ", x: "ං", "#": "ඃ",
  re: "රු", rE: "රූ", "/": "රැ", "?": "රෑ",
};

/** Letter-and-sign glyphs shared by FM and DL-Manel. */
export const sharedLigatures: Record<string, string> = {
  "¢": "ඳි", "£": "ඳී", "¥": "දූ", "§": "දී", "¨": "ලු", "ª": "ඳූ", "±": "දැ", "¿": "ළු",
  "À": "ඨි", "Á": "ඨී", "Â": "ඡී", "Ä": "ඛ්", "Å": "ඛි", "Æ": "ලූ", "Ç": "ඛී", "È": "දි",
  "É": "ච්", "Ê": "ජ්", "Í": "රී", "Î": "ඪි", "Ð": "ඪී", "Ñ": "චි", "Ò": "ථී", "Ó": "ථි",
  "Ô": "ජී", "Ö": "චී", "Ù": "ඞ්", "Ú": "ඵී", "Ü": "ට්", "Ý": "ඵි", "ß": "රි", "à": "ටී",
  "á": "ටි", "â": "ඩ්", "ä": "ඩි", "å": "ඬ්", "ç": "ඬි", "è": "ධ්", "é": "ඬී", "ê": "ධි",
  "ë": "ධී", "ì": "බි", "í": "බ්", "î": "බී", "ï": "ම්", "ð": "ජි", "ñ": "මි", "ò": "ඹ්",
  "ó": "මී", "ô": "ඹි", "õ": "ව්", "ö": "ඹී", "÷": "ඳු", "ù": "වී", "ú": "වි", "ý": "ඡි",
  "þ": "ඡ්", "ÿ": "දු",
};

/** Glyphs we can read but do not write, because a plainer spelling is safer. */
const readOnly = ["¥", "±"];

export const typedLigatures: Record<string, string> = {
  "රු": "re", "රූ": "rE", "රැ": "/", "රෑ": "?",
  ["ර" + AL]: "¾", "කු": "l=", "කූ": "l+", "ගු": ".=", "ගූ": ".+", "තු": ";=", "තූ": ";+",
};

export function writable(ligatures: Record<string, string>): Record<string, string> {
  return invert(Object.fromEntries(Object.entries(ligatures).filter(([k]) => !readOnly.includes(k))));
}

const ligatures: Record<string, string> = {
  ...sharedLigatures,
  "¯": "ඣි", "ˉ": "ඣි", "°": "ඣී", "Þ": "දා", "ã": "ඞී", "û": "ඤු", "ü": "ඤූ",
  "ƒ": "ඳැ", "Œ": "ණී", "‚": "ණි",
};
const { "Þ": _da, "ˉ": _jhi, "ƒ": _ndae, ...ligaturesToWrite } = ligatures;

const punctuation: Record<string, string> = {
  ".": "'", ",": '"', "/": "$", ")": "&", ":": "(", "*": ")", "?": "@", "%": "]", "(": "^",
  "=": "}", ";": "¦", "!": "æ", "+": "¬", "×": "«", "÷": "\u00ad", "•": "¡", "–": "¤",
  "⋆": "³", '"': "˜", "{": "™", "}": "š", "‘": "z", "’": "Z",
};

export const fm: FontTable = {
  toUnicode: {
    ...common,
    ...consonants,
    ...ligatures,
    ...invert(punctuation),
    A: AL, "Ì": "ඏ", "Ï": "ඐ", "½": "ඃ", "`": SANYAKA, "\\": "ඳ", _: REPAYA,
    "œ": JOIN + "ය" + REPAYA,
    "Ë": "ක" + JOIN + "ෂ", "†": "ත" + JOIN + "ථ", "…": "ත" + JOIN + "ව", "‡": "න" + JOIN + "ද",
    "„": "ද" + JOIN + "ව", "Š": "ද" + JOIN + "ධ", "ˆ": "න" + JOIN + "දා", "‹": "ද" + JOIN + "ධි",
    "‰": "ද" + JOIN + "වි", "›": "ශ" + JOIN + "රී",
    "∙": "×", "−": "÷", "²": "•", "—": '"', "•": "x", "µ": "i", "¶": "v", "¸": "I", "¹": "V", "º": "X",
  },
  letters: { ...invert(consonants), ...vowels, "ඟ": "`.", "ඦ": "`P" },
  signs,
  ligatures: { ...writable(ligaturesToWrite), ...typedLigatures },
  conjuncts: {
    ["ක" + JOIN + "ෂ"]: "CI", ["ක" + JOIN + "ව"]: "Cj", ["ත" + JOIN + "ථ"]: "†", ["ත" + JOIN + "ව"]: "…",
    ["න" + JOIN + "ද"]: "‡", ["න" + JOIN + "ධ"]: "JO", ["ද" + JOIN + "ව"]: "„", ["ද" + JOIN + "ධ"]: "Š",
    ["ට" + JOIN + "ඨ"]: "`G", ["ද" + JOIN + "ර"]: "ø",
  },
  halves: { "ක": "C", "ත": "F", "න": "J" },
  punctuation: { ...punctuation, "“": "˜", "”": "˜" },
  yansaya: "H",
  rakaransaya: "%",
  repaya: "_",
  syllables: { ["ශ" + JOIN + "රී"]: "›" },
};
