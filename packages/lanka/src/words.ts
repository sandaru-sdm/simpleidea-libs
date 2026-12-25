export type WordsLang = "en" | "si" | "ta";

export interface WordsOptions {
  /** Default `"en"`. */
  lang?: WordsLang;
  /**
   * English only. `"western"` counts in thousands and millions, `"south-asian"` in lakhs and crores.
   * Default `"western"`. Sinhala and Tamil always use lakhs and crores.
   */
  grouping?: "western" | "south-asian";
}

export interface AmountOptions extends WordsOptions {
  /** `"cheque"` ends the amount so nothing can be added after it. Default `"plain"`. */
  style?: "plain" | "cheque";
}

export type WordsResult = { ok: true; text: string } | { ok: false; reason: string };

const MAX = 999_999_999_999;

const EN_ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
  "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function enBelow1000(n: number): string {
  if (n >= 100) {
    const rest = n % 100;
    return `${EN_ONES[Math.floor(n / 100)]} hundred${rest ? ` and ${enBelow1000(rest)}` : ""}`;
  }
  if (n < 20) return EN_ONES[n]!;
  return EN_TENS[Math.floor(n / 10)]! + (n % 10 ? `-${EN_ONES[n % 10]}` : "");
}

function english(n: number, grouping: "western" | "south-asian"): string {
  if (n === 0) return "zero";
  const steps: [number, string][] = grouping === "western"
    ? [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"]]
    : [[1e7, "crore"], [1e5, "lakh"], [1e3, "thousand"]];
  const parts: string[] = [];
  for (const [size, name] of steps) {
    const count = Math.floor(n / size);
    if (count) parts.push(`${count >= 1000 ? english(count, grouping) : enBelow1000(count)} ${name}`);
    n %= size;
  }
  if (n) parts.push((parts.length && n < 100 ? "and " : "") + enBelow1000(n));
  return parts.join(" ");
}

// Sinhala. A number has one form when it ends the amount and another when a bigger unit follows it.
const SI_END = [
  "බිංදුව", "එක", "දෙක", "තුන", "හතර", "පහ", "හය", "හත", "අට", "නවය", "දහය", "එකොළහ", "දොළහ", "දහතුන", "දාහතර", "පහළොව",
  "දහසය", "දාහත", "දහඅට", "දහනවය",
];
const SI_JOIN = [
  "", "එක්", "දෙ", "තුන්", "හාර", "පන්", "හය", "හත්", "අට", "නව", "දස", "එකොළොස්", "දොළොස්", "දහතුන්", "දාහතර", "පහළොස්",
  "දහසය", "දාහත්", "දහඅට", "දහනව",
];
const SI_TENS_END = ["", "", "විස්ස", "තිහ", "හතළිහ", "පනහ", "හැට", "හැත්තෑව", "අසූව", "අනූව"];
const SI_TENS_JOIN = ["", "", "විසි", "තිස්", "හතළිස්", "පනස්", "හැට", "හැත්තෑ", "අසූ", "අනූ"];
const SI_HUNDRED = ["", "එකසිය", "දෙසිය", "තුන්සිය", "හාරසිය", "පන්සිය", "හයසිය", "හත්සිය", "අටසිය", "නවසිය"];

function siBelow100(n: number, joined: boolean): string {
  if (n < 20) return (joined ? SI_JOIN : SI_END)[n]!;
  const ten = Math.floor(n / 10);
  if (n % 10 === 0) return (joined ? SI_TENS_JOIN : SI_TENS_END)[ten]!;
  return SI_TENS_JOIN[ten]! + (joined ? SI_JOIN : SI_END)[n % 10]!;
}

function siBelow1000(n: number, joined: boolean): string {
  const rest = n % 100;
  if (n < 100) return siBelow100(n, joined);
  const hundred = SI_HUNDRED[Math.floor(n / 100)]!;
  if (rest) return `${hundred} ${siBelow100(rest, joined)}`;
  return joined ? hundred : `${hundred}ය`;
}

function sinhala(n: number): string {
  if (n === 0) return SI_END[0]!;
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  if (crore) {
    const count = crore >= 1000 ? `${siThousand(Math.floor(crore / 1000), crore % 1000 > 0)}${crore % 1000 ? ` ${siBelow1000(crore % 1000, true)}` : ""}` : siBelow1000(crore, true);
    parts.push(`${count} ${lakh || thousand || rest ? "කෝටි" : "කෝටිය"}`);
  }
  if (lakh) parts.push(`${siBelow100(lakh, true)} ${thousand || rest ? "ලක්ෂ" : "ලක්ෂය"}`);
  if (thousand) parts.push(siThousand(thousand, rest > 0));
  if (rest) parts.push(siBelow1000(rest, false));
  return parts.join(" ");
}
const siThousand = (n: number, more: boolean) => `${siBelow100(n, true)}${more ? "දහස්" : "දහස"}`;

const TA_ONES = [
  "பூஜ்ஜியம்", "ஒன்று", "இரண்டு", "மூன்று", "நான்கு", "ஐந்து", "ஆறு", "ஏழு", "எட்டு", "ஒன்பது", "பத்து", "பதினொன்று", "பன்னிரண்டு",
  "பதின்மூன்று", "பதினான்கு", "பதினைந்து", "பதினாறு", "பதினேழு", "பதினெட்டு", "பத்தொன்பது",
];
const TA_TENS = ["", "", "இருபது", "முப்பது", "நாற்பது", "ஐம்பது", "அறுபது", "எழுபது", "எண்பது", "தொண்ணூறு"];
const TA_TENS_STEM = ["", "", "இருபத்", "முப்பத்", "நாற்பத்", "ஐம்பத்", "அறுபத்", "எழுபத்", "எண்பத்", "தொண்ணூற்"];
/** Unit words after a ten: the vowel joins the ten, so 21 is one word. */
const TA_AFTER_TEN = ["", "தொன்று", "திரண்டு", "து மூன்று", "து நான்கு", "தைந்து", "தாறு", "தேழு", "தெட்டு", "தொன்பது"];
const TA_AFTER_NINETY = ["", "றொன்று", "றிரண்டு", "று மூன்று", "று நான்கு", "றைந்து", "றாறு", "றேழு", "றெட்டு", "றொன்பது"];
const TA_HUNDRED = ["", "நூறு", "இருநூறு", "முந்நூறு", "நானூறு", "ஐந்நூறு", "அறுநூறு", "எழுநூறு", "எண்ணூறு", "தொள்ளாயிரம்"];

function taBelow100(n: number): string {
  if (n < 20) return TA_ONES[n]!;
  const ten = Math.floor(n / 10);
  if (n % 10 === 0) return TA_TENS[ten]!;
  return TA_TENS_STEM[ten]! + (ten === 9 ? TA_AFTER_NINETY : TA_AFTER_TEN)[n % 10]!;
}
function taBelow1000(n: number): string {
  if (n < 100) return taBelow100(n);
  const word = TA_HUNDRED[Math.floor(n / 100)]!;
  if (n % 100 === 0) return word;
  return `${n >= 900 ? "தொள்ளாயிரத்து" : word.replace(/நூறு$/, "நூற்று")} ${taBelow100(n % 100)}`;
}
function taThousand(n: number, more: boolean): string {
  const end = more ? "ஆயிரத்து" : "ஆயிரம்";
  if (n === 1) return end;
  const word = taBelow100(n);
  // The last vowel of the count joins the first vowel of "thousand".
  if (word.endsWith("ஒன்று") || word.endsWith("ொன்று")) return word.replace(/ஒன்று$/, "ஓர்").replace(/ொன்று$/, "ோர்").replace(/ர்$/, "ரா") + end.slice(1);
  if (n % 10 === 3 && n > 3 ? word.endsWith("மூன்று") : n === 3) return n === 3 ? `மூவா${end.slice(1)}` : word.replace(/ு$/, "ா") + end.slice(1);
  if (n === 5) return `ஐயா${end.slice(1)}`;
  return word.replace(/ு$/, "ா") + end.slice(1);
}
function tamil(n: number): string {
  if (n === 0) return TA_ONES[0]!;
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  if (crore) {
    const count = crore === 1 ? "ஒரு" : crore >= 1000
      ? [taThousand(Math.floor(crore / 1000), crore % 1000 > 0), ...(crore % 1000 ? [taBelow1000(crore % 1000)] : [])].join(" ")
      : taBelow1000(crore);
    parts.push(`${count} ${lakh || thousand || rest ? "கோடியே" : "கோடி"}`);
  }
  if (lakh) parts.push(`${lakh === 1 ? "ஒரு" : taBelow100(lakh)} ${thousand || rest ? "இலட்சத்து" : "இலட்சம்"}`);
  if (thousand) parts.push(taThousand(thousand, rest > 0));
  if (rest) parts.push(taBelow1000(rest));
  return parts.join(" ");
}

function say(n: number, options: WordsOptions): string {
  if (options.lang === "si") return sinhala(n);
  if (options.lang === "ta") return tamil(n);
  return english(n, options.grouping ?? "western");
}

/** Reads the amount as text, because 0.1 + 0.2 is not 0.3 in a computer. */
function parse(value: number | string): { whole: number; cents: number } | { reason: string } {
  const text = typeof value === "number" ? (Number.isFinite(value) ? String(value) : "") : value.trim();
  if (/^-/.test(text)) return { reason: "The amount is below zero." };
  if (!/^(?:\d+|\d{1,3}(?:,\d{2,3})*,\d{3})(?:\.\d+)?$/.test(text)) return { reason: "This is not an amount." };
  const [whole = "", part = ""] = text.replaceAll(",", "").split(".");
  if (part.length > 2) return { reason: "The amount has more than 2 decimals." };
  if (whole.replace(/^0+/, "").length > 12 || Number(whole) > MAX) return { reason: "The amount is too large." };
  return { whole: Number(whole), cents: Number(part.padEnd(2, "0")) };
}

/** A whole number in words. */
export function numberToWords(value: number | string, options: WordsOptions = {}): WordsResult {
  const n = parse(value);
  if ("reason" in n) return { ok: false, reason: n.reason };
  if (n.cents) return { ok: false, reason: "This is not a whole number. Use amountToWords." };
  return { ok: true, text: say(n.whole, options) };
}

/** Rupees and cents in words. Accepts numbers and text such as `"2,500.50"`. */
export function amountToWords(value: number | string, options: AmountOptions = {}): WordsResult {
  const n = parse(value);
  if ("reason" in n) return { ok: false, reason: n.reason };
  const cheque = options.style === "cheque";
  const { whole, cents } = n;
  let text: string;
  if (options.lang === "si") {
    text = [whole || !cents ? `රුපියල් ${sinhala(whole)}` : "", cents ? `ශත ${sinhala(cents)}` : ""].filter(Boolean).join(" ");
    if (cheque) text += " පමණි";
  } else if (options.lang === "ta") {
    text = [whole || !cents ? `ரூபாய் ${tamil(whole)}` : "", cents ? `சதம் ${tamil(cents)}` : ""].filter(Boolean).join(" ");
    if (cheque) text += " மட்டும்";
  } else {
    const rupees = whole || !cents ? `${say(whole, options)} rupee${whole === 1 ? "" : "s"}` : "";
    text = [rupees, cents ? `${say(cents, options)} cent${cents === 1 ? "" : "s"}` : ""].filter(Boolean).join(" and ");
    if (cheque) text += " only";
    text = text[0]!.toUpperCase() + text.slice(1);
  }
  return { ok: true, text };
}
