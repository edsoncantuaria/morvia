# Morvia

[English](README.md) · [Português](README.pt-BR.md) · **[Español](README.es.md)**

**El alquiler del mes, sin hoja de cálculo.** Libreta offline para el
arrendador persona física: mensualidades generadas, cobro en un toque y
recibo listo para imprimir — directo en el navegador, sin cuenta y sin
servidor.

![Landing de Morvia: pared índigo noche, puerta coral entreabierta con luz ámbar y el recibo del mes](capturas/landing-1440.png)

## Qué hace

- **Inmueble + contrato → mensualidades generadas** mes a mes, con
  vencimiento y estado (pendiente, atrasado, parcial, cobrado).
- **Cobro total, mitad o parcial**, con forma de pago (Pix, transferencia,
  efectivo, boleto del banco del inquilino) y saldo siempre visible.
- **Recibo numerado con el importe en letras**, listo para imprimir o
  guardar en PDF; el recibo parcial declara el saldo pendiente.
- **Reajuste registrado, no calculado**: el arrendador indica el nuevo
  importe y desde qué mensualidad rige. No se calcula ningún índice.
- **Resumen del mes y del año** (por cobrar, cobrado, pendiente).
- **Exportar/importar en JSON** y demostración restaurable. Los datos se
  quedan solo en el navegador de quien lo usa.

![La libreta: mensualidades con cerradura numerada a la izquierda, recibo a la derecha](capturas/caderneta-1440.png)

| Móvil — landing | Móvil — libreta |
|---|---|
| ![Landing en móvil](capturas/landing-390.png) | ![Libreta en móvil](capturas/caderneta-390.png) |

## Alcance (lo que Morvia no es)

Morvia es la libreta de quien tiene uno o pocos inmuebles y quiere salir de
la hoja de cálculo hoy. No es software de inmobiliaria (sin reparto,
inspección ni embudo de alquiler), no cobra por Pix, no calcula índices de
reajuste y no calcula impuesto de alquiler (carnê-leão). Avisos completos
en [LEGAL.md](LEGAL.md). Todos los datos de la demostración son ficticios,
y los precios de los planes son valores de demostración.

## Identidad

"La puerta": pared índigo noche `#232946`, puerta coral `#E07A5F`
entreabierta con luz ámbar `#FFD56A` que se filtra por la rendija,
mensualidades como cerraduras numeradas y el recibo como hoja que se asienta.
Besley en títulos e importes, Figtree en la interfaz. Referencias de
principio (no visuales): apps de arrendador offline sin registro (Meus
Aluguéis, Aluguel Fácil) — abrir y usar, sin cuenta; y recibos domésticos en
papel — número, letras y firma.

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
