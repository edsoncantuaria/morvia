import { dataCurta, parseMes, parseValor } from "../formato";
import { hojeISO, loja, salvar, t } from "../loja";
import { criarCombo } from "../ui/combo";
import { $, esc, toast } from "../ui/dom";
import { icone } from "../ui/icones";
import {
  abrirModal,
  campo,
  erroCampo,
  faltando,
  valorCampo,
} from "../ui/modal";
import { abrirNovoImovel } from "./imovel";

const IDS = [
  "f-inquilino",
  "f-doc",
  "f-telefone",
  "f-valor",
  "f-dia",
  "f-inicio",
  "f-meses",
];

function corpo(rascunho: Record<string, string>): string {
  const f = t().form;
  const mes = dataCurta(hojeISO().slice(0, 7));
  const v = (id: string, padrao = "") => rascunho[id] ?? padrao;
  const seletor = loja.estado.imoveis.length
    ? `<div id="combo-imovel"></div>`
    : `<p class="apoio" id="f-imovel-erro">${esc(f.noProperty)}</p>`;
  return `<div class="campo">
      <span class="rotulo">${esc(f.property)}</span>${seletor}
      <button type="button" class="link" data-novo-imovel>${icone("plus")} ${esc(t().properties.newProperty)}</button>
    </div>
    ${campo({ id: "f-inquilino", rotulo: f.tenant, dica: f.tenantHint, valor: v("f-inquilino") })}
    <div class="campo-duplo">
      ${campo({ id: "f-doc", rotulo: f.doc, mascara: "documento", valor: v("f-doc") })}
      ${campo({ id: "f-telefone", rotulo: f.phone, mascara: "telefone", modo: "tel", valor: v("f-telefone") })}
    </div>
    <div class="campo-duplo">
      ${campo({ id: "f-valor", rotulo: f.rent, modo: "decimal", valor: v("f-valor") })}
      ${campo({ id: "f-dia", rotulo: f.day, modo: "numeric", valor: v("f-dia", "10") })}
    </div>
    <div class="campo-duplo">
      ${campo({ id: "f-inicio", rotulo: f.start, valor: v("f-inicio", mes) })}
      ${campo({ id: "f-meses", rotulo: f.count, modo: "numeric", valor: v("f-meses", "12") })}
    </div>`;
}

/** Valida os campos; devolve os dados do contrato ou null já sinalizado. */
function lerCampos() {
  const f = t().form;
  if (faltando("f-inquilino")) return null;
  const valor = parseValor(valorCampo("f-valor"));
  const dia = Number(valorCampo("f-dia"));
  const meses = Number(valorCampo("f-meses"));
  const inicio = parseMes(valorCampo("f-inicio"));
  const erro = (id: string, msg: string) => (erroCampo(id, msg), null);
  if (!valor) return erro("f-valor", f.errAmount);
  if (!Number.isInteger(dia) || dia < 1 || dia > 31)
    return erro("f-dia", f.errDay);
  if (!inicio) return erro("f-inicio", f.errMonth);
  if (!Number.isInteger(meses) || meses < 1 || meses > 60)
    return erro("f-meses", f.errMonths);
  return {
    inquilino: valorCampo("f-inquilino"),
    inquilinoDoc: valorCampo("f-doc"),
    inquilinoTelefone: valorCampo("f-telefone"),
    valorCentavos: valor,
    diaVencimento: dia,
    inicio,
    meses,
  };
}

function gravar(imovelId: string): boolean {
  const dados = lerCampos();
  if (!dados) return false;
  const id = `ct-${crypto.randomUUID()}`;
  loja.estado.contratos.push({ id, imovelId, ...dados, reajustes: [] });
  loja.imovelAtivo = imovelId;
  salvar();
  toast(t().toast.contract(dados.meses, dados.inquilino));
  return true;
}

export function abrirNovoContrato(rascunho: Record<string, string> = {}) {
  const f = t().form;
  let imovelId = loja.imovelAtivo;
  const modal = abrirModal({
    titulo: f.contractTitle,
    apoio: f.contractHelp,
    confirmar: f.saveContract,
    corpo: corpo(rascunho),
    aoConfirmar() {
      if (imovelId) return gravar(imovelId);
      $("[data-novo-imovel]").focus();
      return false;
    },
  });
  if (loja.estado.imoveis.length) {
    criarCombo(
      $("#combo-imovel", modal),
      loja.estado.imoveis.map((i) => ({
        valor: i.id,
        rotulo: i.nome,
        detalhe: i.endereco,
      })),
      imovelId,
      f.property,
      (v) => (imovelId = v),
    );
  }
  $("[data-novo-imovel]", modal).addEventListener("click", () => {
    const digitado = Object.fromEntries(IDS.map((id) => [id, valorCampo(id)]));
    abrirNovoImovel(() => abrirNovoContrato(digitado));
  });
}
