// Combobox próprio (botão + listbox) com chevron de estado em morph.
import { createMorph } from "morphicons/dom";
import { esc } from "./dom";

export interface Opcao {
  valor: string;
  rotulo: string;
  detalhe?: string;
}

const FECHADO = "M6 9L12 15L18 9";
const ABERTO = "M6 15L12 9L18 15";

function marcacao(opcoes: Opcao[], atual: Opcao, rotulo: string): string {
  const itens = opcoes
    .map(
      (o) =>
        `<li class="combo-opcao" role="option" tabindex="-1" data-valor="${esc(o.valor)}" aria-selected="${o === atual}">${esc(o.rotulo)}${o.detalhe ? `<small>${esc(o.detalhe)}</small>` : ""}</li>`,
    )
    .join("");
  return `<button type="button" class="combo-botao" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(rotulo)}: ${esc(atual.rotulo)}">
      <span class="combo-texto">${esc(atual.rotulo)}</span>
      <svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${FECHADO}"/></svg>
    </button>
    <ul class="combo-lista" role="listbox" aria-label="${esc(rotulo)}" hidden>${itens}</ul>`;
}

export function criarCombo(
  raiz: HTMLElement,
  opcoes: Opcao[],
  valorAtual: string,
  rotulo: string,
  aoEscolher: (valor: string) => void,
) {
  let atual = opcoes.find((o) => o.valor === valorAtual) ?? opcoes[0];
  raiz.innerHTML = marcacao(opcoes, atual, rotulo);
  const botao = raiz.querySelector("button")!;
  const lista = raiz.querySelector("ul")!;
  const itens = [...lista.querySelectorAll<HTMLElement>("li")];
  const chevron = createMorph(raiz.querySelector("path")!, FECHADO, {
    reducedMotion: "user",
    strokeWidth: 1.6,
  });
  const alternar = (abrir: boolean) => {
    lista.hidden = !abrir;
    botao.setAttribute("aria-expanded", String(abrir));
    chevron.morphTo(abrir ? ABERTO : FECHADO);
    if (abrir) itens[opcoes.indexOf(atual)].focus();
  };
  const escolher = (item: HTMLElement) => {
    atual = opcoes.find((o) => o.valor === item.dataset.valor)!;
    alternar(false);
    itens.forEach((x) => x.setAttribute("aria-selected", String(x === item)));
    raiz.querySelector(".combo-texto")!.textContent = atual.rotulo;
    botao.setAttribute("aria-label", `${rotulo}: ${atual.rotulo}`);
    botao.focus();
    aoEscolher(atual.valor);
  };
  const teclar = (e: KeyboardEvent, i: number) => {
    const passo = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (passo) itens[(i + passo + itens.length) % itens.length].focus();
    else if (e.key === "Enter" || e.key === " ") escolher(itens[i]);
    else if (e.key === "Escape") {
      alternar(false);
      botao.focus();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };
  botao.addEventListener("click", () => alternar(lista.hidden));
  itens.forEach((item, i) => {
    item.addEventListener("click", () => escolher(item));
    item.addEventListener("keydown", (e) => teclar(e, i));
  });
  raiz.addEventListener("focusout", (e) => {
    if (!lista.hidden && !raiz.contains(e.relatedTarget as Node | null))
      alternar(false);
  });
}
