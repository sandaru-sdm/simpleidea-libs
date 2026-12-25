/** `mercantile` holidays apply to shops and offices. Poya days have their own law, so look at `poya` as well. */
export type HolidayKind = "public" | "bank" | "mercantile";

export interface Holiday {
  /** ISO date. */
  date: string;
  /** Full moon Poya day. */
  poya: boolean;
  kinds: readonly HolidayKind[];
  name: { en: string; si: string; ta: string };
}
