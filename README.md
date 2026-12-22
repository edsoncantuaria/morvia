# Morvia

**[English](README.md)** · [Português](README.pt-BR.md) · [Español](README.es.md)

**The monthly rent, without a spreadsheet.** Offline ledger for the
individual landlord: generated billing periods, one-tap payment recording
and a receipt ready to print — right in the browser, no account and no
server.

![Morvia landing page: indigo-night wall, coral door ajar with amber light and the month's receipt](capturas/landing-1440.png)

## What it does

- **Property + contract → billing periods** generated month by month, with
  due date and status (open, late, partial, paid).
- **Full, half or partial payment**, with method (Pix, bank transfer, cash,
  tenant's bank slip) and the balance always visible.
- **Numbered receipt with the amount spelled out**, ready to print or save
  as PDF; a partial receipt states the open balance.
- **Adjustment recorded, not calculated**: the landlord enters the new
  amount and from which billing period it applies. No index is computed.
- **Monthly and yearly summary** (to receive, received, open).
- **Export/import as JSON** and a restorable demo. Data stays only in the
  user's browser.

![The ledger: billing periods with numbered locks on the left, receipt on the right](capturas/caderneta-1440.png)

| Mobile — landing | Mobile — ledger |
|---|---|
| ![Landing on mobile](capturas/landing-390.png) | ![Ledger on mobile](capturas/caderneta-390.png) |

## Scope (what Morvia is not)

Morvia is the ledger for someone who owns one or a few properties and wants
to leave the spreadsheet today. It is not real-estate agency software (no
disbursement, inspection or rental funnel), does not charge via Pix, does
not calculate adjustment indices and does not calculate rental tax
(carnê-leão). Full notices in [LEGAL.md](LEGAL.md). All demo data is
fictional, and plan prices are demo values.

## Identity

"The door": indigo-night wall `#232946`, coral door `#E07A5F` ajar with
amber light `#FFD56A` leaking through the gap, billing periods as numbered
locks and the receipt as a sheet that settles. Besley for headings and
amounts, Figtree for the interface. Principle references (not visual):
offline landlord apps without sign-up (Meus Aluguéis, Aluguel Fácil) —
open and use, no account; and household paper receipts — number, words and
signature.

## Running

Node.js 20+.

```sh
npm install
npm run dev        # development
npm run build      # production build in dist/
npm run preview    # serves the build
```

## Verification

```sh
npm run check      # types + lint + format
npm test           # core: billing periods, balance, words, receipt, summary
npm run test:e2e   # full browser flow (Playwright)
npm run screenshots
```

Stack: Vite + TypeScript with no UI framework; rule core pure in
`src/core.ts`, testable without a browser.

## License

MIT — see [LICENSE](LICENSE).
