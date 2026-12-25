import { encode } from "uqr";
import { labels as allLabels, type Labels } from "./labels.js";
import { isRoll, paperWidth, type Block, type Paper, type Receipt, type Template } from "./types.js";

export interface RenderOptions {
  /** CSS `font-family` value. For Sinhala, use a font such as Noto Sans Sinhala. */
  fontFamily?: string;
  /** Replace some of the printed labels. */
  labels?: Partial<Labels>;
  /** Time zone for the printed time, such as `"Asia/Colombo"`. Default: the zone of the device. */
  timeZone?: string;
}

export interface RenderedReceipt {
  /** Safe to put in a page: every value is escaped. */
  html: string;
  css: string;
}

export const escapeHtml = (value: unknown): string =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const number = (n: number, min: number, max: number) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { minimumFractionDigits: min, maximumFractionDigits: max }) : "-";
const money = (n: number) => number(n, 2, 2);

function formatDate(iso: string, timeZone?: string): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = { day: "2-digit", month: "short", year: "numeric" } as const;
  try {
    return dateOnly
      ? date.toLocaleString("en-GB", { ...day, timeZone: "UTC" })
      : date.toLocaleString("en-GB", { ...day, hour: "2-digit", minute: "2-digit", ...(timeZone ? { timeZone } : {}) });
  } catch {
    return iso;
  }
}

const safeLogo = (url: string | undefined): string | null =>
  url && (/^https:\/\//i.test(url) || /^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=]+$/i.test(url)) ? url : null;

/** Values that `text`, `title`, `qr` and `footer` blocks can use, written as `{{name}}`. */
export const fillIns = ["shopName", "number", "date", "customerName", "total", "paid", "balance"] as const;

function fill(text: string, r: Receipt, options: RenderOptions): string {
  const values: Record<(typeof fillIns)[number], string> = {
    shopName: r.shop.name,
    number: r.number,
    date: formatDate(r.date, options.timeZone),
    customerName: r.customer?.name ?? "",
    total: money(r.totals.total),
    paid: r.totals.paid === undefined ? "" : money(r.totals.paid),
    balance: r.totals.balance === undefined ? "" : money(r.totals.balance),
  };
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, key: string) =>
    Object.hasOwn(values, key) ? values[key as keyof typeof values] : whole,
  );
}

function qrSvg(text: string): string {
  try {
    const { data, size } = encode(text, { ecc: "M", border: 0 });
    let path = "";
    data.forEach((row, y) => row.forEach((on, x) => { if (on) path += `M${x} ${y}h1v1h-1z`; }));
    return `<svg class="qr" viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path d="${path}" fill="#000"/></svg>`;
  } catch {
    // Too long for a QR code. Print the text, so nothing is lost without a sign.
    return `<div>${escapeHtml(text)}</div>`;
  }
}

function renderBlock(b: Block, r: Receipt, l: Labels, roll: boolean, options: RenderOptions): string {
  const text = fill(b.text ?? "", r, options);
  const line = (value: string | undefined) => (value ? `<div>${escapeHtml(value)}</div>` : "");
  const row = (name: string, value: string, cls = "") =>
    `<div class="row${cls}"><span>${escapeHtml(name)}</span><span class="num">${escapeHtml(value)}</span></div>`;
  switch (b.type) {
    case "header": {
      const logo = safeLogo(r.shop.logoUrl);
      return (logo ? `<img class="logo" src="${escapeHtml(logo)}" alt="">` : "") +
        `<div class="shop">${escapeHtml(r.shop.name)}</div>` + line(r.shop.address) + line(r.shop.phone) + line(r.shop.email);
    }
    case "title":
      return text ? `<div class="heading">${escapeHtml(text)}</div>` : "";
    case "info":
      return `<div>${escapeHtml(l.invoice)}: ${escapeHtml(r.number)}</div><div>${escapeHtml(l.date)}: ${escapeHtml(formatDate(r.date, options.timeZone))}</div>`;
    case "customer":
      if (!r.customer?.name && !r.customer?.phone) return "";
      return roll
        ? `<div>${escapeHtml(l.customer)}: ${escapeHtml(r.customer.name ?? r.customer.phone)}</div>` + (r.customer.name ? line(r.customer.phone) : "")
        : `<div class="label">${escapeHtml(l.customer)}</div>${line(r.customer.name)}${line(r.customer.phone)}`;
    case "items": {
      const note = (n: string | undefined) => (n ? `<div class="note">${escapeHtml(n)}</div>` : "");
      if (roll) {
        return r.items.map((i) =>
          `<div class="item"><div>${escapeHtml(i.name)}</div>${note(i.note)}${row(`${number(i.qty, 0, 3)} x ${money(i.unitPrice)}`, money(i.total))}</div>`,
        ).join("");
      }
      const head = `<tr><th>${escapeHtml(l.item)}</th><th class="num">${escapeHtml(l.qty)}</th><th class="num">${escapeHtml(l.price)}</th><th class="num">${escapeHtml(l.amount)}</th></tr>`;
      const rows = r.items.map((i) =>
        `<tr><td>${escapeHtml(i.name)}${note(i.note)}</td><td class="num">${number(i.qty, 0, 3)}</td><td class="num">${money(i.unitPrice)}</td><td class="num">${money(i.total)}</td></tr>`,
      ).join("");
      return `<table><thead>${head}</thead><tbody>${rows}</tbody></table>`;
    }
    case "totals": {
      const t = r.totals;
      return (
        (t.discount || t.tax ? row(l.subtotal, money(t.subtotal)) : "") +
        (t.discount ? row(l.discount, `-${money(t.discount)}`) : "") +
        (t.tax ? row(l.tax, money(t.tax)) : "") +
        row(l.total, `${r.currency ?? "LKR"} ${money(t.total)}`, " grand") +
        (t.paid === undefined ? "" : row(l.paid, money(t.paid))) +
        (t.balance === undefined ? "" : row(l.balance, money(t.balance)))
      );
    }
    case "text":
      return text ? escapeHtml(text) : "";
    case "divider":
      return "<hr>";
    case "qr":
      return text ? qrSvg(text) : "";
    case "footer":
      return escapeHtml(text || r.footer);
    default:
      return "";
  }
}

