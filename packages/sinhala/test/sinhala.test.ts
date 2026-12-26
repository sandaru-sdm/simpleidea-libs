import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fromUnicode, fromUnicodeRuns, legacyFonts, looksLegacy, runsToHtml, toUnicode } from "../src/index.js";

const fixtures = JSON.parse(readFileSync(new URL("../../../docs/fixtures/fm-abhaya.json", import.meta.url), "utf8")) as {
  cases: { unicode: string; legacy: string }[];
};
const J = "\u0dca\u200d";
const consonants = [..."කඛගඝඟචඡජඣඤඥටඨඩඪණඬතථදධනඳපඵබභමඹයරලවශෂසහළෆ"];
const signs = ["", "්", "ා", "ැ", "ෑ", "ි", "ී", "ු", "ූ", "ෘ", "ෙ", "ේ", "ො", "ෝ", "ෞ", "ෛ", "ං"];

describe("FM", () => {
  it.each(fixtures.cases)("reads $unicode", ({ unicode, legacy }) => expect(toUnicode(legacy)).toBe(unicode));
  it.each(fixtures.cases)("writes $unicode", ({ unicode, legacy }) => expect(fromUnicode(unicode)).toBe(legacy));
  it("uses the known spelling of common words", () => {
    expect(toUnicode("ish¨u")).toBe("සියලුම");
    expect(toUnicode("fldfyduo@")).toBe("කොහොමද?");
    expect(toUnicode("Y%S ,xld")).toBe(`ශ${J}රී ලංකා`);
  });
});

describe.each(legacyFonts)("%s", (font) => {
  const round = (s: string) => toUnicode(fromUnicode(s, { font }), { font, keep: [] });
  it("keeps every letter with every sign", () => {
    const wrong = consonants.flatMap((c) => signs.map((s) => (c + s).normalize("NFC"))).filter((s) => round(s) !== s);
    expect(wrong).toEqual([]);
  });
  it("keeps yansaya and rakaransaya with every sign", () => {
    const wrong = [..."කගචටඩතදධපබමවශසහ"]
      .flatMap((c) => ["ය", "ර"].flatMap((r) => signs.map((s) => (c + J + r + s).normalize("NFC"))))
      .filter((s) => round(s) !== s);
    expect(wrong).toEqual([]);
  });
  it("keeps independent vowels", () => {
    for (const v of "අආඇඈඉඊඋඌඑඒඓඔඕඖ") expect(round(v)).toBe(v);
  });
  it("leaves blank text alone", () => {
    for (const s of ["", " ", "\n\t \r\n", "2026"]) {
      expect(toUnicode(s, { font })).toBe(s);
      expect(fromUnicode(s, { font })).toBe(s);
    }
  });
});

describe("mixed English", () => {
  it("splits runs", () => {
    const runs = fromUnicodeRuns("Hello ලංකාව 2026");
    expect(runs).toEqual([{ kind: "other", text: "Hello" }, { kind: "legacy", text: " ,xldj 2026" }]);
  });
  it("keeps punctuation inside English as it is", () => {
    const runs = fromUnicodeRuns("අපි info@simpleidea.lk, A4 (Gloss) ගමු.");
    expect(runs.map((r) => r.kind)).toEqual(["legacy", "other", "legacy"]);
    expect(runs[1]!.text).toBe("info@simpleidea.lk, A4 (Gloss");
  });
  it("joins to the plain result", () => {
    const s = "මුද්‍රණ Print සේවාව (Colombo) 10%";
    expect(fromUnicodeRuns(s).map((r) => r.text).join("")).toBe(fromUnicode(s));
  });
  it("leaves addresses alone when reading", () => {
    expect(toUnicode(",xld https://simpleidea.lk/a?b=1 ,xld info@simpleidea.lk")).toBe("ලංකා https://simpleidea.lk/a?b=1 ලංකා info@simpleidea.lk");
  });
  it("accepts custom keep patterns, with any flags", () => {
    expect(toUnicode("Hello ,xld", { keep: [/hello/iy] })).toBe("Hello ලංකා");
    expect(toUnicode(",xld", { keep: [/x*?/] })).toBe("ලංකා");
  });
  it("sends punctuation Kaputa lacks to the normal font", () => {
    expect(fromUnicodeRuns("ලංකා;", { font: "kaputa" }).at(-1)).toEqual({ kind: "other", text: ";" });
  });
});

describe("a Word document set in FM Ababld, FM Basuru and FM Bindumathi", () => {
  const lines = JSON.parse(readFileSync(new URL("./fm-document.json", import.meta.url), "utf8")) as { legacy: string; unicode: string }[];
  it.each(lines)("reads $unicode", ({ unicode, legacy }) => expect(toUnicode(legacy)).toBe(unicode));
  it.each(lines)("writes $unicode", ({ unicode, legacy }) => expect(fromUnicode(unicode)).toBe(legacy));
  it("still reads the other ways to type the same letters", () => {
    expect(toUnicode("› iu`.")).toBe("ශ්\u200dරී සමඟ");
    expect(toUnicode(fromUnicode("අඟුරු"))).toBe("අඟුරු");
  });
});

describe("runsToHtml", () => {
  it("escapes text and font names", () => {
    const html = runsToHtml([{ kind: "other", text: "<img src=x> & 'a'\nb" }], { legacyFamily: "FMAbhaya", otherFamily: `Arial';x:url("y")` });
    expect(html).toBe(`<span style="font-family:'Arialxurly'">&#60;img src=x&#62; &#38; &#39;a&#39;<br>b</span>`);
  });
});

describe("other input", () => {
  it("tidies misplaced joiners", () => expect(fromUnicode("ප\u200d්\u200dරජාව")).toBe(fromUnicode("ප්\u200dරජාව")));
  it("rejects an unknown font", () => expect(() => toUnicode("a", { font: "toString" as never })).toThrow(/Unknown font/));
  it("guesses old text", () => {
    for (const c of fixtures.cases.filter((c) => c.legacy.length > 12)) expect(looksLegacy(c.legacy)).toBeGreaterThan(0.4);
    for (const s of ["Hello, how are you today?", "ලංකාව", "", "See https://simpleidea.lk/a?b=1", "Rs. 1,500.00 (A4)"]) expect(looksLegacy(s)).toBeLessThan(0.2);
  });
});
