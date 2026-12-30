// O recibo é um retrato imutável do recebimento: trocar contrato ou cadastro
// depois não reescreve o que já foi emitido.
import { valorPorExtenso } from "./extenso";
import { codigoIntegridade, formatarDinheiro, type Idioma } from "./formato";
import { dicionario } from "./i18n";

export const FORMAS = ["pix", "transfer", "cash", "bankslip"] as const;
export type Forma = (typeof FORMAS)[number];

export interface Recibo {
  numero: number;
  chave: string;
  recebidoCentavos: number;
  /** Saldo da competência depois deste recebimento. */
  saldoCentavos: number;
  forma: Forma;
  /** "AAAA-MM-DD" */
  data: string;
  locador: string;
  locadorDoc: string;
  inquilino: string;
  inquilinoDoc: string;
  imovel: string;
  endereco: string;
  cidade: string;
}

export function codigoRecibo(r: Recibo): string {
  const campos = [
    r.numero,
    r.chave,
    r.recebidoCentavos,
    r.saldoCentavos,
    r.forma,
    r.data,
    r.locador,
    r.locadorDoc,
    r.inquilino,
    r.inquilinoDoc,
    r.imovel,
    r.endereco,
    r.cidade,
  ];
  return `MV-${codigoIntegridade(JSON.stringify(campos))}`;
}

export const numeroRecibo = (n: number) => String(n).padStart(3, "0");

export const anoMesDoRecibo = (r: Recibo) => r.chave.slice(-7);

const comDocumento = (nome: string, doc: string) =>
  doc ? `${nome} (${doc})` : nome;

/** Parágrafos do corpo do recibo no idioma pedido. */
export function corpoRecibo(r: Recibo, idioma: Idioma): string[] {
  const t = dicionario(idioma);
  const linhas = [
    t.receipt.body({
      locador: comDocumento(r.locador, r.locadorDoc),
      inquilino: comDocumento(r.inquilino, r.inquilinoDoc),
      valor: formatarDinheiro(r.recebidoCentavos, idioma),
      extenso: valorPorExtenso(r.recebidoCentavos, idioma),
      mes: t.month(anoMesDoRecibo(r)),
      imovel: r.imovel,
      endereco: `${r.endereco}, ${r.cidade}`,
      forma: t.methods[r.forma],
    }),
  ];
  if (r.saldoCentavos > 0) {
    linhas.push(t.receipt.partial(formatarDinheiro(r.saldoCentavos, idioma)));
  }
  linhas.push(`${r.cidade}, ${t.date(r.data)}.`);
  return linhas;
}

export function textoRecibo(r: Recibo, idioma: Idioma): string {
  const t = dicionario(idioma);
  return [
    `${t.receipt.title} ${t.receipt.number} ${numeroRecibo(r.numero)}`,
    ...corpoRecibo(r, idioma),
    `${t.receipt.code}: ${codigoRecibo(r)}`,
  ].join("\n");
}
