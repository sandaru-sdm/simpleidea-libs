# @simpleidealabs/sinhala

Turn text typed in old Sinhala fonts (FM Abhaya, DL-Manel, Kaputa) into Unicode, and back. English in the middle of a sentence stays English.

No dependencies. Works in the browser and in Node 22 or later. Text never leaves your app.

```sh
npm install @simpleidealabs/sinhala
```

## Old font to Unicode

```js
import { toUnicode } from "@simpleidealabs/sinhala";

toUnicode("fldfyduo@");                      // කොහොමද?
toUnicode("kW", { font: "kaputa" });         // කී
toUnicode("Hello ,xld", { keep: [/Hello/] }); // Hello ලංකා
```

In an old font, the letter `H` *is* a Sinhala sign. Plain text does not say which letters were meant as English, so English is read as Sinhala unless you name it in `keep`. Web and email addresses are kept by default.

## Unicode to old font

```js
import { fromUnicode, fromUnicodeRuns, runsToHtml } from "@simpleidealabs/sinhala";

fromUnicode("ලංකාව");                 // ,xldj

const runs = fromUnicodeRuns("Hello ලංකාව 2026");
// [ { kind: "other",  text: "Hello" },
//   { kind: "legacy", text: " ,xldj 2026" } ]

// Paste into Word with the right font on each part
runsToHtml(runs, { legacyFamily: "FMAbhaya", otherFamily: "Arial" });
```

Show `legacy` runs in the old font and `other` runs in a normal font.

## Is this old text?

```js
import { looksLegacy } from "@simpleidealabs/sinhala";
looksLegacy("uqøK fiajdj"); // 0.5
looksLegacy("Hello there"); // 0
```

It gives the share of words that look like old text. Treat it as a guess and ask the user before you convert.

## Fonts

| `font` | Covers |
|---|---|
| `"fm"` (default) | FM Abhaya, FM Malithi, FM Bindumathi and other FM fonts |
| `"dl-manel"` | DL-Manel |
| `"kaputa"` | Kaputadotcom |

This package does not include any font files. For Unicode web fonts see `@simpleidealabs/sinhala-fonts`.

## Limits

- Some touching letters have no glyph in the old fonts. They are written with an al-lakuna, which reads the same.
- DL-Manel and Kaputa have had less testing than FM. If a letter comes out wrong, please open an issue with the original text.

## Licence

MIT, by [Simple Idea](https://simpleidea.lk). The letter tables build on earlier open source work; see `NOTICE`.
