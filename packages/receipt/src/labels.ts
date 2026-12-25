import type { Lang } from "./types.js";

export interface Labels {
  invoice: string; date: string; customer: string; item: string; qty: string; price: string; amount: string;
  subtotal: string; discount: string; tax: string; total: string; paid: string; balance: string;
}

export const labels: Record<Lang, Labels> = {
  en: {
    invoice: "Invoice", date: "Date", customer: "Customer", item: "Item", qty: "Qty", price: "Price", amount: "Amount",
    subtotal: "Subtotal", discount: "Discount", tax: "Tax", total: "TOTAL", paid: "Paid", balance: "Balance",
  },
  si: {
    invoice: "ඉන්වොයිසය", date: "දිනය", customer: "පාරිභෝගිකයා", item: "අයිතමය", qty: "ප්‍රමාණය", price: "මිල", amount: "මුදල",
    subtotal: "උප එකතුව", discount: "වට්ටම", tax: "බදු", total: "මුළු එකතුව", paid: "ගෙවූ", balance: "ශේෂය",
  },
  ta: {
    invoice: "விலைப்பட்டியல்", date: "தேதி", customer: "வாடிக்கையாளர்", item: "பொருள்", qty: "அளவு", price: "விலை", amount: "தொகை",
    subtotal: "துணை மொத்தம்", discount: "தள்ளுபடி", tax: "வரி", total: "மொத்தம்", paid: "செலுத்திய", balance: "மீதி",
  },
};
