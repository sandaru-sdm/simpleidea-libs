import { describe, expect, it } from "vitest";
import { amountToWords, numberToWords, type AmountOptions } from "../src/words.js";
import { parseNic, toNewNic } from "../src/nic.js";
import { areaCodes, formatPhone, mobilePrefixes, parsePhone } from "../src/phone.js";
import { districts, districtsOf, provinces } from "../src/places.js";
import { holidays, isHoliday, nextWorkingDay } from "../src/holidays/index.js";

const w = (v: number | string, o: AmountOptions = {}) => { const r = numberToWords(v, o); return r.ok ? r.text : `! ${r.reason}`; };
const a = (v: number | string, o: AmountOptions = {}) => { const r = amountToWords(v, o); return r.ok ? r.text : `! ${r.reason}`; };

describe("words, English", () => {
  it.each([
    [0, "zero"], [1, "one"], [21, "twenty-one"], [100, "one hundred"], [105, "one hundred and five"],
    [1500, "one thousand five hundred"], [1005, "one thousand and five"], [100000, "one hundred thousand"],
    [2500000, "two million five hundred thousand"],
    [999999999999, "nine hundred and ninety-nine billion nine hundred and ninety-nine million nine hundred and ninety-nine thousand nine hundred and ninety-nine"],
  ])("%s", (n, text) => expect(w(n)).toBe(text));
  it("counts in lakhs and crores when asked", () => {
    expect(w(2500000, { grouping: "south-asian" })).toBe("twenty-five lakh");
    expect(w(123456789, { grouping: "south-asian" })).toBe("twelve crore thirty-four lakh fifty-six thousand seven hundred and eighty-nine");
    expect(w(999999999999, { grouping: "south-asian" })).toMatch(/^ninety-nine thousand nine hundred and ninety-nine crore/);
  });
  it("writes amounts", () => {
    expect(a(12345.5)).toBe("Twelve thousand three hundred and forty-five rupees and fifty cents");
    expect(a("2,500.50", { style: "cheque" })).toBe("Two thousand five hundred rupees and fifty cents only");
    expect(a("25,00,000")).toBe("Two million five hundred thousand rupees");
    expect([a(1), a(0), a(0.01), a("0.5")]).toEqual(["One rupee", "Zero rupees", "One cent", "Fifty cents"]);
  });
  it("refuses what it cannot write", () => {
    for (const bad of [-1, "-5", 1.234, "abc", "", "1,2", "1,,000", NaN, Infinity, 1e12, "9999999999999", "1e5", "0x10"]) expect(a(bad)).toMatch(/^! /);
    expect(w(1.5)).toMatch(/^! /);
  });
});

// Drafts, waiting for fluent readers. See docs/review/sinhala-tamil-words.md.
describe("words, Sinhala and Tamil", () => {
  it.each([
    [21, "විසිඑක"], [125, "එකසිය විසිපහ"], [1500, "එක්දහස් පන්සියය"], [2500, "දෙදහස් පන්සියය"], [100000, "එක් ලක්ෂය"],
    [25000, "විසිපන්දහස"], [150000, "එක් ලක්ෂ පනස්දහස"], [10000000, "එක් කෝටිය"],
  ])("Sinhala %s", (n, text) => expect(w(n, { lang: "si" })).toBe(text));
  it.each([
    [21, "இருபத்தொன்று"], [125, "நூற்று இருபத்தைந்து"], [1500, "ஆயிரத்து ஐந்நூறு"], [2500, "இரண்டாயிரத்து ஐந்நூறு"], [100000, "ஒரு இலட்சம்"],
    [3000, "மூவாயிரம்"], [11000, "பதினோராயிரம்"], [21000, "இருபத்தோராயிரம்"], [25000, "இருபத்தைந்தாயிரம்"], [23000, "இருபத்து மூன்றாயிரம்"],
    [91, "தொண்ணூற்றொன்று"], [95, "தொண்ணூற்றைந்து"], [999, "தொள்ளாயிரத்து தொண்ணூற்றொன்பது"],
  ])("Tamil %s", (n, text) => expect(w(n, { lang: "ta" })).toBe(text));
  it("never prints a gap or a missing part", () => {
    for (const lang of ["si", "ta"] as const) {
      const seen = new Map<string, number>();
      for (const n of [...Array(100001).keys(), 1e6, 12345678, 1e7, 999999999999, 10000000000, 12340000000]) {
        const text = w(n, { lang });
        expect(text).not.toMatch(/undefined|NaN| {2}|^ | $|[a-z!]/);
        expect(seen.get(text), text).toBeUndefined();
        seen.set(text, n);
      }
    }
  });
});

