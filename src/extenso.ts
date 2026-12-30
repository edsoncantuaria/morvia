// Valor por extenso em reais, nos três idiomas.
import type { Idioma } from "./formato";

interface Partes {
  milhoes: number;
  mil: number;
  resto: number;
}

function separar(n: number): Partes {
  return {
    milhoes: Math.floor(n / 1_000_000),
    mil: Math.floor((n % 1_000_000) / 1_000),
    resto: n % 1_000,
  };
}

const juntar = (...partes: string[]) => partes.filter(Boolean).join(" ");

/* ---------- português ---------- */
const PT_UNIDADES =
  " um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(
    " ",
  );
const PT_DEZENAS =
  "  vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split(
    " ",
  );
const PT_CENTENAS =
  " cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos".split(
    " ",
  );

function pt999(n: number): string {
  if (n === 100) return "cem";
  const resto = n % 100;
  const dezenas =
    resto < 20
      ? [PT_UNIDADES[resto]]
      : [PT_DEZENAS[Math.floor(resto / 10)], PT_UNIDADES[resto % 10]];
  return [PT_CENTENAS[Math.floor(n / 100)], ...dezenas]
    .filter(Boolean)
    .join(" e ");
}

function ptInteiro(n: number): string {
  const { milhoes, mil, resto } = separar(n);
  const cabeca = juntar(
    milhoes ? `${pt999(milhoes)} ${milhoes === 1 ? "milhão" : "milhões"}` : "",
    mil ? (mil === 1 ? "mil" : `${pt999(mil)} mil`) : "",
  );
  if (!resto) return cabeca;
  // "mil oitocentos e cinquenta", mas "mil e cem" / "mil e um".
  const liga = cabeca && (resto <= 100 || resto % 100 === 0) ? "e" : "";
  return juntar(cabeca, liga, pt999(resto));
}

/* ---------- english ---------- */
const EN_UNIDADES =
  " one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const EN_DEZENAS =
  "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");

function en999(n: number): string {
  const resto = n % 100;
  const dezenas =
    resto < 20
      ? EN_UNIDADES[resto]
      : [EN_DEZENAS[Math.floor(resto / 10)], EN_UNIDADES[resto % 10]]
          .filter(Boolean)
          .join("-");
  const centena = Math.floor(n / 100);
  return juntar(centena ? `${EN_UNIDADES[centena]} hundred` : "", dezenas);
}

function enInteiro(n: number): string {
  const { milhoes, mil, resto } = separar(n);
  return juntar(
    milhoes ? `${en999(milhoes)} million` : "",
    mil ? `${en999(mil)} thousand` : "",
    en999(resto),
  );
}

/* ---------- español (formas apocopadas: sempre antes de substantivo) ---------- */
const ES_UNIDADES =
  " un dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiún veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(
    " ",
  );
const ES_DEZENAS =
  "   treinta cuarenta cincuenta sesenta setenta ochenta noventa".split(" ");
const ES_CENTENAS =
  " ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos".split(
    " ",
  );

function es999(n: number): string {
  if (n === 100) return "cien";
  const resto = n % 100;
  const dezenas =
    resto < 30
      ? ES_UNIDADES[resto]
      : [ES_DEZENAS[Math.floor(resto / 10)], ES_UNIDADES[resto % 10]]
          .filter(Boolean)
          .join(" y ");
  return juntar(ES_CENTENAS[Math.floor(n / 100)], dezenas);
}

function esInteiro(n: number): string {
  const { milhoes, mil, resto } = separar(n);
  return juntar(
    milhoes ? `${es999(milhoes)} ${milhoes === 1 ? "millón" : "millones"}` : "",
    mil ? (mil === 1 ? "mil" : `${es999(mil)} mil`) : "",
    es999(resto),
  );
}

const LINGUAS = {
  en: {
    inteiro: enInteiro,
    real: ["real", "reais"],
    e: " and ",
    de: "",
    zero: "zero reais",
  },
  pt: {
    inteiro: ptInteiro,
    real: ["real", "reais"],
    e: " e ",
    de: "de ",
    zero: "zero reais",
  },
  es: {
    inteiro: esInteiro,
    real: ["real", "reales"],
    e: " con ",
    de: "de ",
    zero: "cero reales",
  },
};

export function valorPorExtenso(centavos: number, idioma: Idioma): string {
  const lingua = LINGUAS[idioma];
  const reais = Math.floor(centavos / 100);
  const cent = centavos % 100;
  const partes: string[] = [];
  if (reais > 0) {
    // "um milhão de reais" quando não sobra nada abaixo do milhão.
    const de = reais % 1_000_000 === 0 ? lingua.de : "";
    const moeda = lingua.real[reais === 1 ? 0 : 1];
    partes.push(`${lingua.inteiro(reais)} ${de}${moeda}`);
  }
  if (cent > 0) {
    const moeda = cent === 1 ? "centavo" : "centavos";
    partes.push(`${lingua.inteiro(cent)} ${moeda}`);
  }
  return partes.join(lingua.e) || lingua.zero;
}