/** The receipt as an HTML string and its stylesheet. Put them in a shadow root or an iframe, or scope them yourself. */
export function renderReceipt(receipt: Receipt, template: Template, paper: Paper, options: RenderOptions = {}): RenderedReceipt {
  const roll = isRoll(paper);
  const l: Labels = { ...allLabels[template.lang ?? "en"], ...options.labels };
  const shown = template.blocks
    .filter((b) => !b.showOn || b.showOn.includes(paper))
    .map((b) => ({ b, html: renderBlock(b, receipt, l, roll, options) }))
    .filter(({ html }) => html !== "");
  const wrap = ({ b, html }: (typeof shown)[number]) =>
    `<div class="b b-${b.type}${b.align ? ` a-${b.align}` : ""}">${html}</div>`;

  const parts: string[] = [];
  for (let i = 0; i < shown.length; i++) {
    const at = shown[i]!;
    // On a full page, the title and invoice number sit beside the shop name.
    let end = i + 1;
    const beside = (n: number) => ["title", "info"].includes(shown[n]?.b.type ?? "") && [undefined, "right"].includes(shown[n]!.b.align);
    if (!roll && at.b.type === "header" && [undefined, "left"].includes(at.b.align)) while (beside(end)) end++;
    if (end > i + 1) {
      parts.push(`<div class="head">${wrap(at)}<div class="side">${shown.slice(i + 1, end).map(wrap).join("")}</div></div>`);
      i = end - 1;
    } else parts.push(wrap(at));
  }
  const lang = template.lang ?? "en";
  return {
    html: `<div class="si-receipt ${roll ? "roll" : "page"}" lang="${lang}">${parts.join("")}</div>`,
    css: receiptCss(paper, options.fontFamily),
  };
}

function receiptCss(paper: Paper, fontFamily = "system-ui, sans-serif"): string {
  const roll = isRoll(paper);
  const width = paperWidth[paper].printable;
  const font = fontFamily.replace(/[;{}<>\\]/g, "");
  const base = `.si-receipt,.si-receipt *{box-sizing:border-box;margin:0;padding:0}
.si-receipt{width:${width}mm;color:#000;background:#fff;font-family:${font};text-align:left;overflow-wrap:anywhere;font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.si-receipt .a-left{text-align:left}.si-receipt .a-center{text-align:center}.si-receipt .a-right{text-align:right}
.si-receipt .row{display:flex;justify-content:space-between;gap:2mm}
.si-receipt .num{text-align:right;white-space:nowrap}
.si-receipt .b-text,.si-receipt .b-footer{white-space:pre-wrap}
.si-receipt .grand{font-weight:700}
.si-receipt .logo{display:inline-block;max-width:60%;object-fit:contain}
.si-receipt .shop,.si-receipt .heading{font-weight:700}
.si-receipt hr{border:0;border-top:1px dashed #000}
.si-receipt .qr{display:inline-block}`;
  if (roll) {
    return `${base}
.si-receipt{font-size:${paper === "58mm" ? 9 : 10}pt;line-height:1.4}
.si-receipt .b{margin-bottom:2mm}
.si-receipt .b-header:not([class*="a-"]),.si-receipt .b-title:not([class*="a-"]),.si-receipt .b-qr:not([class*="a-"]),.si-receipt .b-footer:not([class*="a-"]){text-align:center}
.si-receipt .shop{font-size:1.3em}.si-receipt .grand{font-size:1.15em}
.si-receipt .logo{max-height:18mm}.si-receipt .qr{width:26mm;height:26mm}
.si-receipt .b-items{border-top:1px dashed #000;border-bottom:1px dashed #000;padding:1.5mm 0}
.si-receipt .item+.item{margin-top:1mm}`;
  }
  return `${base}
.si-receipt{font-size:${paper === "A5" ? 9 : 10}pt;line-height:1.45}
.si-receipt .b{margin-bottom:5mm}
.si-receipt .head{display:flex;justify-content:space-between;gap:8mm;margin-bottom:5mm}.si-receipt .head .b{margin-bottom:1mm}
.si-receipt .side{text-align:right}
.si-receipt .shop{font-size:1.6em}.si-receipt .heading{font-size:1.7em}
.si-receipt .logo{max-height:16mm}.si-receipt .qr{width:28mm;height:28mm}
.si-receipt .label{font-size:.85em;font-weight:700}
.si-receipt table{width:100%;border-collapse:collapse}
.si-receipt thead{display:table-header-group}
.si-receipt tr{break-inside:avoid}
.si-receipt th,.si-receipt td{padding:1.5mm 1.5mm;vertical-align:top;border-bottom:1px solid #999}
.si-receipt th{border-bottom:2px solid #000;font-weight:700}.si-receipt th:not(.num){text-align:left}
.si-receipt .note{font-size:.9em}
.si-receipt .b-totals{width:55%;margin-left:auto;break-inside:avoid}
.si-receipt .grand{font-size:1.2em;border-top:2px solid #000;margin-top:1mm;padding-top:1mm}
.si-receipt .b-footer:not([class*="a-"]){text-align:center}
.si-receipt .b-footer,.si-receipt .b-qr{break-inside:avoid}`;
}
