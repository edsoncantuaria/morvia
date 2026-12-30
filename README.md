# Morvia

**[English](README.md)** · [Português](README.pt-BR.md) · [Español](README.es.md)

**Rent day, fully accounted for.** Offline ledger for the individual
landlord: monthly installments, partial payments and verifiable numbered
receipts — in the browser, with no account, no server and no fees.
Interface and receipts in English, Portuguese and Spanish.

![Morvia landing page: loose spreadsheet and chat side by side with the Morvia monthly ledger](capturas/landing-1440.png)

## What it does

- **Property + contract → billing periods** generated month by month (paid,
  partial, open, overdue), filterable by status.
- **Full, half or partial payment** (Pix, bank transfer, cash, bank slip),
  each one issuing its own receipt.
- **Verifiable numbered receipt**: amount in words, issuer, period and an
  `MV-XXXX-XXXX` integrity code; print/PDF or copy. The code detects
  changes; it is not a digital signature.
- **Rent adjustment recorded, not calculated.**
- **Local backup**: JSON export, and import with a preview (counts and
  integrity hash) before anything is replaced.

![The ledger: summary, billing periods and receipt](capturas/caderneta-1440.png)

| Mobile — landing | Mobile — ledger |
|---|---|
| ![Landing on mobile](capturas/landing-390.png) | ![Ledger on mobile](capturas/caderneta-390.png) |

## Scope (what Morvia is not)

Morvia is for someone who owns one or a few properties. It is not agency
software, does not charge anyone, and calculates neither adjustment indices
nor rental tax. Full notices in [LEGAL.md](LEGAL.md).

## Identity

Deep olive `#4A5D23` on warm linen `#F8F7F2`, hairlines and 3–4px corners;
Besley for headings, Figtree for the interface, tabular monospace for
amounts and codes.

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
