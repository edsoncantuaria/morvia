// Formatação, leitura de entradas e máscaras. Funções puras.

export type Idioma = "en" | "pt" | "es";

const LOCALE_MOEDA: Record<Idioma, string> = {
  en: "en-US",
  pt: "pt-BR",
  es: "pt-BR",
};

/** Os valores são sempre em reais; só a notação segue o idioma. */
export function formatarDinheiro(centavos: number, idioma: Idioma): string {
  return (centavos / 100).toLocaleString(LOCALE_MOEDA[idioma], {
    style: "currency",
    currency: "BRL",
  });
}

const MAXIMO_CENTAVOS = 99_999_999_999;
const FORMATO_BR = /^(\d{1,3}(\.\d{3})*|\d+)(,\d{1,2})?$/;
const FORMATO_EN = /^(\d{1,3}(,\d{3})*|\d+)(\.\d{1,2})?$/;

/** "1.850,00", "1,850.00" ou "1850" -> centavos; null se inválido. */
export function parseValor(texto: string): number | null {
  const limpo = texto.replace(/[R$\s]/g, "");
  let normal: string;
  if (FORMATO_BR.test(limpo))
    normal = limpo.replace(/\./g, "").replace(",", ".");
  else if (FORMATO_EN.test(limpo)) normal = limpo.replace(/,/g, "");
  else return null;
  const centavos = Math.round(Number(normal) * 100);
  return centavos > 0 && centavos <= MAXIMO_CENTAVOS ? centavos : null;
}

/** "AAAA-MM-DD" -> "DD/MM/AAAA". */
export function dataCurta(iso: string): string {
  return iso.split("-").reverse().join("/");
}

/** "DD/MM/AAAA" -> "AAAA-MM-DD"; null se a data não existir. */
export function parseData(texto: string): string | null {
  const m = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const data = new Date(ano, mes - 1, dia);
  if (data.getMonth() !== mes - 1 || data.getDate() !== dia) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

/** "MM/AAAA" -> "AAAA-MM"; null se inválido. */
export function parseMes(texto: string): string | null {
  const m = texto.match(/^(0[1-9]|1[0-2])\/(\d{4})$/);
  return m ? `${m[2]}-${m[1]}` : null;
}

export function mascaraTelefone(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  const corte = d.length > 10 ? 7 : 6;
  const meio = d.slice(2, corte);
  const fim = d.slice(corte);
  return `(${d.slice(0, 2)}) ${meio}${fim ? `-${fim}` : ""}`;
}

/** CPF até 11 dígitos; acima disso (ou com letras) CNPJ, inclusive alfanumérico. */
export function mascaraDocumento(texto: string): string {
  const c = texto
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, "")
    .slice(0, 14);
  const cnpj = c.length > 11 || /[A-Z]/.test(c);
  const cortes: [number, string][] = cnpj
    ? [
        [2, "."],
        [5, "."],
        [8, "/"],
        [12, "-"],
      ]
    : [
        [3, "."],
        [6, "."],
        [9, "-"],
      ];
  return [...c]
    .map((ch, i) => (cortes.find(([p]) => p === i)?.[1] ?? "") + ch)
    .join("");
}

/** FNV-1a de 64 bits em dois blocos: "XXXX-XXXX". Detecta alteração, não assina. */
export function codigoIntegridade(texto: string): string {
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(texto)) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  }
  const hex = hash.toString(16).padStart(16, "0").toUpperCase();
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}
