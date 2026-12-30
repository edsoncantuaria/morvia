// Forma da caderneta e sua validação. Tudo que vem de fora (armazenamento ou
// arquivo importado) passa por `normalizarEstado`.
import { MOTIVOS_REAJUSTE, type Contrato, type Imovel } from "./core";
import { codigoIntegridade } from "./formato";
import { FORMAS, type Recibo } from "./recibo";

export interface Locador {
  nome: string;
  documento: string;
  telefone: string;
}

export interface Estado {
  versao: 2;
  locador: Locador;
  imoveis: Imovel[];
  contratos: Contrato[];
  recibos: Recibo[];
  proximoRecibo: number;
}

export const estadoVazio = (): Estado => ({
  versao: 2,
  locador: { nome: "", documento: "", telefone: "" },
  imoveis: [],
  contratos: [],
  recibos: [],
  proximoRecibo: 1,
});

class Invalido extends Error {}

type Objeto = Record<string, unknown>;

function objeto(v: unknown): Objeto {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Invalido();
  return v as Objeto;
}
function lista(v: unknown): Objeto[] {
  if (!Array.isArray(v)) throw new Invalido();
  return v.map(objeto);
}
function texto(v: unknown): string {
  if (typeof v !== "string") throw new Invalido();
  return v;
}
function inteiro(v: unknown, min: number, max = 1e12): number {
  if (!Number.isInteger(v) || (v as number) < min || (v as number) > max)
    throw new Invalido();
  return v as number;
}
function padrao(v: unknown, regex: RegExp): string {
  if (!regex.test(texto(v))) throw new Invalido();
  return v as string;
}
function umDe<T extends string>(v: unknown, opcoes: readonly T[]): T {
  if (!opcoes.includes(v as T)) throw new Invalido();
  return v as T;
}

const ANO_MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

const lerImovel = (o: Objeto): Imovel => ({
  id: texto(o.id),
  nome: texto(o.nome),
  endereco: texto(o.endereco),
  cidade: texto(o.cidade),
});

const lerContrato = (o: Objeto): Contrato => ({
  id: texto(o.id),
  imovelId: texto(o.imovelId),
  inquilino: texto(o.inquilino),
  inquilinoDoc: texto(o.inquilinoDoc),
  inquilinoTelefone: texto(o.inquilinoTelefone),
  valorCentavos: inteiro(o.valorCentavos, 1),
  diaVencimento: inteiro(o.diaVencimento, 1, 31),
  inicio: padrao(o.inicio, ANO_MES),
  meses: inteiro(o.meses, 1, 60),
  reajustes: lista(o.reajustes).map((r) => ({
    desde: padrao(r.desde, ANO_MES),
    valorCentavos: inteiro(r.valorCentavos, 1),
    motivo: umDe(r.motivo, MOTIVOS_REAJUSTE),
  })),
});

const lerRecibo = (o: Objeto): Recibo => ({
  numero: inteiro(o.numero, 1),
  chave: padrao(o.chave, /:\d{4}-(0[1-9]|1[0-2])$/),
  recebidoCentavos: inteiro(o.recebidoCentavos, 1),
  saldoCentavos: inteiro(o.saldoCentavos, 0),
  forma: umDe(o.forma, FORMAS),
  data: padrao(o.data, DATA),
  locador: texto(o.locador),
  locadorDoc: texto(o.locadorDoc),
  inquilino: texto(o.inquilino),
  inquilinoDoc: texto(o.inquilinoDoc),
  imovel: texto(o.imovel),
  endereco: texto(o.endereco),
  cidade: texto(o.cidade),
});

function lerEstado(o: Objeto): Estado {
  const locador = objeto(o.locador);
  const estado: Estado = {
    versao: 2,
    locador: {
      nome: texto(locador.nome),
      documento: texto(locador.documento),
      telefone: texto(locador.telefone),
    },
    imoveis: lista(o.imoveis).map(lerImovel),
    contratos: lista(o.contratos).map(lerContrato),
    recibos: lista(o.recibos).map(lerRecibo),
    proximoRecibo: inteiro(o.proximoRecibo, 1),
  };
  const ids = new Set(estado.imoveis.map((i) => i.id));
  if (estado.contratos.some((c) => !ids.has(c.imovelId))) throw new Invalido();
  const maior = Math.max(0, ...estado.recibos.map((r) => r.numero));
  estado.proximoRecibo = Math.max(estado.proximoRecibo, maior + 1);
  return estado;
}

const FORMAS_V1: Record<string, string> = {
  Pix: "pix",
  Transferência: "transfer",
  Dinheiro: "cash",
};

/** Um pagamento da 1.0 vira um recibo com o retrato dos cadastros atuais. */
function reciboV1(
  chave: string,
  p: Objeto,
  contrato: Contrato,
  imovel: Imovel,
  locador: unknown,
) {
  return {
    numero: p.reciboNumero,
    chave,
    recebidoCentavos: p.recebidoCentavos,
    saldoCentavos: Math.max(
      0,
      contrato.valorCentavos - inteiro(p.recebidoCentavos, 1),
    ),
    forma: FORMAS_V1[texto(p.forma)] ?? "bankslip",
    data: p.data,
    locador,
    locadorDoc: "",
    inquilino: contrato.inquilino,
    inquilinoDoc: "",
    imovel: imovel.nome,
    endereco: imovel.endereco,
    cidade: imovel.cidade,
  };
}

/** Caderneta da versão 1.0: um pagamento acumulado por competência. */
function migrarV1(o: Objeto): Objeto {
  const imoveis = lista(o.imoveis).map(lerImovel);
  const contratos = lista(o.contratos).map((c) =>
    lerContrato({
      ...c,
      inquilinoDoc: "",
      inquilinoTelefone: "",
      reajustes: lista(c.reajustes).map((r) => ({ ...r, motivo: "agreement" })),
    }),
  );
  const recibos = Object.entries(objeto(o.pagamentos)).flatMap(
    ([chave, valor]) => {
      const contrato = contratos.find((c) => chave.startsWith(`${c.id}:`));
      const imovel = imoveis.find((i) => i.id === contrato?.imovelId);
      // Pagamento de contrato já apagado não tem como virar recibo.
      if (!contrato || !imovel) return [];
      return [reciboV1(chave, objeto(valor), contrato, imovel, o.locador)];
    },
  );
  return {
    locador: { nome: o.locador, documento: "", telefone: "" },
    imoveis,
    contratos,
    recibos,
    proximoRecibo: o.proximoRecibo,
  };
}

/** Caderneta válida ou null. */
export function normalizarEstado(bruto: unknown): Estado | null {
  try {
    const o = objeto(bruto);
    return lerEstado(o.versao === 2 ? o : migrarV1(o));
  } catch (erro) {
    if (erro instanceof Invalido) return null;
    throw erro;
  }
}

export const hashBackup = (estado: Estado): string =>
  codigoIntegridade(JSON.stringify(estado));
