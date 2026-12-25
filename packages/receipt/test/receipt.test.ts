import { describe, expect, it } from "vitest";
import { checkTemplate, defaultTemplate, papers, renderReceipt, sampleReceipt, type Receipt, type Template } from "../src/index.js";

const one = (block: object): Template => ({ version: 1, blocks: [{ id: "x", ...block } as never] });

describe("checkTemplate", () => {
  it("accepts a good template unchanged, also after JSON", () => {
    expect(checkTemplate(JSON.parse(JSON.stringify(defaultTemplate)))).toEqual({ ok: true, template: defaultTemplate, dropped: [] });
  });
  it("explains a broken one", () => {
    for (const bad of [null, "x", [], {}, { version: 1 }, { version: "1", blocks: [] }, { version: 1, blocks: Array(101).fill({}) }]) {
      const result = checkTemplate(bad);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.problems.length).toBeGreaterThan(0);
    }
  });
  it("refuses a newer version", () => {
    expect(checkTemplate({ version: 2, blocks: [] })).toEqual({ ok: false, problems: ["The template is version 2. This kit reads version 1."] });
  });
  it("drops unknown blocks and wrong values, and keeps ids unique", () => {
    const result = checkTemplate({
      version: 1, lang: "fr",
      blocks: [{ id: "a", type: "title", align: "up", text: 5 }, { id: "a", type: "text", showOn: ["A4", "A0"] }, { type: "video" }, null, { type: "divider" }],
    });
    if (!result.ok) throw new Error("should pass");
    expect(result.dropped).toHaveLength(2);
    expect(result.template).toEqual({ version: 1, blocks: [{ id: "a", type: "title" }, { id: "b2", type: "text", showOn: ["A4"] }, { id: "b5", type: "divider" }] });
  });
});

describe("renderReceipt", () => {
  it("shows markup in any field as plain text", () => {
    const bad = `<script>alert("1")</script>'"><img src=x onerror=alert(1)>`;
    const receipt: Receipt = {
      shop: { name: bad, address: bad, phone: bad, email: bad, logoUrl: bad }, number: bad, date: bad, customer: { name: bad, phone: bad },
      items: [{ name: bad, note: bad, qty: 1, unitPrice: 1, total: 1 }], totals: { subtotal: 1, total: 1 }, currency: bad, footer: bad,
    };
    const template: Template = { version: 1, blocks: ["header", "title", "info", "customer", "items", "totals", "text", "divider", "footer"].map((type, i) => ({ id: `${i}`, type: type as never, text: `${bad}{{number}}` })) };
    for (const paper of papers) {
      const { html } = renderReceipt(receipt, template, paper, { labels: { invoice: bad, item: bad, total: bad } });
      expect(html).not.toMatch(/<script|<img|onerror=alert\(1\)>/);
      expect(html).toContain("&#60;script&#62;");
    }
  });
  it("only allows https and picture data logos", () => {
    const html = (logoUrl: string) => renderReceipt({ ...sampleReceipt, shop: { name: "S", logoUrl } }, one({ type: "header" }), "80mm").html;
    expect(html("https://example.lk/a.png")).toContain("<img");
    expect(html("data:image/png;base64,AAAA")).toContain("<img");
    for (const bad of ["javascript:alert(1)", "http://example.lk/a.png", "data:image/svg+xml;base64,AAAA", "data:text/html;base64,AAAA"]) expect(html(bad)).not.toContain("<img");
  });
  it("cannot break out of the stylesheet through the font name", () => {
    expect(renderReceipt(sampleReceipt, defaultTemplate, "A4", { fontFamily: `x}</style><script>` }).css).not.toMatch(/<|x}/);
  });
  it("uses two lines per item on rolls and a table on pages", () => {
    expect(renderReceipt(sampleReceipt, defaultTemplate, "58mm").html).toContain(`<span>2 x 2,000.00</span><span class="num">4,000.00</span>`);
    expect(renderReceipt(sampleReceipt, defaultTemplate, "58mm").html).not.toContain("<table");
    expect(renderReceipt(sampleReceipt, defaultTemplate, "A5").html).toContain("<thead>");
  });
  it("puts the title beside the shop on pages only", () => {
    expect(renderReceipt(sampleReceipt, defaultTemplate, "A4").html).toContain(`class="head"`);
    expect(renderReceipt(sampleReceipt, defaultTemplate, "80mm").html).not.toContain(`class="head"`);
  });
  it("respects showOn", () => {
    const t = one({ type: "text", text: "Bank details", showOn: ["A4"] });
    expect(renderReceipt(sampleReceipt, t, "A4").html).toContain("Bank details");
    expect(renderReceipt(sampleReceipt, t, "80mm").html).not.toContain("Bank details");
  });
  it("prints the totals it is given, and leaves out what is missing", () => {
    const html = renderReceipt({ ...sampleReceipt, totals: { subtotal: 1, total: 1234567.5, balance: 0 } }, one({ type: "totals" }), "80mm").html;
    expect(html).toContain("LKR 1,234,567.50");
    expect(html).toContain("Balance");
    expect(html).not.toMatch(/Paid|Subtotal|Discount/);
  });
  it("fills in values and leaves unknown names alone", () => {
    expect(renderReceipt(sampleReceipt, one({ type: "text", text: "{{number}} {{ total }} {{constructor}}" }), "A4").html).toContain("INV-0001 5,000.00 {{constructor}}");
  });
  it("formats dates without moving the day, and in the zone asked for", () => {
    const info = (date: string, timeZone?: string) => renderReceipt({ ...sampleReceipt, date }, one({ type: "info" }), "80mm", timeZone ? { timeZone } : {}).html;
    expect(info("2026-01-15")).toContain("15 Jan 2026<");
    expect(info("2026-01-15T20:00:00Z", "Asia/Colombo")).toContain("16 Jan 2026, 01:30");
    expect(info("soon")).toContain("soon");
  });
  it("makes a QR code, or prints the text when it is too long", () => {
    expect(renderReceipt(sampleReceipt, one({ type: "qr", text: "https://example.lk/{{number}}" }), "58mm").html).toContain("<svg");
    expect(renderReceipt(sampleReceipt, one({ type: "qr", text: "a".repeat(5000) }), "58mm").html).toContain("aaaa");
    expect(renderReceipt(sampleReceipt, one({ type: "qr" }), "58mm").html).not.toContain("<svg");
  });
  it("prints labels in Sinhala and Tamil", () => {
    expect(renderReceipt(sampleReceipt, { ...defaultTemplate, lang: "si" }, "80mm").html).toContain("මුළු එකතුව");
    expect(renderReceipt(sampleReceipt, { ...defaultTemplate, lang: "ta" }, "80mm").html).toContain("மொத்தம்");
  });
});
