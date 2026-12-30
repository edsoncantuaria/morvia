import { MOTIVOS_REAJUSTE, somarMeses, type MotivoReajuste } from "../core";
import { dataCurta, formatarDinheiro, parseMes, parseValor } from "../formato";
import { contratoDoImovel, hojeISO, loja, salvar, t } from "../loja";
import { criarCombo, type Opcao } from "../ui/combo";
import { $, esc, toast } from "../ui/dom";
import { abrirModal, campo, erroCampo, valorCampo } from "../ui/modal";

function contratosVigentes(): Opcao[] {
  return loja.estado.imoveis.flatMap((imovel) => {
    const c = contratoDoImovel(imovel.id);
    return c
      ? [{ valor: c.id, rotulo: imovel.nome, detalhe: c.inquilino }]
      : [];
  });
}

function corpo(): string {
  const f = t().form;
  const proxima = dataCurta(somarMeses(hojeISO().slice(0, 7), 1));
  return `<div class="campo"><span class="rotulo">${esc(f.contract)}</span><div id="combo-contrato"></div></div>
    <div class="campo-duplo">
      ${campo({ id: "f-novo-valor", rotulo: f.newRent, modo: "decimal" })}
      ${campo({ id: "f-desde", rotulo: f.from, valor: proxima })}
    </div>
    <div class="campo"><span class="rotulo">${esc(f.reason)}</span><div id="combo-motivo"></div></div>`;
}

function registrar(contratoId: string, motivo: MotivoReajuste): boolean {
  const f = t().form;
  const valor = parseValor(valorCampo("f-novo-valor"));
  const desde = parseMes(valorCampo("f-desde"));
  if (!valor) return erroCampo("f-novo-valor", f.errAmount);
  if (!desde) return erroCampo("f-desde", f.errMonth);
  const contrato = loja.estado.contratos.find((c) => c.id === contratoId)!;
  contrato.reajustes.push({ desde, valorCentavos: valor, motivo });
  salvar();
  const dinheiro = formatarDinheiro(valor, loja.idioma);
  toast(t().toast.adjust(dinheiro, t().month(desde)));
  return true;
}

export function abrirReajuste() {
  const f = t().form;
  const opcoes = contratosVigentes();
  if (!opcoes.length) return toast(t().ledger.noContract);
  let contratoId = contratoDoImovel(loja.imovelAtivo)?.id ?? opcoes[0].valor;
  let motivo: MotivoReajuste = "annual";
  const modal = abrirModal({
    titulo: f.adjustTitle,
    apoio: f.adjustHelp,
    confirmar: f.saveAdjust,
    corpo: corpo(),
    aoConfirmar: () => registrar(contratoId, motivo),
  });
  criarCombo(
    $("#combo-contrato", modal),
    opcoes,
    contratoId,
    f.contract,
    (v) => (contratoId = v),
  );
  criarCombo(
    $("#combo-motivo", modal),
    MOTIVOS_REAJUSTE.map((m) => ({ valor: m, rotulo: t().reasons[m] })),
    motivo,
    f.reason,
    (v) => (motivo = v as MotivoReajuste),
  );
}
