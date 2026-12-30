import {
  metadeDoSaldo,
  recebidoPorCompetencia,
  saldoCentavos,
  type Competencia,
} from "../core";
import { dataCurta, formatarDinheiro, parseData, parseValor } from "../formato";
import { hojeISO, loja, salvar, t, todasCompetencias } from "../loja";
import { FORMAS, type Forma } from "../recibo";
import { criarCombo } from "../ui/combo";
import { $, $$, esc, toast } from "../ui/dom";
import {
  abrirModal,
  campo,
  erroCampo,
  faltando,
  valorCampo,
} from "../ui/modal";

type Modo = "full" | "half" | "other";

function corpo(saldo: number): string {
  const f = t().form;
  const opcao = (modo: Modo, rotulo: string, valor: string) =>
    `<button type="button" class="opcao-valor" data-modo="${modo}" aria-pressed="${modo === "full"}"><small>${esc(rotulo)}</small><strong class="num">${esc(valor)}</strong></button>`;
  const dinheiro = (v: number) => formatarDinheiro(v, loja.idioma);
  const locador = loja.estado.locador.nome
    ? ""
    : campo({ id: "f-locador", rotulo: f.landlord });
  return `<div class="opcoes-valor" role="group" aria-label="${esc(f.howMuch)}">
      ${opcao("full", f.full, dinheiro(saldo))}
      ${opcao("half", f.half, dinheiro(metadeDoSaldo(saldo)))}
      ${opcao("other", f.other, f.partial)}
    </div>
    <div id="campo-parcial" hidden>${campo({ id: "f-valor", rotulo: f.amount, modo: "decimal" })}</div>
    <div class="campo"><span class="rotulo">${esc(f.method)}</span><div id="combo-forma"></div></div>
    ${campo({ id: "f-data", rotulo: f.date, valor: dataCurta(hojeISO()) })}
    ${locador}`;
}

function valorEscolhido(modo: Modo, saldo: number): number | null {
  if (modo === "full") return saldo;
  if (modo === "half") return metadeDoSaldo(saldo);
  const valor = parseValor(valorCampo("f-valor"));
  return valor && valor <= saldo ? valor : null;
}

function emitir(comp: Competencia, valor: number, saldo: number, forma: Forma) {
  const { estado, idioma } = loja;
  const contrato = estado.contratos.find((c) => c.id === comp.contratoId)!;
  const imovel = estado.imoveis.find((i) => i.id === contrato.imovelId)!;
  const numero = estado.proximoRecibo++;
  estado.recibos.push({
    numero,
    chave: comp.chave,
    recebidoCentavos: valor,
    saldoCentavos: saldo - valor,
    forma,
    data: parseData(valorCampo("f-data"))!,
    locador: estado.locador.nome,
    locadorDoc: estado.locador.documento,
    inquilino: contrato.inquilino,
    inquilinoDoc: contrato.inquilinoDoc,
    imovel: imovel.nome,
    endereco: imovel.endereco,
    cidade: imovel.cidade,
  });
  loja.reciboAberto = numero;
  salvar();
  toast(
    valor >= saldo
      ? t().toast.paid(t().month(comp.anoMes))
      : t().toast.partial(formatarDinheiro(saldo - valor, idioma)),
  );
}

function ligarOpcoes(modal: HTMLElement, escolher: (modo: Modo) => void) {
  const opcoes = $$(".opcao-valor", modal);
  for (const botao of opcoes) {
    botao.addEventListener("click", () => {
      const modo = botao.dataset.modo as Modo;
      escolher(modo);
      opcoes.forEach((x) =>
        x.setAttribute("aria-pressed", String(x === botao)),
      );
      $("#campo-parcial", modal).hidden = modo !== "other";
    });
  }
}

function confirmar(
  comp: Competencia,
  saldo: number,
  modo: Modo,
  forma: Forma,
): boolean {
  const f = t().form;
  const valor = valorEscolhido(modo, saldo);
  if (!valor) {
    const maximo = formatarDinheiro(saldo, loja.idioma);
    return erroCampo("f-valor", f.errRange(maximo));
  }
  if (!parseData(valorCampo("f-data"))) return erroCampo("f-data", f.errDate);
  if (!loja.estado.locador.nome) {
    if (faltando("f-locador")) return false;
    loja.estado.locador.nome = valorCampo("f-locador");
  }
  emitir(comp, valor, saldo, forma);
  return true;
}

export function abrirReceber(chave: string) {
  const f = t().form;
  const comp = todasCompetencias().find((c) => c.chave === chave)!;
  const recebido = recebidoPorCompetencia(loja.estado.recibos).get(chave) ?? 0;
  const saldo = saldoCentavos(comp, recebido);
  let modo: Modo = "full";
  let forma: Forma = "pix";
  const modal = abrirModal({
    titulo: f.receiveTitle(t().month(comp.anoMes)),
    apoio: `${t().ledger.balance}: ${formatarDinheiro(saldo, loja.idioma)}`,
    confirmar: f.saveReceive,
    corpo: corpo(saldo),
    aoConfirmar: () => confirmar(comp, saldo, modo, forma),
  });
  criarCombo(
    $("#combo-forma", modal),
    FORMAS.map((v) => ({ valor: v, rotulo: t().methods[v] })),
    forma,
    f.method,
    (v) => (forma = v as Forma),
  );
  ligarOpcoes(modal, (m) => (modo = m));
}
