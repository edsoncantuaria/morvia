// Modal sobre <dialog>: foco preso, Esc e retorno de foco vêm do navegador.
import { mascaraDocumento, mascaraTelefone } from "../formato";
import { t } from "../loja";
import { $, $$, esc } from "./dom";

export interface Modal {
  titulo: string;
  apoio: string;
  corpo: string;
  confirmar: string;
  perigo?: boolean;
  /** Retorna false para manter o modal aberto. */
  aoConfirmar: (modal: HTMLDialogElement) => boolean | void;
}

function marcacao(m: Modal): string {
  return `<form class="modal-caixa" novalidate>
    <h2 id="modal-titulo">${esc(m.titulo)}</h2>
    <p class="apoio">${esc(m.apoio)}</p>
    ${m.corpo}
    <div class="modal-acoes">
      <button class="botao" type="button" data-cancelar>${esc(t().form.cancel)}</button>
      <button class="botao ${m.perigo ? "botao-perigo" : "botao-primario"}" type="submit">${esc(m.confirmar)}</button>
    </div>
  </form>`;
}

export function abrirModal(m: Modal): HTMLDialogElement {
  document.querySelector("dialog")?.remove();
  const dialogo = document.createElement("dialog");
  dialogo.className = "modal";
  if (m.perigo) dialogo.setAttribute("role", "alertdialog");
  dialogo.setAttribute("aria-labelledby", "modal-titulo");
  dialogo.innerHTML = marcacao(m);
  $("#modal-raiz").append(dialogo);
  document.body.style.overflow = "hidden";
  const fechar = () => {
    dialogo.close();
    dialogo.remove();
    if (!document.querySelector("dialog")) document.body.style.overflow = "";
  };
  dialogo.addEventListener("cancel", (e) => {
    e.preventDefault();
    fechar();
  });
  $("[data-cancelar]", dialogo).addEventListener("click", fechar);
  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) fechar();
  });
  $("form", dialogo).addEventListener("submit", (e) => {
    e.preventDefault();
    limparErros(dialogo);
    if (m.aoConfirmar(dialogo) !== false) fechar();
  });
  dialogo.showModal();
  ligarMascaras(dialogo);
  return dialogo;
}

export interface Campo {
  id: string;
  rotulo: string;
  valor?: string;
  dica?: string;
  mascara?: "telefone" | "documento";
  modo?: "numeric" | "decimal" | "tel";
}

export function campo(c: Campo): string {
  return `<div class="campo">
    <label for="${c.id}">${esc(c.rotulo)}</label>
    <input id="${c.id}" value="${esc(c.valor ?? "")}" autocomplete="off" aria-describedby="${c.id}-erro"
      ${c.dica ? `placeholder="${esc(c.dica)}"` : ""} ${c.mascara ? `data-mascara="${c.mascara}"` : ""} ${c.modo ? `inputmode="${c.modo}"` : ""} />
    <span class="erro" id="${c.id}-erro" hidden></span>
  </div>`;
}

function ligarMascaras(raiz: ParentNode) {
  for (const input of $$<HTMLInputElement>("[data-mascara]", raiz)) {
    const mascarar =
      input.dataset.mascara === "telefone" ? mascaraTelefone : mascaraDocumento;
    input.addEventListener("input", () => {
      input.value = mascarar(input.value);
    });
  }
}

export const valorCampo = (id: string): string =>
  document.querySelector<HTMLInputElement>(`#${id}`)?.value.trim() ?? "";

function limparErros(raiz: ParentNode) {
  for (const el of $$(".erro", raiz)) el.hidden = true;
  for (const el of $$("[aria-invalid]", raiz))
    el.removeAttribute("aria-invalid");
}

/** Mostra o erro no campo e devolve false (mantém o modal aberto). */
export function erroCampo(id: string, mensagem: string): false {
  const erro = $(`#${id}-erro`);
  erro.textContent = mensagem;
  erro.hidden = false;
  const input = $<HTMLInputElement>(`#${id}`);
  input.setAttribute("aria-invalid", "true");
  input.focus();
  return false;
}

/** Primeiro campo vazio entre os obrigatórios, já sinalizado. */
export function faltando(...ids: string[]): boolean {
  const vazio = ids.find((id) => !valorCampo(id));
  if (vazio) erroCampo(vazio, t().form.required);
  return Boolean(vazio);
}
