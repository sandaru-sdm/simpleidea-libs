export interface SinhalaFont {
  id: "noto-sans-sinhala" | "noto-serif-sinhala" | "abhaya-libre" | "gemunu-libre" | "stick-no-bills" | "yaldevi";
  name: string;
  /** Value for the CSS `font-family` property, with a fallback. */
  fontFamily: string;
  /** Lightest and heaviest weight. */
  weights: readonly [number, number];
  /** Variable fonts accept every weight in the range. The other has only the listed steps. */
  variable: boolean;
  /** Stylesheet to import. */
  css: string;
  bestFor: string;
  licence: "OFL-1.1";
  /** Where to download the font for desktop use. */
  download: string;
}

const font = (
  id: SinhalaFont["id"],
  name: string,
  generic: "serif" | "sans-serif",
  weights: readonly [number, number],
  bestFor: string,
  variable = true,
): SinhalaFont => ({
  id,
  name,
  fontFamily: `"${name}${variable ? " Variable" : ""}", ${generic}`,
  weights,
  variable,
  css: `@simpleidealabs/sinhala-fonts/${id}.css`,
  bestFor,
  licence: "OFL-1.1",
  download: `https://fonts.google.com/specimen/${name.replaceAll(" ", "+")}`,
});

export const sinhalaFonts: readonly SinhalaFont[] = [
  font("noto-sans-sinhala", "Noto Sans Sinhala", "sans-serif", [100, 900], "Apps, forms and body text"),
  font("noto-serif-sinhala", "Noto Serif Sinhala", "serif", [100, 900], "Articles and long reading"),
  font("abhaya-libre", "Abhaya Libre", "serif", [400, 800], "Books and invitations. The open Unicode version of FM Abhaya.", false),
  font("gemunu-libre", "Gemunu Libre", "sans-serif", [200, 800], "Headings"),
  font("stick-no-bills", "Stick No Bills", "sans-serif", [200, 800], "Posters and large text"),
  font("yaldevi", "Yaldevi", "sans-serif", [200, 700], "Friendly headings and buttons"),
];

export function getSinhalaFont(id: SinhalaFont["id"]): SinhalaFont | undefined {
  return sinhalaFonts.find((f) => f.id === id);
}
