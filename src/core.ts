// Núcleo da Morvia: competências, recebimento (integral, metade ou parcial),
// reajuste como rótulo + valor informado e o texto do recibo.
// Sem cálculo de índice e sem imposto: o reajuste anual é registrado pelo
// locador com o novo valor; carnê-leão fica fora, de propósito.

export interface Imovel {
  id: string;
  nome: string;
  endereco: string;
  cidade: string;
}

export interface Reajuste {
  /** Competência a partir da qual o novo valor vale, "AAAA-MM". */
  desde: string;
  valorCentavos: number;
  /** Rótulo livre, ex.: "reajuste anual combinado". Nunca um índice calculado. */
  rotulo: string;
}

export interface Contrato {
  id: string;
  imovelId: string;
  inquilino: string;
  valorCentavos: number;
  diaVencimento: number;
  /** Primeira competência, "AAAA-MM". */
  inicio: string;
  meses: number;
  reajustes: Reajuste[];
}

export interface Pagamento {
  recebidoCentavos: number;
  forma: string;
  /** Data do recebimento, "AAAA-MM-DD". */
  data: string;
  reciboNumero: number;
}

export interface Competencia {
  chave: string;
  contratoId: string;
  /** "AAAA-MM" */
  anoMes: string;
  rotulo: string;
  vencimento: string;
  valorCentavos: number;
}

export type StatusCompetencia = "recebido" | "parcial" | "atrasado" | "aberto";

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function somarMeses(anoMes: string, delta: number): string {
  const [ano, mes] = anoMes.split("-").map(Number);
  const total = ano * 12 + (mes - 1) + delta;
  const novoAno = Math.floor(total / 12);
  const novoMes = (total % 12) + 1;
  return `${novoAno}-${String(novoMes).padStart(2, "0")}`;
}

export function rotuloMes(anoMes: string): string {
  const [ano, mes] = anoMes.split("-").map(Number);
  return `${MESES[mes - 1]} de ${ano}`;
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
  const lista: Competencia[] = [];
  for (let i = 0; i < contrato.meses; i++) {
    const anoMes = somarMeses(contrato.inicio, i);
    const [ano, mes] = anoMes.split("-").map(Number);
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const dia = Math.min(contrato.diaVencimento, ultimoDia);
    lista.push({
      chave: `${contrato.id}:${anoMes}`,
      contratoId: contrato.id,
      anoMes,
      rotulo: rotuloMes(anoMes),
      vencimento: `${anoMes}-${String(dia).padStart(2, "0")}`,
      valorCentavos: valorNaCompetencia(contrato, anoMes),
    });
  }
  return lista;
}

export function statusCompetencia(
  competencia: Competencia,
  pagamento: Pagamento | undefined,
  hoje: string,
): StatusCompetencia {
  const recebido = pagamento?.recebidoCentavos ?? 0;
  if (recebido >= competencia.valorCentavos) return "recebido";
  if (recebido > 0) return "parcial";
  if (competencia.vencimento < hoje) return "atrasado";
  return "aberto";
}

export function saldoCentavos(
  competencia: Competencia,
  pagamento: Pagamento | undefined,
): number {
  return Math.max(
    0,
    competencia.valorCentavos - (pagamento?.recebidoCentavos ?? 0),
  );
}

/** Metade do saldo, arredondada para cima no centavo. */
export function metadeDoSaldo(saldo: number): number {
  return Math.ceil(saldo / 2);
}

export function formatarReais(centavos: number): string {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** "1.850,00" ou "1850" -> centavos. Retorna null se não for valor válido. */
export function parseReais(texto: string): number | null {
  const limpo = texto.replace(/[R$\s]/g, "");
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(limpo))
    return null;
  const valor = Number(limpo.replace(/\./g, "").replace(",", "."));
  if (!Number.isFinite(valor) || valor <= 0) return null;
  return Math.round(valor * 100);
}

const UNIDADES = [
  "",
  "um",
  "dois",
  "três",
  "quatro",
  "cinco",
  "seis",
  "sete",
  "oito",
  "nove",
  "dez",
  "onze",
  "doze",
  "treze",
  "quatorze",
  "quinze",
  "dezesseis",
  "dezessete",
  "dezoito",
  "dezenove",
];
const DEZENAS = [
  "",
  "",
  "vinte",
  "trinta",
  "quarenta",
  "cinquenta",
  "sessenta",
  "setenta",
  "oitenta",
  "noventa",
];
const CENTENAS = [
  "",
  "cento",
  "duzentos",
  "trezentos",
  "quatrocentos",
  "quinhentos",
  "seiscentos",
  "setecentos",
  "oitocentos",
  "novecentos",
];

