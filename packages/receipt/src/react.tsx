"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { blockTypes } from "./template.js";
import { fillIns, renderReceipt, type RenderOptions } from "./render.js";
import { sampleReceipt } from "./sample.js";
import { papers, paperWidth, type Align, type Block, type BlockType, type Lang, type Paper, type Receipt, type Template } from "./types.js";

export interface ReceiptViewProps extends RenderOptions {
  receipt: Receipt;
  template: Template;
  paper: Paper;
  className?: string;
}

/** Shows a receipt at its real size, made smaller when the space is narrow. Your page's styles do not reach it. */
export function ReceiptView({ receipt, template, paper, className, fontFamily, labels, timeZone }: ReceiptViewProps) {
  const host = useRef<HTMLDivElement>(null);
  const { html, css } = useMemo(
    () => renderReceipt(receipt, template, paper, {
      ...(fontFamily ? { fontFamily } : {}), ...(labels ? { labels } : {}), ...(timeZone ? { timeZone } : {}),
    }),
    [receipt, template, paper, fontFamily, labels, timeZone],
  );

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const root = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    const { paper: full, printable } = paperWidth[paper];
    // A stylesheet object works under a strict Content-Security-Policy. A style tag may not.
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`:host{display:block;overflow:hidden}.paper{box-sizing:border-box;width:${full}mm;margin:0 auto;padding:4mm ${(full - printable) / 2}mm;background:#fff}\n${css}`);
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = `<div class="paper">${html}</div>`;
    const box = root.firstElementChild as HTMLElement;
    const fit = () => {
      const scale = Math.min(1, el.clientWidth / ((full * 96) / 25.4));
      if (scale > 0) box.style.zoom = String(scale);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, [html, css, paper]);

  return <div ref={host} className={className} role="img" aria-label={`Receipt ${receipt.number}, ${paper}`} />;
}

const BLOCK_NAMES: Record<BlockType, string> = {
  header: "Shop details", title: "Title", info: "Invoice number and date", customer: "Customer", items: "Items",
  totals: "Totals", text: "Your own text", divider: "Line", qr: "QR code", footer: "Footer message",
};
const LANGS: Record<Lang, string> = { en: "English", si: "සිංහල", ta: "தமிழ்" };
const ALIGNS: Align[] = ["left", "center", "right"];
const TEXT_HINT: Partial<Record<BlockType, string>> = {
  title: "INVOICE", text: "Type anything, like payment terms", qr: "A web address or any text", footer: "Leave empty to use the shop's own message",
};
const CAN_ALIGN: BlockType[] = ["header", "title", "info", "customer", "text", "qr", "footer"];

export interface ReceiptDesignerProps extends RenderOptions {
  value: Template;
  onChange: (template: Template) => void;
  /** Sale shown in the preview. */
  sample?: Receipt;
  paper?: Paper;
  onPaperChange?: (paper: Paper) => void;
  className?: string;
}

