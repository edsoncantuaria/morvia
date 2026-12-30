import { formatarDinheiro } from "../formato";
import { loja, t } from "../loja";
import {
  anoMesDoRecibo,
  codigoRecibo,
  corpoRecibo,
  numeroRecibo,
  textoRecibo,
  type Recibo,
} from "../recibo";
import { $, esc, toast } from "../ui/dom";
import { icone } from "../ui/icones";

function folha(r: Recibo): string {
  const x = t().receipt;
  const meta = [
    [x.issuer, r.locadorDoc ? `${r.locador} · ${r.locadorDoc}` : r.locador],
    [x.property, `${r.imovel} · ${r.endereco}, ${r.cidade}`],
    [x.period, t().month(anoMesDoRecibo(r))],
    [x.issued, t().date(r.data)],
  ]
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
    .join("");
  const corpo = corpoRecibo(r, loja.idioma)
    .map((p) => `<p>${esc(p)}</p>`)
    .join("");
  const carimbo = r.saldoCentavos
    ? ""
    : `<span class="carimbo">${esc(t().stamp)}</span>`;
  return `<article class="recibo-folha">
    <header><h3>${esc(x.title)}</h3><span class="num">${esc(x.number)} ${numeroRecibo(r.numero)}</span></header>
    <p class="recibo-valor"><span class="num">${esc(formatarDinheiro(r.recebidoCentavos, loja.idioma))}</span>${carimbo}</p>
    <dl>${meta}</dl>
    ${corpo}
    <p class="recibo-assinatura">${esc(r.locador)} · ${esc(x.signature)}</p>
    <p class="recibo-codigo">${icone("shield")} ${esc(x.code)} <strong class="num">${codigoRecibo(r)}</strong></p>
  </article>`;
}

async function copiar(r: Recibo) {
  try {
    await navigator.clipboard.writeText(textoRecibo(r, loja.idioma));
    toast(t().toast.copied);
  } catch {
    toast(t().toast.copyFail);
  }
}

export function renderRecibo(area: HTMLElement) {
  const x = t().receipt;
  const r = loja.estado.recibos.find((i) => i.numero === loja.reciboAberto);
  if (!r) {
    area.innerHTML = `<div class="vazio"><p><strong>${esc(x.none)}</strong></p><p>${esc(x.noneText)}</p></div>`;
    return;
  }
  area.innerHTML = `${folha(r)}
    <div class="acoes">
      <button class="botao botao-primario" type="button" data-imprimir>${icone("printer")} ${esc(x.print)}</button>
      <button class="botao" type="button" data-copiar>${icone("copy")} ${esc(x.copy)}</button>
    </div>`;
  $("[data-imprimir]", area).addEventListener("click", () => {
    toast(t().toast.printing);
    window.print();
  });
  $("[data-copiar]", area).addEventListener("click", () => void copiar(r));
}
