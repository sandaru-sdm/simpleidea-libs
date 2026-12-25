import type { Receipt } from "./types.js";

/** A made-up sale for previews. */
export const sampleReceipt: Receipt = {
  shop: { name: "Your Shop", address: "12 Main Street, Colombo", phone: "011 234 5678" },
  number: "INV-0001",
  date: "2026-01-15",
  customer: { name: "Sample Customer", phone: "077 123 4567" },
  items: [
    { name: "Banner print", qty: 2, unitPrice: 2000, total: 4000, note: "6 x 3 ft" },
    { name: "Sticker pack", qty: 3, unitPrice: 500, total: 1500 },
  ],
  totals: { subtotal: 5500, discount: 500, total: 5000, paid: 3000, balance: 2000 },
  footer: "Thank you!",
};
