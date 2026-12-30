import { formatarDinheiro } from "../formato";
import {
  confirmarApagar,
  exportarBackup,
  previaImportacao,
} from "../forms/backup";
import { loja, redesenhar, t } from "../loja";
import {
  anoMesDoRecibo,
  codigoRecibo,
  numeroRecibo,
  type Recibo,
} from "../recibo";
import { $, esc, ligar } from "../ui/dom";
import { icone } from "../ui/icones";
import { renderRecibo } from "./recibo";

let busca = "";

function item(r: Recibo): string {
  return `<li class="historico">
    <div>
      <h3><span class="num">${numeroRecibo(r.numero)}</span> · ${esc(r.inquilino)}</h3>
      <p>${esc(r.imovel)} · ${esc(t().month(anoMesDoRecibo(r)))} · <span class="num">${codigoRecibo(r)}</span></p>
    </div>
    <strong class="num">${esc(formatarDinheiro(r.recebidoCentavos, loja.idioma))}</strong>
    <button class="botao botao-pequeno" type="button" data-ver="${r.numero}">${esc(t().archive.view)}</button>
  </li>`;
}

function filtrar(): Recibo[] {
  const termo = busca.trim().toLowerCase();
  return [...loja.estado.recibos]
    .reverse()
    .filter((r) =>
      [
        numeroRecibo(r.numero),
        r.inquilino,
        r.imovel,
        codigoRecibo(r),
        t().month(anoMesDoRecibo(r)),
      ]
        .join(" ")
        .toLowerCase()
        .includes(termo),
    );
}

function renderHistorico(area: HTMLElement) {
  const x = t().archive;
  const lista = $("#historico", area);
  const vazio = loja.estado.recibos.length ? x.noMatch : x.none;
  lista.innerHTML =
    filtrar().map(item).join("") || `<li class="vazio">${esc(vazio)}</li>`;
  ligar(lista, "[data-ver]", (b) => {
    loja.reciboAberto = Number(b.dataset.ver);
    redesenhar();
    $("#recibo-area").scrollIntoView({ block: "nearest" });
  });
}

function marcacao(): string {
  const x = t().archive;
  return `<div class="duas-colunas">
    <section>
      <h2>${esc(x.title)}</h2>
      <div class="campo">
        <label for="f-busca">${esc(x.search)}</label>
        <input id="f-busca" value="${esc(busca)}" placeholder="${esc(x.searchHint)}" autocomplete="off" />
      </div>
      <ul id="historico" class="cartoes"></ul>
      <div class="cartao backup">
        <h2>${esc(x.backup)}</h2>
        <p class="apoio">${esc(x.backupText)}</p>
        <div class="acoes">
          <button class="botao" type="button" data-exportar>${icone("download")} ${esc(x.export)}</button>
          <button class="botao" type="button" data-importar>${icone("upload")} ${esc(x.import)}</button>
          <button class="link link-perigo" type="button" data-apagar>${esc(x.erase)}</button>
          <input type="file" accept="application/json" data-arquivo hidden />
        </div>
      </div>
    </section>
    <aside id="recibo-area" aria-label="${esc(t().ledger.receipt)}"></aside>
  </div>`;
}

export function renderArquivo(area: HTMLElement) {
  area.innerHTML = marcacao();
  const campo = $<HTMLInputElement>("#f-busca", area);
  campo.addEventListener("input", () => {
    busca = campo.value;
    renderHistorico(area);
  });
  const arquivo = $<HTMLInputElement>("[data-arquivo]", area);
  arquivo.addEventListener("change", () => {
    const escolhido = arquivo.files?.[0];
    arquivo.value = "";
    if (escolhido) void previaImportacao(escolhido);
  });
  ligar(area, "[data-exportar]", exportarBackup);
  ligar(area, "[data-importar]", () => arquivo.click());
  ligar(area, "[data-apagar]", confirmarApagar);
  renderHistorico(area);
  renderRecibo($("#recibo-area", area));
}
