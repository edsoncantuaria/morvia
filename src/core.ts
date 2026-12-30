// Núcleo da Morvia: competências, status, saldo e reajuste como valor informado.
// Sem cálculo de índice e sem imposto.

export interface Imovel {
  id: string;
  nome: string;
  endereco: string;
  cidade: string;
}

export const MOTIVOS_REAJUSTE = ["annual", "renewal", "agreement"] as const;
export type MotivoReajuste = (typeof MOTIVOS_REAJUSTE)[number];

export interface Reajuste {
  /** Competência a partir da qual o novo valor vale, "AAAA-MM". */
  desde: string;
  valorCentavos: number;
  motivo: MotivoReajuste;
}

export interface Contrato {
  id: string;
  imovelId: string;
  inquilino: string;
  inquilinoDoc: string;
  inquilinoTelefone: string;
  valorCentavos: number;
  diaVencimento: number;
  /** Primeira competência, "AAAA-MM". */
  inicio: string;
  meses: number;
  reajustes: Reajuste[];
}

export interface Competencia {
  chave: string;
  contratoId: string;
  /** "AAAA-MM" */
  anoMes: string;
  vencimento: string;
  valorCentavos: number;
}

export type StatusCompetencia = "paid" | "partial" | "overdue" | "open";

export function somarMeses(anoMes: string, delta: number): string {
  const [ano, mes] = anoMes.split("-").map(Number);
  const total = ano * 12 + (mes - 1) + delta;
  const novoMes = (total % 12) + 1;
  return `${Math.floor(total / 12)}-${String(novoMes).padStart(2, "0")}`;
}

/** Valor vigente numa competência: o último reajuste que já começou. */
export function valorNaCompetencia(contrato: Contrato, anoMes: string): number {
  let valor = contrato.valorCentavos;
  const ordenados = [...contrato.reajustes].sort((a, b) =>
    a.desde.localeCompare(b.desde),
  );
  for (const reajuste of ordenados) {
    if (reajuste.desde <= anoMes) valor = reajuste.valorCentavos;
  }
  return valor;
}

export function gerarCompetencias(contrato: Contrato): Competencia[] {
  return Array.from({ length: contrato.meses }, (_, i) => {
    const anoMes = somarMeses(contrato.inicio, i);
    const [ano, mes] = anoMes.split("-").map(Number);
    const dia = Math.min(
      contrato.diaVencimento,
      new Date(ano, mes, 0).getDate(),
    );
    return {
      chave: `${contrato.id}:${anoMes}`,
      contratoId: contrato.id,
      anoMes,
      vencimento: `${anoMes}-${String(dia).padStart(2, "0")}`,
      valorCentavos: valorNaCompetencia(contrato, anoMes),
    };
  });
}

/** Total recebido por competência, somando todos os recibos. */
export function recebidoPorCompetencia(
  recibos: { chave: string; recebidoCentavos: number }[],
): Map<string, number> {
  const total = new Map<string, number>();
  for (const r of recibos) {
    total.set(r.chave, (total.get(r.chave) ?? 0) + r.recebidoCentavos);
  }
  return total;
}

export function statusCompetencia(
  competencia: Competencia,
  recebido: number,
  hoje: string,
): StatusCompetencia {
  if (recebido >= competencia.valorCentavos) return "paid";
  if (recebido > 0) return "partial";
  return competencia.vencimento < hoje ? "overdue" : "open";
}

export function saldoCentavos(
  competencia: Competencia,
  recebido: number,
): number {
  return Math.max(0, competencia.valorCentavos - recebido);
}

/** Metade do saldo, arredondada para cima no centavo. */
export function metadeDoSaldo(saldo: number): number {
  return Math.ceil(saldo / 2);
}

export interface Resumo {
  previstoCentavos: number;
  recebidoCentavos: number;
  emAbertoCentavos: number;
}

/** Soma as competências cujo "AAAA-MM" começa por `periodo` (ano ou mês). */
export function resumoPeriodo(
  competencias: Competencia[],
  recebidos: Map<string, number>,
  periodo: string,
): Resumo {
  let previsto = 0;
  let recebido = 0;
  for (const c of competencias) {
    if (!c.anoMes.startsWith(periodo)) continue;
    previsto += c.valorCentavos;
    recebido += Math.min(recebidos.get(c.chave) ?? 0, c.valorCentavos);
  }
  return {
    previstoCentavos: previsto,
    recebidoCentavos: recebido,
    emAbertoCentavos: previsto - recebido,
  };
}
