// Estado vivo da interface: dados, idioma, seleção e persistência.
import { gerarCompetencias, type Competencia, type Contrato } from "./core";
import { estadoVazio, normalizarEstado, type Estado } from "./estado";
import type { Idioma } from "./formato";
import { dicionario, IDIOMAS } from "./i18n";

const CHAVE = "morvia-v2";
const CHAVE_V1 = "morvia-v1";
const CHAVE_IDIOMA = "morvia-lang";

export type Aba = "ledger" | "properties" | "archive";
export type Filtro = "all" | "paid" | "partial" | "open";

function lerArmazenado(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: string): boolean {
  try {
    localStorage.setItem(chave, valor);
    return true;
  } catch {
    return false;
  }
}

function carregar(): { estado: Estado; corrompido: boolean } {
  const bruto = lerArmazenado(CHAVE) ?? lerArmazenado(CHAVE_V1);
  if (!bruto) return { estado: estadoVazio(), corrompido: false };
  let lido: Estado | null = null;
  try {
    lido = normalizarEstado(JSON.parse(bruto));
  } catch (erro) {
    if (!(erro instanceof SyntaxError)) throw erro;
  }
  if (lido) return { estado: lido, corrompido: false };
  // Nunca sobrescrever o que não se conseguiu ler.
  gravar(`${CHAVE}-corrompido`, bruto);
  return { estado: estadoVazio(), corrompido: true };
}

const idiomaSalvo = lerArmazenado(CHAVE_IDIOMA) as Idioma;
const inicial = carregar();

export const loja = {
  estado: inicial.estado,
  corrompido: inicial.corrompido,
  idioma: IDIOMAS.includes(idiomaSalvo) ? idiomaSalvo : ("en" as Idioma),
  aba: "ledger" as Aba,
  filtro: "all" as Filtro,
  imovelAtivo: inicial.estado.imoveis[0]?.id ?? "",
  /** Número do recibo aberto no painel. */
  reciboAberto: null as number | null,
};

export const t = () => dicionario(loja.idioma);

let aoMudar = () => {};
let aoFalhar = () => {};
export function ligarLoja(render: () => void, falha: () => void) {
  aoMudar = render;
  aoFalhar = falha;
}
export const redesenhar = () => aoMudar();

export function salvar() {
  if (!gravar(CHAVE, JSON.stringify(loja.estado))) aoFalhar();
  redesenhar();
}

export function substituirEstado(novo: Estado) {
  loja.estado = novo;
  loja.imovelAtivo = novo.imoveis[0]?.id ?? "";
  loja.reciboAberto = null;
  loja.filtro = "all";
  salvar();
}

export function mudarIdioma(idioma: Idioma) {
  loja.idioma = idioma;
  gravar(CHAVE_IDIOMA, idioma);
  redesenhar();
}

export function hojeISO(): string {
  const d = new Date();
  const dois = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

/** Contrato vigente do imóvel: o último cadastrado. */
export const contratoDoImovel = (imovelId: string): Contrato | undefined =>
  loja.estado.contratos.filter((c) => c.imovelId === imovelId).at(-1);

export const todasCompetencias = (): Competencia[] =>
  loja.estado.contratos.flatMap(gerarCompetencias);
