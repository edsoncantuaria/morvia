# Morvia

[English](README.md) · **[Português](README.pt-BR.md)** · [Español](README.es.md)

**Aluguel do mês, sem ponta solta.** Caderneta offline do locador pessoa
física: competências mensais, recebimento parcial e recibos numerados
verificáveis — no navegador, sem conta, sem servidor e sem mensalidade.
Interface e recibos em inglês, português e espanhol.

![Landing da Morvia: planilha solta e conversa lado a lado com a caderneta mensal](capturas/landing-1440.png)

## O que faz

- **Imóvel + contrato → competências geradas** mês a mês (pago, parcial, em
  aberto, atrasado), com filtro por status.
- **Recebimento integral, metade ou parcial** (Pix, transferência, dinheiro,
  boleto), cada um com o próprio recibo.
- **Recibo numerado verificável**: valor por extenso, emissor, competência e
  código de integridade `MV-XXXX-XXXX`; imprimir/PDF ou copiar. O código
  detecta alteração; não é assinatura digital.
- **Reajuste registrado, não calculado.**
- **Backup local**: exportar JSON, e importar com prévia (totais e hash de
  integridade) antes de substituir qualquer coisa.

![A caderneta: resumo, competências e recibo](capturas/caderneta-1440.png)

| Celular — landing | Celular — caderneta |
|---|---|
| ![Landing no celular](capturas/landing-390.png) | ![Caderneta no celular](capturas/caderneta-390.png) |

## Recorte (o que a Morvia não é)

A Morvia é de quem tem um ou poucos imóveis. Não é software de imobiliária,
não cobra ninguém e não calcula índice de reajuste nem imposto de aluguel.
Avisos completos em [LEGAL.md](LEGAL.md).

## Identidade

Verde-oliva profundo `#4A5D23` sobre linho quente `#F8F7F2`, filetes finos e
raio 3–4px; Besley nos títulos, Figtree na interface, monoespaçada tabular
em valores e códigos.

## Como rodar

Node.js 20+.

```sh
npm install
npm run dev        # desenvolvimento
npm run build      # build de produção em dist/
npm run preview    # serve o build
```

## Verificação

```sh
npm run check      # tipos + lint + formato
npm test           # núcleo: competências, saldo, extenso, recibo, resumo
npm run test:e2e   # fluxo completo no navegador (Playwright)
npm run screenshots
```

Stack: Vite + TypeScript sem framework de UI; núcleo de regras puro em
`src/core.ts`, testável sem navegador.

## Licença

MIT — ver [LICENSE](LICENSE).
