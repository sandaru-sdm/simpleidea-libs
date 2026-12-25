# @simpleidealabs/receipt

One receipt design for 58mm and 80mm rolls, A5 and A4. Comes with a visual designer for React, and prints Sinhala and Tamil correctly because the browser draws the letters.

It prints through the browser's normal print window. No printer driver, no server.

```sh
npm i @simpleidealabs/receipt
```

## Print a receipt

```ts
import { printReceipt, defaultTemplate, type Receipt } from "@simpleidealabs/receipt";

const receipt: Receipt = {
  shop: { name: "Your Shop", address: "12 Main Street", phone: "011 234 5678" },
  number: "INV-0001",
  date: "2026-01-15",
  customer: { name: "Sample Customer" },
  items: [{ name: "Banner print", qty: 2, unitPrice: 2000, total: 4000 }],
  totals: { subtotal: 4000, total: 4000, paid: 3000, balance: 1000 },
  footer: "Thank you!",
};

await printReceipt(receipt, defaultTemplate, "80mm");
```

Papers: `"58mm"`, `"80mm"`, `"A5"`, `"A4"`. On rolls the page is as long as the receipt, so the printer does not feed blank paper. On A5 and A4 the table headings repeat on each page.

The kit prints the totals you give it. It does no arithmetic.

## Let people design it

```tsx
import { useState } from "react";
import { defaultTemplate } from "@simpleidealabs/receipt";
import { ReceiptDesigner } from "@simpleidealabs/receipt/react";
import "@simpleidealabs/receipt/designer.css";

function Settings() {
  const [template, setTemplate] = useState(defaultTemplate);
  return <ReceiptDesigner value={template} onChange={setTemplate} />;
}
```

`ReceiptView` shows a receipt without the editor. To change the colours, set the `--si-*` variables from `designer.css` on `.si-designer` in your own CSS.

## Templates

A template is plain JSON: a list of blocks and a language for the labels (`en`, `si`, `ta`).

```ts
const template = {
  version: 1,
  lang: "si",
  blocks: [
    { id: "a", type: "header" },
    { id: "b", type: "items" },
    { id: "c", type: "totals" },
    { id: "d", type: "text", text: "Bank: 000 111 222", showOn: ["A5", "A4"] },
    { id: "e", type: "qr", text: "https://example.lk/i/{{number}}" },
  ],
};
```

Blocks: `header`, `title`, `info`, `customer`, `items`, `totals`, `text`, `divider`, `qr`, `footer`.
Fill-ins for `title`, `text`, `qr` and `footer`: `{{shopName}}` `{{number}}` `{{date}}` `{{customerName}}` `{{total}}` `{{paid}}` `{{balance}}`.

Check a template that comes from a file or a database:

```ts
const result = checkTemplate(JSON.parse(text));
if (result.ok) use(result.template); // result.dropped lists what was left out
else show(result.problems);
```

## Options

`printReceipt`, `renderReceipt` and the React parts take:

| Option | What it does |
|---|---|
| `fontFamily` | Font for the receipt. For Sinhala, load one such as Noto Sans Sinhala and name it here. Fonts loaded by your page also work in print. |
| `labels` | Replace printed words, such as `{ total: "Amount due" }` |
| `timeZone` | Such as `"Asia/Colombo"`. Set it when you render on a server. |
| `nonce` | `printReceipt` only. For pages with a Content-Security-Policy. |

`renderReceipt(receipt, template, paper)` gives `{ html, css }` as strings and also runs in Node.

## Safety

Every value is escaped, and there is no raw HTML block, so a saved template cannot run a script. Logos must be `https:` or a PNG, JPEG, GIF or WebP `data:` address.

## Good to know

- In the print window choose the right paper, and turn off "Headers and footers".
- Printable width is 48mm on a 58mm roll and 72mm on an 80mm roll.
- Opening a cash drawer and cutting paper need direct printer commands, which this package does not send.

MIT licence.
