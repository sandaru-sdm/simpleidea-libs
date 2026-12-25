// DL-Manel. Same keyboard layout as FM, with different glyphs in the extra positions.
// Adapted from sinhala-unicode-coverter (Janaka Chathuranga / UCSC LTRL, MIT). See NOTICE.
import { JOIN, invert, type FontTable } from "./table.js";
import { common, consonants, sharedLigatures, signs, typedLigatures, vowels, writable } from "./fm.js";

const { "Ø": _nya, "×": _gnya, "®": _jha, "~": _nda, ...sharedConsonants } = consonants;
const { "ඏ": _ilu, "ඐ": _iluu, ...sharedVowels } = vowels;

const ligatures: Record<string, string> = {
  ...sharedLigatures,
  "ã": "ඩී", "û": "ඞ්", "ü": "ඞී", "”": "ණී", "™": "ඤු",
};

const punctuation: Record<string, string> = {
  ".": "'", ",": '"', "/": "$", ")": "&", ":": "(", "–": ")", "?": "@", "%": "]", "(": "^",
  "=": "}", ";": "∙", "!": "`", "'": "~", "+": "¤",
};

export const dlManel: FontTable = {
  toUnicode: {
    ...common,
    ...sharedConsonants,
    ...ligatures,
    ...invert(punctuation),
    "Û": "ඟ", "Ë": "ඬ", "Ì": "ක" + JOIN + "ෂ", "©": "ර" + JOIN + "ය", "µ": "ද" + JOIN + "ය",
    "–": "ජ්", "„": "ජී", "‰": "ඡි", "•": ":",
  },
  letters: { ...invert(sharedConsonants), ...sharedVowels, "ඣ": "CO", "ඟ": "Û", "ඬ": "Ë" },
  signs,
  ligatures: { ...writable(ligatures), ...typedLigatures },
  conjuncts: { ["ක" + JOIN + "ෂ"]: "Ì", ["ද" + JOIN + "ර"]: "ø", ["ර" + JOIN + "ය"]: "©" },
  halves: { "ක": "C", "ත": "F", "න": "J" },
  punctuation: { ...punctuation, "’": "~", "‘": "~" },
  yansaya: "H",
  rakaransaya: "%",
  syllables: {},
};
