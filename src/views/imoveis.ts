import { somarMeses, type Contrato, type Imovel } from "../core";
import { formatarDinheiro } from "../formato";
import { abrirNovoContrato } from "../forms/contrato";
import { abrirNovoImovel } from "../forms/imovel";
import { abrirLocador } from "../forms/locador";
import { abrirReajuste } from "../forms/reajuste";
import { contratoDoImovel, loja, t } from "../loja";
import { esc, ligar } from "../ui/dom";
import { icone } from "../ui/icones";

const dinheiro = (v: number) => esc(formatarDinheiro(v, loja.idioma));

function itemContrato(c: Contrato, vigente: boolean): string {
  const x = t().properties;
  const fim = somarMeses(c.inicio, c.meses - 1);
  const contato = [c.inquilinoDoc, c.inquilinoTelefone]
    .filter(Boolean)
    .join(" · ");
  const reajustes = c.reajustes
    .map(
      (r) =>
        `<li>${dinheiro(r.valorCentavos)} ${esc(x.since)} ${esc(t().month(r.desde))} · ${esc(t().reasons[r.motivo])}</li>`,
    )
    .join("");
  return `<div class="contrato${vigente ? "" : " contrato-antigo"}">
    ${vigente ? "" : `<small>${esc(x.previous)}</small>`}
    <p><strong>${esc(c.inquilino)}</strong>${contato ? ` · <span class="num">${esc(contato)}</span>` : ""}</p>
    <p>${dinheiro(c.valorCentavos)}${esc(t().ledger.perMonth)} · ${esc(x.dueDay)} ${c.diaVencimento} · ${esc(t().month(c.inicio))} – ${esc(t().month(fim))} (${c.meses} ${esc(x.months)})</p>
    ${reajustes ? `<ul>${reajustes}</ul>` : ""}
  </div>`;
}

function itemImovel(imovel: Imovel): string {
  const vigente = contratoDoImovel(imovel.id);
  const contratos = loja.estado.contratos
    .filter((c) => c.imovelId === imovel.id)
    .reverse()
    .map((c) => itemContrato(c, c === vigente))
    .join("");
  return `<li class="cartao">
    <h3>${esc(imovel.nome)}</h3>
    <p class="apoio">${esc(imovel.endereco)} · ${esc(imovel.cidade)}</p>
    ${contratos || `<p class="apoio">${esc(t().properties.noContract)}</p>`}
  </li>`;
}

export function renderImoveis(area: HTMLElement) {
  const x = t().properties;
  const { locador, imoveis } = loja.estado;
  const dados = [locador.nome, locador.documento, locador.telefone]
    .filter(Boolean)
    .join(" · ");
  const lista = imoveis.length
    ? `<ul class="cartoes">${imoveis.map(itemImovel).join("")}</ul>`
    : `<p class="vazio">${esc(x.none)}</p>`;
  area.innerHTML = `<div class="barra">
      <h2>${esc(x.title)}</h2>
      <div class="acoes">
        <button class="botao botao-primario" type="button" data-imovel>${icone("plus")} ${esc(x.newProperty)}</button>
        <button class="botao" type="button" data-contrato>${icone("plus")} ${esc(x.newContract)}</button>
        <button class="botao" type="button" data-reajuste>${esc(x.adjust)}</button>
      </div>
    </div>
    <p class="locador-linha">${esc(dados || x.noLandlord)} <button class="link" type="button" data-locador>${esc(x.landlord)}</button></p>
    ${lista}`;
  ligar(area, "[data-imovel]", () => abrirNovoImovel());
  ligar(area, "[data-contrato]", () => abrirNovoContrato());
  ligar(area, "[data-reajuste]", abrirReajuste);
  ligar(area, "[data-locador]", abrirLocador);
}
