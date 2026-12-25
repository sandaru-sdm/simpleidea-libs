export type Nic =
  | {
      /** The number is built correctly. It does not mean that the card or the person exists. */
      valid: true;
      format: "old" | "new";
      /** ISO date. */
      birthDate: string;
      sex: "male" | "female";
      serial: string;
      /** Not checked: the rule for this digit is not published. */
      checkDigit: string;
    }
  | { valid: false; reason: string };

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const pad = (n: number) => String(n).padStart(2, "0");

/** Reads the birth date and sex from an old (9 digits and V or X) or new (12 digits) NIC number. */
export function parseNic(value: string, options: { today?: Date } = {}): Nic {
  const text = value.replace(/[\s-]/g, "").toUpperCase();
  const old = /^(\d{2})(\d{3})(\d{3})(\d)[VX]$/.exec(text);
  const now = /^(\d{4})(\d{3})(\d{4})(\d)$/.exec(text);
  const m = old ?? now;
  if (!m) return { valid: false, reason: "Use 9 digits and V or X, or 12 digits." };
  const year = old ? 1900 + Number(m[1]) : Number(m[1]);
  const today = options.today ?? new Date();
  if (year < 1880 || year > today.getFullYear()) return { valid: false, reason: `The birth year ${year} is not possible.` };

  let day = Number(m[2]);
  const sex = day > 500 ? "female" : "male";
  if (day > 500) day -= 500;
  if (day < 1 || day > 366) return { valid: false, reason: "The day number is not possible." };
  // The day count always leaves room for 29 February, so day 60 only exists in leap years.
  if (day === 60 && !isLeap(year)) return { valid: false, reason: `Day 60 is 29 February, and ${year} is not a leap year.` };
  const lengths = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let month = 0;
  while (day > lengths[month]!) day -= lengths[month++]!;
  const birthDate = `${year}-${pad(month + 1)}-${pad(day)}`;
  if (birthDate > `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`) {
    return { valid: false, reason: "The birth date is in the future." };
  }
  return { valid: true, format: old ? "old" : "new", birthDate, sex, serial: m[3]!, checkDigit: m[4]! };
}

/** The 12 digit number for an old one. A new number comes back unchanged. `null` when it is not valid. */
export function toNewNic(value: string): string | null {
  if (!parseNic(value).valid) return null;
  const text = value.replace(/[\s-]/g, "");
  return text.length === 12 ? text : `19${text.slice(0, 5)}0${text.slice(5, 9)}`;
}
