export const $ = <T extends Element = HTMLElement>(
  sel: string,
  raiz: ParentNode = document,
) => raiz.querySelector<T>(sel)!;

export const $$ = <T extends Element = HTMLElement>(
  sel: string,
  raiz: ParentNode = document,
) => [...raiz.querySelectorAll<T>(sel)];

const ENTIDADES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ENTIDADES[c]);

export function ligar(
  raiz: ParentNode,
  sel: string,
  acao: (el: HTMLElement) => void,
) {
  for (const el of $$(sel, raiz)) el.addEventListener("click", () => acao(el));
}

export function toast(mensagem: string) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = mensagem;
  $("#toast-raiz").append(el);
  setTimeout(() => el.remove(), 4200);
}
