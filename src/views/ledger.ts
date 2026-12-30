import {
  gerarCompetencias,
  recebidoPorCompetencia,
  resumoPeriodo,
  saldoCentavos,
  statusCompetencia,
  type Competencia,
  type Contrato,
  type StatusCompetencia,
} from "../core";
import { cadernetaExemplo } from "../exemplo";
import { dataCurta, formatarDinheiro } from "../formato";
import { abrirNovoContrato } from "../forms/contrato";
import { abrirNovoImovel } from "../forms/imovel";
import { abrirReceber } from "../forms/receber";
import {
  contratoDoImovel,
  hojeISO,
  loja,
  redesenhar,
  substituirEstado,
  t,
  todasCompetencias,
  type Filtro,
} from "../loja";
import { criarCombo } from "../ui/combo";
import { $, esc, ligar, toast } from "../ui/dom";
import { icone } from "../ui/icones";
import { renderRecibo } from "./recibo";

const FILTROS: Filtro[] = ["all", "paid", "partial", "open"];
const dinheiro = (v: number) => formatarDinheiro(v, loja.idioma);
const noFiltro = (status: StatusCompetencia) =>
  loja.filtro === "all" ||
  loja.filtro === (status === "overdue" ? "open" : status);

function kpis(recebidos: Map<string, number>): string {
  const k = t().kpi;
  const todas = todasCompetencias();
  const hoje = hojeISO();
  const mes = resumoPeriodo(todas, recebidos, hoje.slice(0, 7));
  const ano = resumoPeriodo(todas, recebidos, hoje.slice(0, 4));
  const cartoes: [string, number, string][] = [
    [k.due, mes.previstoCentavos, ""],
    [k.received, mes.recebidoCentavos, "tom-pago"],
    [k.open, ano.emAbertoCentavos, "tom-aberto"],
    [k.year, ano.recebidoCentavos, ""],
  ];
  return cartoes
    .map(
      ([rotulo, valor, tom]) =>
        `<div class="kpi"><small>${esc(rotulo)}</small><strong class="num ${tom}">${dinheiro(valor)}</strong></div>`,
    )
    .join("");
}

function linha(comp: Competencia, recebido: number): string {
  const x = t().ledger;
  const status = statusCompetencia(comp, recebido, hojeISO());
  const saldo = saldoCentavos(comp, recebido);
  const ultimo = loja.estado.recibos
    .filter((r) => r.chave === comp.chave)
    .at(-1);
  const detalhe =
    status === "partial"
      ? `${x.received} ${dinheiro(recebido)} · ${x.balance} ${dinheiro(saldo)}`
      : `${x.dueOn} ${dataCurta(comp.vencimento)}`;
  const receber = `<button class="botao botao-pequeno botao-primario" type="button" data-receber="${esc(comp.chave)}">${esc(x.receive)}</button>`;
  const recibo = `<button class="botao botao-pequeno" type="button" data-recibo="${ultimo?.numero}">${esc(x.receipt)}</button>`;
  return `<li class="competencia">
    <div><h3>${esc(t().month(comp.anoMes))}</h3><p>${esc(detalhe)}</p></div>
    <strong class="num">${dinheiro(comp.valorCentavos)}</strong>
    <span class="selo selo-${status}">${esc(t().status[status])}</span>
    <span class="competencia-acoes">${saldo > 0 ? receber : ""}${ultimo ? recibo : ""}</span>
  </li>`;
}

function listaCompetencias(
  contrato: Contrato,
  recebidos: Map<string, number>,
): string {
  const hoje = hojeISO();
  const linhas = gerarCompetencias(contrato)
    .map((c) => ({ c, recebido: recebidos.get(c.chave) ?? 0 }))
    .filter(({ c, recebido }) => noFiltro(statusCompetencia(c, recebido, hoje)))
    .map(({ c, recebido }) => linha(c, recebido))
    .join("");
  return linhas || `<li class="vazio">${esc(t().ledger.noMatch)}</li>`;
}

function renderVazio(area: HTMLElement) {
  const x = t().ledger;
  area.innerHTML = `<div class="vazio vazio-inicial">
    <h2>${esc(x.emptyTitle)}</h2>
    <p>${esc(x.emptyText)}</p>
    <button class="botao botao-primario" type="button" data-primeiro>${icone("plus")} ${esc(x.addFirst)}</button>
    <button class="link" type="button" data-exemplo>${esc(x.sample)}</button>
  </div>`;
  ligar(area, "[data-primeiro]", () => abrirNovoImovel());
  ligar(area, "[data-exemplo]", () => {
    substituirEstado(cadernetaExemplo(hojeISO().slice(0, 7)));
    toast(t().toast.sample);
  });
}

function painelContrato(recebidos: Map<string, number>): string {
  const x = t().ledger;
  const contrato = contratoDoImovel(loja.imovelAtivo);
  if (!contrato)
    return `<div class="vazio"><p>${esc(x.noContract)}</p><button class="botao botao-primario" type="button" data-contrato>${icone("plus")} ${esc(t().properties.newContract)}</button></div>`;
  const filtros = FILTROS.map(
    (f) =>
      `<button type="button" data-filtro="${f}" aria-pressed="${loja.filtro === f}">${esc(t().filter[f])}</button>`,
  ).join("");
  return `<p><strong>${esc(contrato.inquilino)}</strong> · <span class="num">${dinheiro(contrato.valorCentavos)}${esc(x.perMonth)}</span></p>
    <div class="filtros" role="group" aria-label="${esc(t().filter.label)}">${filtros}</div>
    <ul class="competencias">${listaCompetencias(contrato, recebidos)}</ul>`;
}

function ligarAcoes(area: HTMLElement) {
  ligar(area, "[data-contrato]", () => abrirNovoContrato());
  ligar(area, "[data-receber]", (b) => abrirReceber(b.dataset.receber!));
  ligar(area, "[data-filtro]", (b) => {
    loja.filtro = b.dataset.filtro as Filtro;
    redesenhar();
  });
  ligar(area, "[data-recibo]", (b) => {
    loja.reciboAberto = Number(b.dataset.recibo);
    redesenhar();
    $("#recibo-area").scrollIntoView({ block: "nearest" });
  });
}

export function renderLedger(area: HTMLElement) {
  const { imoveis, recibos } = loja.estado;
  if (!imoveis.length) return renderVazio(area);
  const recebidos = recebidoPorCompetencia(recibos);
  area.innerHTML = `<div class="kpis">${kpis(recebidos)}</div>
    <div class="duas-colunas">
      <section><div id="seletor-imovel"></div>${painelContrato(recebidos)}</section>
      <aside id="recibo-area" aria-label="${esc(t().ledger.receipt)}"></aside>
    </div>`;
  criarCombo(
    $("#seletor-imovel", area),
    imoveis.map((i) => ({
      valor: i.id,
      rotulo: i.nome,
      detalhe: `${i.endereco} · ${i.cidade}`,
    })),
    loja.imovelAtivo,
    t().ledger.property,
    (valor) => {
      loja.imovelAtivo = valor;
      loja.reciboAberto = null;
      redesenhar();
    },
  );
  ligarAcoes(area);
  renderRecibo($("#recibo-area", area));
}
