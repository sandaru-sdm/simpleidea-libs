import { holidays2026 } from "./2026.js";
import { holidays2027 } from "./2027.js";
import type { Holiday, HolidayKind } from "./types.js";

export type { Holiday, HolidayKind } from "./types.js";

const years: Readonly<Record<number, readonly Holiday[]>> = { 2026: holidays2026, 2027: holidays2027 };

/** Years this version has. */
export const holidayYears: readonly number[] = Object.keys(years).map(Number);

/** Holidays of a year, or `null` when this version does not have that year. */
export const holidays = (year: number): readonly Holiday[] | null => (Object.hasOwn(years, year) ? years[year]! : null);

export type HolidayAnswer =
  | { known: true; holiday: boolean; holidays: readonly Holiday[] }
  /** This version has no list for that year, or the date is not a real one. It does not mean "not a holiday". */
  | { known: false };

const DAY = 86_400_000;
function parseDate(date: string): number | null {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date) : NaN;
  return Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date ? null : time;
}

/** Is an ISO date such as `"2027-05-19"` a holiday? Saturdays and Sundays are not counted. */
export function isHoliday(date: string, kind: HolidayKind = "public"): HolidayAnswer {
  const list = parseDate(date) === null ? null : holidays(Number(date.slice(0, 4)));
  if (!list) return { known: false };
  const found = list.filter((h) => h.date === date && h.kinds.includes(kind));
  return { known: true, holiday: found.length > 0, holidays: found };
}

/** The first day after `date` that is not a weekend or a holiday. */
export function nextWorkingDay(
  date: string,
  options: { kind?: HolidayKind; /** Days off each week, 0 is Sunday. Default Saturday and Sunday. */ weekend?: readonly number[] } = {},
): { known: true; date: string } | { known: false } {
  const start = parseDate(date);
  if (start === null) return { known: false };
  const weekend = options.weekend ?? [0, 6];
  for (let i = 1; i <= 60; i++) {
    const day = new Date(start + i * DAY);
    const iso = day.toISOString().slice(0, 10);
    const answer = isHoliday(iso, options.kind ?? "public");
    if (!answer.known) return { known: false };
    if (!answer.holiday && !weekend.includes(day.getUTCDay())) return { known: true, date: iso };
  }
  return { known: false };
}
