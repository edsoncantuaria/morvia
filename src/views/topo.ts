import type { Idioma } from "../formato";
import { IDIOMAS } from "../i18n";
import { loja, mudarIdioma, t } from "../loja";
import { esc, ligar } from "../ui/dom";
import { MARCA } from "../ui/icones";

/** Topbar comum: marca, links do contexto, idioma e ação à direita. */
export function renderTopo(area: HTMLElement, links: string, acao: string) {
  const n = t().nav;
  const idiomas = IDIOMAS.map(
    (i) =>
      `<button type="button" data-idioma="${i}" aria-pressed="${loja.idioma === i}">${i.toUpperCase()}</button>`,
  ).join("");
  area.innerHTML = `<a class="marca" href="#top" aria-label="${esc(n.home)}">${MARCA}<span>Morvia</span></a>
    <nav aria-label="${esc(n.sections)}">${links}</nav>
    <div class="idiomas" role="group" aria-label="${esc(n.language)}">${idiomas}</div>
    ${acao}`;
  ligar(area, "[data-idioma]", (b) => mudarIdioma(b.dataset.idioma as Idioma));
}
