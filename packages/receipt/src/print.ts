import { renderReceipt, type RenderOptions } from "./render.js";
import { isRoll, paperWidth, type Paper, type Receipt, type Template } from "./types.js";

export interface PrintOptions extends RenderOptions {
  /** Needed when your page has a Content-Security-Policy with a style nonce. */
  nonce?: string;
}

const PX_PER_MM = 96 / 25.4;
/** Blank space above and below the receipt on a roll, in millimetres. */
const ROLL_MARGIN = 3;

/** The page's own web fonts, with full addresses, so the receipt can use them in its own frame. */
function pageFontFaces(): string {
  const rules: string[] = [];
  const read = (list: CSSRuleList, base: string) => {
    for (const rule of Array.from(list)) {
      if (rule instanceof CSSFontFaceRule) {
        rules.push(rule.cssText.replace(/url\((["']?)(.*?)\1\)/g, (whole, _q, url: string) => {
          try {
            return `url("${new URL(url, base).href}")`;
          } catch {
            return whole;
          }
        }));
      } else if (rule instanceof CSSImportRule && rule.styleSheet) read(rule.styleSheet.cssRules, rule.styleSheet.href ?? base);
      else if ("cssRules" in rule) read((rule as CSSGroupingRule).cssRules, base);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      read(sheet.cssRules, sheet.href ?? document.baseURI);
    } catch {
      // A stylesheet from another site. The browser does not let us read it.
    }
  }
  return rules.join("\n");
}

const settle = (work: Promise<unknown>, ms: number) =>
  Promise.race([work.catch(() => undefined), new Promise((done) => setTimeout(done, ms))]);

/**
 * Opens the browser's print window with only the receipt in it.
 * The promise ends when the window closes. In the print window, margins must be "None" or "Default".
 */
export async function printReceipt(receipt: Receipt, template: Template, paper: Paper, options: PrintOptions = {}): Promise<void> {
  const { html, css } = renderReceipt(receipt, template, paper, options);
  const roll = isRoll(paper);
  const { paper: full, printable } = paperWidth[paper];
  const side = (full - printable) / 2;

  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.title = "Receipt";
  frame.tabIndex = -1;
  Object.assign(frame.style, { position: "fixed", left: "-10000px", top: "0", width: `${full}mm`, height: "297mm", border: "0" });
  // An empty frame would use the browser's old "quirks" layout, which sizes tables and the page differently.
  frame.srcdoc = "<!doctype html>";
  const ready = new Promise((done) => frame.addEventListener("load", done, { once: true }));
  document.body.append(frame);

  try {
    await ready;
    const doc = frame.contentDocument!;
    const win = frame.contentWindow!;
    doc.documentElement.lang = template.lang ?? "en";
    doc.title = receipt.number;
    const addStyle = (text: string) => {
      const style = doc.createElement("style");
      if (options.nonce) style.nonce = options.nonce;
      style.textContent = text;
      doc.head.append(style);
    };
    addStyle(pageFontFaces());
    addStyle(`html,body{margin:0;padding:0;background:#fff}${roll ? `body{padding:${ROLL_MARGIN}mm ${side}mm 0}` : ""}\n${css}`);
    doc.body.innerHTML = html;

    // Wait for the fonts and pictures: they change the height we are about to measure.
    const root = doc.body.firstElementChild as HTMLElement;
    const family = win.getComputedStyle(root).fontFamily;
    const text = root.textContent ?? "";
    await settle(
      Promise.all([
        ...["400", "700"].map((weight) => doc.fonts.load(`${weight} 16px ${family}`, text)),
        ...Array.from(doc.images, (img) => img.decode().catch(() => undefined)),
      ]),
      5000,
    );

    // Printers round line heights differently from screens. Without a little spare, the last block lands on a second page.
    const height = Math.ceil((root.getBoundingClientRect().height / PX_PER_MM) * 1.02) + 2 * ROLL_MARGIN;
    addStyle(roll ? `@page{size:${full}mm ${height}mm;margin:0}` : `@page{size:${paper};margin:${side}mm}`);

    await new Promise<void>((done) => {
      // Some phones never say that printing ended.
      const timer = setTimeout(done, 120_000);
      win.addEventListener("afterprint", () => {
        clearTimeout(timer);
        done();
      });
      win.focus();
      win.print();
    });
  } finally {
    // Let the browser finish with the frame before it goes.
    setTimeout(() => frame.remove(), 500);
  }
}