function extensoAte999(n: number): string {
  if (n === 0) return "";
  if (n === 100) return "cem";
  const partes: string[] = [];
  const centena = Math.floor(n / 100);
  const resto = n % 100;
  if (centena) partes.push(CENTENAS[centena]);
  if (resto >= 20) {
    partes.push(DEZENAS[Math.floor(resto / 10)]);
    if (resto % 10) partes.push(UNIDADES[resto % 10]);
  } else if (resto > 0) {
    partes.push(UNIDADES[resto]);
  }
  return partes.join(" e ");
}

export function valorPorExtenso(centavos: number): string {
  const reais = Math.floor(centavos / 100);
  const cent = centavos % 100;
  const partes: string[] = [];
  if (reais > 0) {
    const milhoes = Math.floor(reais / 1_000_000);
    const mil = Math.floor((reais % 1_000_000) / 1_000);
    const resto = reais % 1_000;
    const grupos: string[] = [];
    if (milhoes)
      grupos.push(
        `${extensoAte999(milhoes)} ${milhoes === 1 ? "milhão" : "milhões"}`,
      );
    if (mil) grupos.push(mil === 1 ? "mil" : `${extensoAte999(mil)} mil`);
    // "mil oitocentos e cinquenta", mas "mil e cem" / "mil e um".
    const ligacao = resto > 0 && resto <= 100 && grupos.length ? " e " : " ";
    const cabeca = grupos.join(" ");
    const corpo = resto
      ? `${cabeca}${cabeca ? ligacao : ""}${extensoAte999(resto)}`
      : cabeca;
    partes.push(`${corpo} ${reais === 1 ? "real" : "reais"}`);
  }
  if (cent > 0) {
    partes.push(
      `${extensoAte999(cent)} ${cent === 1 ? "centavo" : "centavos"}`,
    );
  }
  return partes.length ? partes.join(" e ") : "zero reais";
}

export interface DadosRecibo {
  numero: number;
  locador: string;
  inquilino: string;
  imovel: string;
  endereco: string;
  cidade: string;
  competenciaRotulo: string;
  valorCentavos: number;
  forma: string;
  data: string;
  parcial: boolean;
  saldoCentavos: number;
}

export function textoRecibo(d: DadosRecibo): string {
  const linhas = [
    `Recibo nº ${String(d.numero).padStart(3, "0")}`,
    `${d.locador} recebeu de ${d.inquilino} a importância de ` +
      `${formatarReais(d.valorCentavos)} (${valorPorExtenso(d.valorCentavos)}), ` +
      `referente ao aluguel de ${d.competenciaRotulo} do imóvel ${d.imovel}, ` +
      `${d.endereco}, ${d.cidade}, pago via ${d.forma}.`,
  ];
  if (d.parcial) {
    linhas.push(
      `Recebimento parcial. Saldo em aberto da competência: ${formatarReais(d.saldoCentavos)}.`,
    );
  }
  linhas.push(`${d.cidade}, ${formatarData(d.data)}.`);
  return linhas.join("\n");
}

export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return `${dia} de ${MESES[mes - 1]} de ${ano}`;
}

export interface ResumoAno {
  ano: string;
  previstoCentavos: number;
  recebidoCentavos: number;
  emAbertoCentavos: number;
}

export function resumoAno(
  competencias: Competencia[],
  pagamentos: Record<string, Pagamento>,
  ano: string,
): ResumoAno {
  let previsto = 0;
  let recebido = 0;
  for (const c of competencias) {
    if (!c.anoMes.startsWith(ano)) continue;
    previsto += c.valorCentavos;
    recebido += Math.min(
      pagamentos[c.chave]?.recebidoCentavos ?? 0,
      c.valorCentavos,
    );
  }
  return {
    ano,
    previstoCentavos: previsto,
    recebidoCentavos: recebido,
    emAbertoCentavos: previsto - recebido,
  };
}
