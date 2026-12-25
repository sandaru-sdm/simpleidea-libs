# @simpleidealabs/sinhala-fonts

Six free Sinhala web fonts, served from your own site, with line height that suits Sinhala.

```sh
npm install @simpleidealabs/sinhala-fonts
```

Works with Vite, Next.js, Astro and any other bundler that can import CSS from npm.

```js
import "@simpleidealabs/sinhala-fonts/abhaya-libre.css";
import "@simpleidealabs/sinhala-fonts/base.css";
```

```html
<p lang="si">ආයුබෝවන්</p>
```

Mark Sinhala text with `lang="si"`. `base.css` then applies the font and a line height that leaves room for vowel signs. Each font stylesheet also sets `--font-sinhala`, so you can use `font-family: var(--font-sinhala)` anywhere. If you import several fonts, the last one wins.

| Stylesheet | Font | Good for |
|---|---|---|
| `noto-sans-sinhala.css` | Noto Sans Sinhala | Apps, forms and body text |
| `noto-serif-sinhala.css` | Noto Serif Sinhala | Articles and long reading |
| `abhaya-libre.css` | Abhaya Libre (400 and 700) | Books and invitations |
| `gemunu-libre.css` | Gemunu Libre | Headings |
| `stick-no-bills.css` | Stick No Bills | Posters and large text |
| `yaldevi.css` | Yaldevi | Friendly headings and buttons |

Need the list in code, for a font picker?

```js
import { sinhalaFonts } from "@simpleidealabs/sinhala-fonts";
// id, name, fontFamily, weights, variable, css, bestFor, licence, download
```

## Licence

The code is MIT, by [Simple Idea](https://simpleidea.lk). The fonts are OFL-1.1 and come from [Fontsource](https://fontsource.org). You may use them on websites and in print, including paid work. You may not sell the font files on their own.

To convert old FM text to Unicode, see `@simpleidealabs/sinhala`.
