# Morvia

[English](README.md) · [Português](README.pt-BR.md) · **[Español](README.es.md)**

**El alquiler del mes, sin cabos sueltos.** Libreta sin conexión para el
arrendador persona física: mensualidades, cobros parciales y recibos
numerados verificables — en el navegador, sin cuenta, sin servidor y sin
cuotas. Interfaz y recibos en inglés, portugués y español.

![Landing de Morvia: hoja suelta y chat junto a la libreta mensual](capturas/landing-1440.png)

## Qué hace

- **Inmueble + contrato → mensualidades generadas** mes a mes (pagado,
  parcial, pendiente, atrasado), con filtro por estado.
- **Cobro total, mitad o parcial** (Pix, transferencia, efectivo, boleto),
  cada uno con su propio recibo.
- **Recibo numerado verificable**: importe en letras, emisor, mensualidad y
  código de integridad `MV-XXXX-XXXX`; imprimir/PDF o copiar. El código
  detecta cambios; no es una firma digital.
- **Reajuste registrado, no calculado.**
- **Copia local**: exportar JSON, e importar con vista previa (totales y hash
  de integridad) antes de reemplazar nada.

![La libreta: resumen, mensualidades y recibo](capturas/caderneta-1440.png)

| Móvil — landing | Móvil — libreta |
|---|---|
| ![Landing en móvil](capturas/landing-390.png) | ![Libreta en móvil](capturas/caderneta-390.png) |

## Alcance (lo que Morvia no es)

Morvia es para quien tiene uno o pocos inmuebles. No es software de
inmobiliaria, no cobra a nadie y no calcula índices de reajuste ni impuesto
de alquiler. Avisos completos en [LEGAL.md](LEGAL.md).

## Identidad

Verde oliva profundo `#4A5D23` sobre lino cálido `#F8F7F2`, filetes finos y
esquinas de 3–4px; Besley en títulos, Figtree en la interfaz, monoespaciada
tabular en importes y códigos.

## Cómo ejecutar

Node.js 20+.

```sh
npm install
npm run dev        # desarrollo
npm run build      # build de producción en dist/
npm run preview    # sirve el build
```

## Verificación

```sh
npm run check      # tipos + lint + formato
npm test           # núcleo: mensualidades, saldo, letras, recibo, resumen
npm run test:e2e   # flujo completo en el navegador (Playwright)
npm run screenshots
```

Stack: Vite + TypeScript sin framework de UI; núcleo de reglas puro en
`src/core.ts`, testeable sin navegador.

## Licencia

MIT — ver [LICENSE](LICENSE).
