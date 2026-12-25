import { papers, type Align, type Block, type BlockType, type Lang, type Paper, type Template } from "./types.js";

export const blockTypes: readonly BlockType[] = [
  "header", "title", "info", "customer", "items", "totals", "text", "divider", "qr", "footer",
];

export const defaultTemplate: Template = {
  version: 1,
  lang: "en",
  blocks: [
    { id: "b1", type: "header" },
    { id: "b2", type: "title", text: "INVOICE" },
    { id: "b3", type: "info" },
    { id: "b4", type: "customer" },
    { id: "b5", type: "items" },
    { id: "b6", type: "totals" },
    { id: "b7", type: "footer" },
  ],
};

export type TemplateCheck =
  /** `dropped` says what was left out, such as a block type this version does not know. */
  | { ok: true; template: Template; dropped: string[] }
  | { ok: false; problems: string[] };

const MAX_BLOCKS = 100;
const MAX_TEXT = 2000;
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Checks a template that came from a file or a database. Never throws. */
export function checkTemplate(value: unknown): TemplateCheck {
  if (!isObject(value)) return { ok: false, problems: ["The template is not an object."] };
  const problems: string[] = [];
  if (typeof value.version === "number" && value.version > 1) {
    return { ok: false, problems: [`The template is version ${value.version}. This kit reads version 1.`] };
  }
  if (value.version !== 1) problems.push("The template has no valid version.");
  if (!Array.isArray(value.blocks)) problems.push("The template has no list of blocks.");
  else if (value.blocks.length > MAX_BLOCKS) problems.push(`The template has more than ${MAX_BLOCKS} blocks.`);
  if (problems.length > 0) return { ok: false, problems };

  const dropped: string[] = [];
  const used = new Set<string>();
  const blocks: Block[] = [];
  (value.blocks as unknown[]).forEach((raw, i) => {
    const where = `Block ${i + 1}`;
    if (!isObject(raw) || !blockTypes.includes(raw.type as BlockType)) {
      const type = isObject(raw) && typeof raw.type === "string" ? ` "${raw.type.slice(0, 40)}"` : "";
      dropped.push(`${where}: unknown type${type}.`);
      return;
    }
    let id = typeof raw.id === "string" && raw.id !== "" && !used.has(raw.id) ? raw.id : "";
    for (let n = i + 1; id === ""; n++) if (!used.has(`b${n}`)) id = `b${n}`;
    used.add(id);
    const block: Block = { id, type: raw.type as BlockType };
    if (typeof raw.text === "string") {
      block.text = raw.text.slice(0, MAX_TEXT);
      if (raw.text.length > MAX_TEXT) dropped.push(`${where}: text cut to ${MAX_TEXT} characters.`);
    }
    if (["left", "center", "right"].includes(raw.align as string)) block.align = raw.align as Align;
    if (Array.isArray(raw.showOn)) block.showOn = papers.filter((p) => (raw.showOn as unknown[]).includes(p)) as Paper[];
    blocks.push(block);
  });
  const template: Template = { version: 1, blocks };
  if (["en", "si", "ta"].includes(value.lang as string)) template.lang = value.lang as Lang;
  return { ok: true, template, dropped };
}