describe("NIC", () => {
  const today = new Date(2026, 11, 25);
  const nic = (v: string) => parseNic(v, { today });
  it("reads old and new numbers", () => {
    expect(nic("853400937v")).toMatchObject({ valid: true, format: "old", birthDate: "1985-12-05", sex: "male" });
    expect(nic("1985 3400 0937")).toMatchObject({ valid: true, format: "new", birthDate: "1985-12-05", sex: "male" });
    expect(nic("200050100011")).toMatchObject({ birthDate: "2000-01-01", sex: "female" });
    expect(toNewNic("853400937V")).toBe("198534000937");
    expect(toNewNic("198534000937")).toBe("198534000937");
    expect(toNewNic("1")).toBeNull();
  });
  it("leaves room for 29 February in every year", () => {
    const day = (year: number, n: string) => { const r = nic(`${year}${n}00011`); return r.valid ? r.birthDate : r.reason; };
    expect([day(2000, "059"), day(2000, "060"), day(2000, "061"), day(2000, "366")]).toEqual(["2000-02-28", "2000-02-29", "2000-03-01", "2000-12-31"]);
    expect([day(2001, "059"), day(2001, "061"), day(2001, "366")]).toEqual(["2001-02-28", "2001-03-01", "2001-12-31"]);
    expect(day(2001, "060")).toContain("not a leap year");
    expect(day(1900, "060")).toContain("not a leap year");
    expect(day(2001, "560")).toContain("not a leap year");
  });
  it("refuses numbers that cannot exist", () => {
    for (const bad of ["", "85340093V", "853400937A", "850000937V", "853670937V", "855000937V", "858670937V", "202636100011", "202700100011", "100000100011", "19853400093"]) {
      expect(nic(bad).valid, bad).toBe(false);
    }
  });
});

describe("phone", () => {
  it("knows every prefix", () => {
    for (const p of Object.keys(mobilePrefixes)) expect(parsePhone(`${p}1234567`)).toMatchObject({ valid: true, type: "mobile" });
    for (const p of Object.keys(areaCodes)) expect(parsePhone(`${p}2345678`)).toMatchObject({ valid: true, type: "fixed" });
  });
  it("accepts the usual ways of typing", () => {
    for (const v of ["0771234567", "077 123 4567", "077-1234567", "+94771234567", "94771234567", "0094 77 123 4567", "+94 (0)77 123 4567", " 0771234567 "]) {
      expect(parsePhone(v), v).toMatchObject({ e164: "+94771234567", national: "077 123 4567", originalNetwork: "Dialog" });
    }
    expect(formatPhone("0112345678", "international")).toBe("+94 11 234 5678");
  });
  it("refuses bad numbers", () => {
    for (const v of ["", "077123456", "07712345678", "0731234567", "0791234567", "0001234567", "+14155550100", "771234567", "077123456a", "119", "+0771234567"]) {
      expect(parsePhone(v).valid, v).toBe(false);
      expect(formatPhone(v)).toBeNull();
    }
  });
});

describe("places", () => {
  it("has 9 provinces and 25 districts, all named and linked", () => {
    expect([provinces.length, districts.length]).toEqual([9, 25]);
    expect(new Set(districts.map((d) => d.id)).size).toBe(25);
    for (const p of provinces) expect(districtsOf(p.id).length).toBeGreaterThan(0);
    for (const x of [...provinces, ...districts]) {
      expect(x.si).toMatch(/^[\u0d80-\u0dff\u200d ]+$/);
      expect(x.ta).toMatch(/^[\u0b80-\u0bff ]+$/);
    }
    expect(districts.every((d) => provinces.some((p) => p.id === d.provinceId))).toBe(true);
  });
});

describe("holidays", () => {
  it("has real dates in order, and one full moon about every 29.5 days", () => {
    for (const [year, count, poyas] of [[2026, 26, 13], [2027, 25, 12]] as const) {
      const list = holidays(year)!;
      expect(list.length).toBe(count);
      expect(list.map((h) => h.date)).toEqual(list.map((h) => h.date).sort());
      expect(list.filter((h) => h.kinds.includes("mercantile")).length).toBe(8);
      const moons = list.filter((h) => h.poya).map((h) => Date.parse(h.date) / 86_400_000);
      expect(moons.length).toBe(poyas);
      moons.slice(1).forEach((m, i) => expect([29, 30]).toContain(m - moons[i]!));
    }
  });
  it("answers, and says when it does not know", () => {
    expect(isHoliday("2027-05-19")).toMatchObject({ known: true, holiday: true });
    expect(isHoliday("2026-05-01")).toMatchObject({ holidays: [{ poya: true }, { poya: false }] });
    expect(isHoliday("2027-05-19", "mercantile")).toMatchObject({ known: true, holiday: false });
    expect(isHoliday("2027-05-18")).toMatchObject({ known: true, holiday: false });
    for (const d of ["2028-01-01", "2025-12-25", "2027-02-30", "19/05/2027", "2027-05-19T00:00:00Z"]) expect(isHoliday(d)).toEqual({ known: false });
    expect(holidays(2030)).toBeNull();
  });
  it("finds the next working day", () => {
    expect(nextWorkingDay("2026-12-24")).toEqual({ known: true, date: "2026-12-28" });
    expect(nextWorkingDay("2027-04-12")).toEqual({ known: true, date: "2027-04-15" });
    expect(nextWorkingDay("2026-12-24", { weekend: [0] })).toEqual({ known: true, date: "2026-12-26" });
    expect(nextWorkingDay("2027-12-31")).toEqual({ known: false });
  });
});