/** Edit a template by blocks, with a live preview. Import `@simpleidealabs/receipt/designer.css` for the looks. */
export function ReceiptDesigner({ value, onChange, sample = sampleReceipt, paper: paperProp, onPaperChange, className, ...options }: ReceiptDesignerProps) {
  const [ownPaper, setOwnPaper] = useState<Paper>("80mm");
  const paper = paperProp ?? ownPaper;
  const setPaper = (next: Paper) => {
    setOwnPaper(next);
    onPaperChange?.(next);
  };
  const [said, setSaid] = useState("");
  const uid = useId();
  const list = useRef<HTMLOListElement>(null);
  const focusAfter = useRef<string | null>(null);
  const { blocks } = value;

  // Moving or removing a block must not lose the keyboard user's place.
  useEffect(() => {
    if (!focusAfter.current) return;
    const target = list.current?.querySelector<HTMLElement>(`[data-focus="${CSS.escape(focusAfter.current)}"]`);
    focusAfter.current = null;
    (target ?? list.current)?.focus();
  }, [blocks]);

  const setBlocks = (next: Block[]) => onChange({ ...value, blocks: next });
  const patch = (i: number, change: (b: Block) => Block) => setBlocks(blocks.map((b, k) => (k === i ? change(b) : b)));
  const move = (i: number, by: -1 | 1) => {
    const to = i + by;
    if (to < 0 || to >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[to]] = [next[to]!, next[i]!];
    focusAfter.current = `${by < 0 ? "up" : "down"}-${blocks[i]!.id}`;
    setSaid(`${BLOCK_NAMES[blocks[i]!.type]} moved to place ${to + 1} of ${blocks.length}`);
    setBlocks(next);
  };
  const remove = (i: number) => {
    const next = blocks.filter((_, k) => k !== i);
    const near = next[Math.min(i, next.length - 1)];
    focusAfter.current = near ? `remove-${near.id}` : "none";
    setSaid(`${BLOCK_NAMES[blocks[i]!.type]} removed`);
    setBlocks(next);
  };
  const add = (type: BlockType) => {
    let n = blocks.length + 1;
    while (blocks.some((b) => b.id === `b${n}`)) n++;
    setSaid(`${BLOCK_NAMES[type]} added at the end`);
    setBlocks([...blocks, { id: `b${n}`, type, ...(type === "title" ? { text: "INVOICE" } : {}) }]);
  };
  const toggle = (i: number, p: Paper) =>
    patch(i, ({ showOn, ...b }) => {
      const now = showOn ?? papers;
      const next = papers.filter((x) => (x === p ? !now.includes(x) : now.includes(x)));
      return next.length === papers.length ? b : { ...b, showOn: next };
    });

  return (
    <div className={`si-designer${className ? ` ${className}` : ""}`}>
      <div className="si-designer-edit">
        <label className="si-designer-field">
          Label language
          <select value={value.lang ?? "en"} onChange={(e) => onChange({ ...value, lang: e.target.value as Lang })}>
            {(Object.keys(LANGS) as Lang[]).map((l) => <option key={l} value={l}>{LANGS[l]}</option>)}
          </select>
        </label>
        <ol ref={list} tabIndex={-1} className="si-designer-blocks" aria-label="Blocks">
          {blocks.map((b, i) => {
            const name = BLOCK_NAMES[b.type];
            const hint = TEXT_HINT[b.type];
            return (
              <li key={b.id}>
                <div className="si-designer-bar">
                  <span className="si-designer-name">{name}</span>
                  <button type="button" data-focus={`up-${b.id}`} aria-label={`Move ${name} up`} aria-disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button type="button" data-focus={`down-${b.id}`} aria-label={`Move ${name} down`} aria-disabled={i === blocks.length - 1} onClick={() => move(i, 1)}>↓</button>
                  <button type="button" data-focus={`remove-${b.id}`} aria-label={`Remove ${name}`} onClick={() => remove(i)}>✕</button>
                </div>
                {hint !== undefined && (
                  b.type === "text" || b.type === "footer"
                    ? <textarea rows={2} aria-label={`${name} text`} placeholder={hint} value={b.text ?? ""} onChange={(e) => patch(i, (x) => ({ ...x, text: e.target.value }))} />
                    : <input aria-label={`${name} text`} placeholder={hint} value={b.text ?? ""} onChange={(e) => patch(i, (x) => ({ ...x, text: e.target.value }))} />
                )}
                <div className="si-designer-options">
                  {CAN_ALIGN.includes(b.type) && (
                    <label>
                      Align{" "}
                      <select value={b.align ?? ""} onChange={(e) => patch(i, ({ align: _old, ...x }) => (e.target.value ? { ...x, align: e.target.value as Align } : x))}>
                        <option value="">Auto</option>
                        {ALIGNS.map((a) => <option key={a} value={a}>{a[0]!.toUpperCase() + a.slice(1)}</option>)}
                      </select>
                    </label>
                  )}
                  <fieldset>
                    <legend>Print on</legend>
                    {papers.map((p) => (
                      <label key={p}>
                        <input type="checkbox" checked={!b.showOn || b.showOn.includes(p)} onChange={() => toggle(i, p)} /> {p}
                      </label>
                    ))}
                  </fieldset>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="si-designer-add" role="group" aria-label="Add a block">
          {blockTypes.map((t) => <button key={t} type="button" onClick={() => add(t)}>+ {BLOCK_NAMES[t]}</button>)}
        </div>
        <p className="si-designer-hint">In your own text you can use {fillIns.map((f) => `{{${f}}}`).join(" ")}</p>
        <div role="status" className="si-designer-said">{said}</div>
      </div>
      <div className="si-designer-preview">
        <fieldset className="si-designer-papers">
          <legend>Paper</legend>
          {papers.map((p) => (
            <label key={p}>
              <input type="radio" name={`${uid}-paper`} checked={paper === p} onChange={() => setPaper(p)} /> {p}
            </label>
          ))}
        </fieldset>
        <ReceiptView receipt={sample} template={value} paper={paper} {...options} className="si-designer-paper" />
      </div>
    </div>
  );
}
