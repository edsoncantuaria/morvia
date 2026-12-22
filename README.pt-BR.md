# Morvia

[English](README.md) · **[Português](README.pt-BR.md)** · [Español](README.es.md)

**O aluguel do mês, sem planilha.** Caderneta offline do locador pessoa
física: competências geradas, recebimento em um toque e recibo pronto para
imprimir — direto no navegador, sem conta e sem servidor.

![Landing da Morvia: parede índigo-noite, porta coral entreaberta com luz âmbar e o recibo do mês](capturas/landing-1440.png)

## O que faz

- **Imóvel + contrato → competências geradas** mês a mês, com vencimento e
  status (em aberto, atrasado, parcial, recebido).
- **Recebimento integral, metade ou parcial**, com forma (Pix, transferência,
  dinheiro, boleto do banco do inquilino) e saldo sempre visível.
- **Recibo numerado com valor por extenso**, pronto para imprimir ou salvar
  em PDF; recibo parcial declara o saldo em aberto.
- **Reajuste registrado, não calculado**: o locador informa o novo valor e a
  partir de qual competência ele vale. Nenhum índice é calculado.
- **Resumo do mês e do ano** (a receber, recebido, em aberto).
- **Exportar/importar em JSON** e demonstração restaurável. Os dados ficam
  só no navegador de quem usa.

![A caderneta: competências com fechadura numerada à esquerda, recibo à direita](capturas/caderneta-1440.png)

| Celular — landing | Celular — caderneta |
|---|---|
| ![Landing no celular](capturas/landing-390.png) | ![Caderneta no celular](capturas/caderneta-390.png) |

## Recorte (o que a Morvia não é)

A Morvia é a caderneta de quem tem um ou poucos imóveis e quer sair da
planilha hoje. Não é software de imobiliária (sem repasse, vistoria ou funil
de locação), não cobra via Pix, não calcula índice de reajuste e não calcula
imposto de aluguel (carnê-leão). Avisos completos em [LEGAL.md](LEGAL.md).
Todos os dados da demonstração são fictícios, e os preços dos planos são
valores de demonstração.

## Identidade

"A porta": parede índigo-noite `#232946`, porta coral `#E07A5F` entreaberta
com luz âmbar `#FFD56A` vazando pela fresta, competências como fechaduras
numeradas e o recibo como folha que assenta. Besley nos títulos e valores,
Figtree na interface. Referências de princípio (não de visual): apps de
locador offline sem cadastro (Meus Aluguéis, Aluguel Fácil) — abrir e usar,
sem conta; e recibos domésticos em papel — número, extenso e assinatura.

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
