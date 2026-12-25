import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, it } from "vitest";
import { sinhalaFonts } from "../src/index.js";

const require = createRequire(import.meta.url);

it.each(sinhalaFonts)("$name matches the installed font", (f) => {
  const css = readFileSync(new URL(`../css/${f.id}.css`, import.meta.url), "utf8");
  const family = /"([^"]+)"/.exec(f.fontFamily)![1]!;
  expect(css).toContain(`--font-sinhala: ${f.fontFamily};`);
  const imports = [...css.matchAll(/@import "([^"]+)"/g)].map((m) => m[1]!);
  expect(imports.length).toBeGreaterThan(0);
  for (const path of imports) {
    const source = readFileSync(require.resolve(path), "utf8");
    expect(source).toContain(`font-family: '${family}'`);
    expect(source).toMatch(/sinhala-.*\.woff2/);
    if (f.variable) expect(source).toContain(`font-weight: ${f.weights.join(" ")}`);
  }
});
