// Peça principal da landing: a mesma cobrança na planilha solta e na caderneta.
import { formatarDinheiro } from "../formato";
import { loja, t } from "../loja";
import { codigoRecibo, numeroRecibo, type Recibo } from "../recibo";
import { $, $$, esc, ligar } from "../ui/dom";
import { icone } from "../ui/icones";

const ALUGUEL = 185000;
const MESES = [
  { anoMes: "2026-10", numero: 10, recebido: ALUGUEL },
  { anoMes: "2026-11", numero: 11, recebido: 92500 },
  { anoMes: "2026-12", numero: 0, recebido: 0 },
];
let escolhido = 1;

const ilustracao = (mes: (typeof MESES)[number]): Recibo => ({
  numero: mes.numero,
  chave: `landing:${mes.anoMes}`,
  recebidoCentavos: mes.recebido,
  saldoCentavos: ALUGUEL - mes.recebido,
  forma: "pix",
  data: `${mes.anoMes}-10`,
  locador: "A. Moreira",
  locadorDoc: "",
  inquilino: "J. Lima",
  inquilinoDoc: "",
  imovel: "Apartment 12",
  endereco: "Rua das Palmeiras, 120",
  cidade: "Campinas/SP",
});

function painel(): string {
  const x = t().landing;
  const mes = MESES[escolhido];
  const dinheiro = (v: number) => formatarDinheiro(v, loja.idioma);
  const status =
    mes.recebido === ALUGUEL ? "paid" : mes.recebido ? "partial" : "open";
  const recibo = mes.recebido
    ? `<span>${esc(t().receipt.title)} ${esc(t().receipt.number)} <span class="num">${numeroRecibo(mes.numero)}</span></span><strong class="num">${codigoRecibo(ilustracao(mes))}</strong>`
    : esc(x.noReceipt);
  const valores = [
    [x.due, ALUGUEL],
    [x.received, mes.recebido],
    [x.balance, ALUGUEL - mes.recebido],
  ]
    .map(
      ([k, v]) =>
        `<div><dt>${esc(String(k))}</dt><dd class="num">${dinheiro(Number(v))}</dd></div>`,
    )
    .join("");
  return `<div class="mini-topo"><h3>${esc(t().month(mes.anoMes))}</h3><span class="selo selo-${status}">${esc(t().status[status])}</span></div>
    <dl class="mini-valores">${valores}</dl>
    <p class="mini-recibo">${recibo}</p>`;
}

function trocarMes(area: HTMLElement, botao: HTMLElement) {
  escolhido = Number(botao.dataset.mes);
  for (const b of $$("[data-mes]", area))
    b.setAttribute("aria-pressed", String(b === botao));
  const mini = $(".mini", area);
  mini.innerHTML = painel();
  mini.classList.remove("troca");
  void mini.offsetWidth; // reinicia a transição
  mini.classList.add("troca");
}

export function renderComparativo(area: HTMLElement) {
  const x = t().landing;
  const dores = x.pains
    .map(
      ([titulo, texto]) =>
        `<li>${icone("warning")}<div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p></div></li>`,
    )
    .join("");
  const meses = MESES.map(
    (m, i) =>
      `<button type="button" data-mes="${i}" aria-pressed="${i === escolhido}">${esc(t().month(m.anoMes).slice(0, 3))}</button>`,
  ).join("");
  area.innerHTML = `<section class="antes" aria-labelledby="antes-titulo">
      <h2 id="antes-titulo">${esc(x.looseTitle)}</h2><ul>${dores}</ul>
    </section>
    <section class="depois" aria-labelledby="depois-titulo">
      <h2 id="depois-titulo">${esc(x.morviaTitle)}</h2>
      <div class="filtros" role="group" aria-label="${esc(x.pickMonth)}">${meses}</div>
      <div class="mini" aria-live="polite">${painel()}</div>
    </section>`;
  ligar(area, "[data-mes]", (botao) => trocarMes(area, botao));
}
