export type MobileNetwork = "SLT-Mobitel" | "Hutch" | "Dialog" | "Airtel";

export type Phone =
  | {
      valid: true;
      type: "mobile" | "fixed";
      /** `+94771234567` */
      e164: string;
      /** `077 123 4567` */
      national: string;
      /** Mobile only: who first received this prefix. People can keep a number when they change network. */
      originalNetwork?: MobileNetwork;
      /** Fixed lines only. */
      area?: string;
    }
  | { valid: false; reason: string };

/** Checked against https://en.wikipedia.org/wiki/Telephone_numbers_in_Sri_Lanka, November 2026. */
export const mobilePrefixes: Readonly<Record<string, MobileNetwork>> = {
  "070": "SLT-Mobitel", "071": "SLT-Mobitel", "072": "Hutch", "074": "Dialog",
  "075": "Airtel", "076": "Dialog", "077": "Dialog", "078": "Hutch",
};

export const areaCodes: Readonly<Record<string, string>> = {
  "011": "Colombo", "021": "Jaffna", "023": "Mannar", "024": "Vavuniya", "025": "Anuradhapura", "026": "Trincomalee",
  "027": "Polonnaruwa", "031": "Negombo", "032": "Chilaw", "033": "Gampaha", "034": "Kalutara", "035": "Kegalle",
  "036": "Avissawella", "037": "Kurunegala", "038": "Panadura", "041": "Matara", "045": "Ratnapura", "047": "Hambantota",
  "051": "Hatton", "052": "Nuwara Eliya", "054": "Nawalapitiya", "055": "Badulla and Monaragala", "057": "Bandarawela",
  "063": "Ampara", "065": "Batticaloa", "066": "Matale", "067": "Kalmunai", "081": "Kandy", "091": "Galle",
};

/** Checks a Sri Lankan phone number typed in any usual way. */
export function parsePhone(value: string): Phone {
  const text = value.trim().replace(/[\s().-]/g, "");
  if (!/^\+?\d+$/.test(text)) return { valid: false, reason: "Use digits only." };
  const m = /^(?:\+94|0094|94)0?(\d{9})$/.exec(text) ?? /^0(\d{9})$/.exec(text);
  if (!m) return { valid: false, reason: text.startsWith("+") && !text.startsWith("+94") ? "This is not a Sri Lankan number." : "Use 10 digits, such as 077 123 4567." };
  const digits = `0${m[1]}`;
  const prefix = digits.slice(0, 3);
  const base = { valid: true as const, e164: `+94${m[1]}`, national: `${prefix} ${digits.slice(3, 6)} ${digits.slice(6)}` };
  const originalNetwork = Object.hasOwn(mobilePrefixes, prefix) ? mobilePrefixes[prefix] : undefined;
  if (originalNetwork) return { ...base, type: "mobile", originalNetwork };
  const area = Object.hasOwn(areaCodes, prefix) ? areaCodes[prefix] : undefined;
  if (area) return { ...base, type: "fixed", area };
  return { valid: false, reason: `No Sri Lankan number starts with ${prefix}.` };
}

/** `null` when the number is not valid. */
export function formatPhone(value: string, style: "national" | "e164" | "international" = "national"): string | null {
  const phone = parsePhone(value);
  if (!phone.valid) return null;
  if (style === "international") return `+94 ${phone.national.slice(1)}`;
  return phone[style];
}
