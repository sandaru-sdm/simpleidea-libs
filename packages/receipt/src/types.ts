export type Paper = "58mm" | "80mm" | "A5" | "A4";
export type Align = "left" | "center" | "right";
export type Lang = "en" | "si" | "ta";

export interface Receipt {
  shop: {
    name: string;
    address?: string;
    phone?: string;
    email?: string;
    /** `https:` address, or a `data:image/` PNG, JPEG, GIF or WebP. Anything else is ignored. */
    logoUrl?: string;
  };
  number: string;
  /** ISO date, with or without a time. */
  date: string;
  customer?: { name?: string; phone?: string };
  items: { name: string; qty: number; unitPrice: number; total: number; note?: string }[];
  /** Printed as given. The kit does no arithmetic. */
  totals: { subtotal: number; discount?: number; tax?: number; total: number; paid?: number; balance?: number };
  /** Shown before the grand total. Default `"LKR"`. */
  currency?: string;
  footer?: string;
}

export type BlockType =
  | "header" | "title" | "info" | "customer" | "items" | "totals" | "text" | "divider" | "qr" | "footer";

export interface Block {
  id: string;
  type: BlockType;
  /** For `title`, `text`, `qr` and `footer`. May hold fill-ins such as `{{number}}`. */
  text?: string;
  align?: Align;
  /** Papers this block is printed on. All papers when missing. */
  showOn?: Paper[];
}

export interface Template {
  version: 1;
  blocks: Block[];
  /** Language of the printed labels. Default `"en"`. */
  lang?: Lang;
}

export const papers: readonly Paper[] = ["58mm", "80mm", "A5", "A4"];

export const isRoll = (paper: Paper): boolean => paper === "58mm" || paper === "80mm";

/** Full paper width, and the width a printer can really print on, in millimetres. */
export const paperWidth: Record<Paper, { paper: number; printable: number }> = {
  "58mm": { paper: 58, printable: 48 },
  "80mm": { paper: 80, printable: 72 },
  A5: { paper: 148, printable: 128 },
  A4: { paper: 210, printable: 186 },
};
