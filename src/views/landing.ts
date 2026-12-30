import { t } from "../loja";
import { $, esc } from "../ui/dom";
import { icone } from "../ui/icones";
import { renderComparativo } from "./comparativo";
import { renderTopo } from "./topo";

const ICONES = ["coins", "shield", "download"] as const;

export function renderLanding(area: HTMLElement) {
  const x = t().landing;
  const n = t().nav;
  const recursos = x.features
    .map(
      ([titulo, texto], i) =>
        `<li>${icone(ICONES[i])}<h3>${esc(titulo)}</h3><p>${esc(texto)}</p></li>`,
    )
    .join("");
  area.innerHTML = `<header class="topo"></header>
    <main id="top">
      <div class="abertura"><h1>${esc(x.title)}</h1><p>${esc(x.lead)}</p></div>
      <div class="comparativo" id="comparison"></div>
      <section class="recursos" id="features">
        <h2>${esc(x.featuresTitle)}</h2><ul>${recursos}</ul>
      </section>
      <section class="chamada"><h2>${esc(x.ctaTitle)}</h2><a class="botao botao-primario" href="#app">${esc(n.open)} ${icone("arrow")}</a></section>
    </main>
    <footer class="rodape">Morvia — ${esc(x.footer)}</footer>`;
  renderTopo(
    $(".topo", area),
    `<a href="#comparison">${esc(n.comparison)}</a><a href="#features">${esc(n.features)}</a>`,
    `<a class="botao botao-primario botao-pequeno" href="#app">${esc(n.open)}</a>`,
  );
  renderComparativo($("#comparison", area));
}
