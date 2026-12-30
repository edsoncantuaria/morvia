import { loja, redesenhar, t, type Aba } from "../loja";
import { $, $$, esc, ligar } from "../ui/dom";
import { renderArquivo } from "./arquivo";
import { renderImoveis } from "./imoveis";
import { renderLedger } from "./ledger";
import { renderTopo } from "./topo";

const ABAS: Record<Aba, (area: HTMLElement) => void> = {
  ledger: renderLedger,
  properties: renderImoveis,
  archive: renderArquivo,
};
const ORDEM = Object.keys(ABAS) as Aba[];

function abrirAba(aba: Aba) {
  loja.aba = aba;
  redesenhar();
  $(`#aba-${aba}`).focus();
}

export function renderApp(area: HTMLElement) {
  const x = t().app;
  const abas = ORDEM.map(
    (a) =>
      `<button type="button" role="tab" id="aba-${a}" data-aba="${a}" aria-controls="painel" aria-selected="${loja.aba === a}" tabindex="${loja.aba === a ? 0 : -1}">${esc(x.tabs[a])}</button>`,
  ).join("");
  area.innerHTML = `<header class="topo"></header>
    <div class="abas" role="tablist" aria-label="${esc(x.title)}">${abas}</div>
    <main class="caderneta" id="top">
      <h1 class="sr">${esc(x.title)}</h1>
      <p class="local">${esc(x.local)}</p>
      <div id="painel" role="tabpanel" aria-labelledby="aba-${loja.aba}"></div>
    </main>`;
  renderTopo(
    $(".topo", area),
    "",
    `<a class="botao botao-pequeno" href="#top">${esc(t().nav.back)}</a>`,
  );
  ligar(area, "[data-aba]", (b) => abrirAba(b.dataset.aba as Aba));
  $$(".abas button", area).forEach((botao, i) =>
    botao.addEventListener("keydown", (e) => {
      const passo = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (passo) abrirAba(ORDEM[(i + passo + ORDEM.length) % ORDEM.length]);
    }),
  );
  ABAS[loja.aba]($("#painel", area));
}
