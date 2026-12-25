// Kaputadotcom.
// Adapted from sinhala-unicode-coverter (Janaka Chathuranga / UCSC LTRL, MIT). See NOTICE.
import { AL, JOIN, KOMBU, invert, type FontTable } from "./table.js";

const consonants: Record<string, string> = {
  k: "ක", K: "ඛ", g: "ග", G: "ඝ", M: "ඟ", c: "ච", C: "ඡ", j: "ජ", J: "ඣ", z: "ඤ", Z: "ඥ",
  t: "ට", T: "ඨ", d: "ඩ", D: "ඪ", N: "ණ", V: "ඬ", w: "ත", "}": "ථ", q: "ද", "{": "ධ", n: "න",
  "[": "ඳ", p: "ප", P: "ඵ", b: "බ", x: "භ", m: "ම", B: "ඹ", y: "ය", r: "ර", l: "ල", v: "ව",
  X: "ශ", ";": "ෂ", s: "ස", h: "හ", L: "ළ", f: "ෆ",
};

// These letters take the "|" form of al-lakuna. The others take "~".
const barLetters = ["බ", "ච", "ඩ", "ම", "ට", "ව", "ධ", "ඛ"];

const typed: Record<string, string> = {
  "රු": "r#", "රූ": "r$", "රැ": "rF", "රෑ": "rH", "ළු": "U",
  "ශු": "XO", "ගු": "gO", "කු": "kO", "තු": "wO", "භු": "xO", "ඟු": "MO",
  "ශූ": "XS", "ගූ": "gS", "කූ": "kS", "තූ": "wS", "භූ": "xS", "ඟූ": "MS",
};
for (const c of barLetters) typed[c + AL] = invert(consonants)[c] + "|";

export const kaputa: FontTable = {
  toUnicode: {
    ...consonants,
    a: "අ", i: "ඉ", I: "ඊ", u: "උ", e: "එ", o: "ඔ", U: "ළු", "]": "ක" + JOIN + "ෂ",
    "&": JOIN + "ය", Y: JOIN + "ර", "@": KOMBU,
    "`": "ා", "#": "ැ", F: "ැ", "$": "ෑ", H: "ෑ", Q: "ි", W: "ී", E: "ු", O: "ු", R: "ූ", S: "ූ",
    "^": "ෘ", _: "ෟ", "~": AL, "|": AL, "\\": AL, A: "ං", ":": "ඃ",
    "r#": "රු", "r$": "රූ", "s^": "සෘ",
  },
  letters: {
    ...invert(consonants),
    "අ": "a", "ආ": "a`", "ඇ": "a#", "ඈ": "a$", "ඉ": "i", "ඊ": "I", "උ": "u", "ඌ": "u_",
    "එ": "e", "ඒ": "e~", "ඓ": "@e", "ඔ": "o", "ඕ": "o|", "ඖ": "o_",
  },
  signs: {
    [AL]: "~", "ා": "`", "ැ": "#", "ෑ": "$", "ි": "Q", "ී": "W", "ු": "E", "ූ": "R", "ෘ": "^",
    "ෲ": "^^", "ෟ": "_", "ං": "A", "ඃ": ":", "ෙ": "@", "ෛ": "@@",
  },
  ligatures: typed,
  conjuncts: { ["ක" + JOIN + "ෂ"]: "]" },
  halves: {},
  punctuation: {},
  yansaya: "&",
  rakaransaya: "Y",
  syllables: {},
};
