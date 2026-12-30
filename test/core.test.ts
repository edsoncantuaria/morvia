import { describe, expect, it } from "vitest";
import {
  gerarCompetencias,
  metadeDoSaldo,
  recebidoPorCompetencia,
  resumoPeriodo,
  saldoCentavos,
  statusCompetencia,
  type Contrato,
} from "../src/core";
import { estadoVazio, hashBackup, normalizarEstado } from "../src/estado";
import { cadernetaExemplo } from "../src/exemplo";
import { valorPorExtenso } from "../src/extenso";
import {
  codigoIntegridade,
  mascaraDocumento,
  mascaraTelefone,
  parseData,
  parseValor,
} from "../src/formato";
import { codigoRecibo, textoRecibo, type Recibo } from "../src/recibo";

const contrato: Contrato = {
  id: "c1",
  imovelId: "i1",
  inquilino: "Marina Duarte",
  inquilinoDoc: "",
  inquilinoTelefone: "",
  valorCentavos: 185000,
  diaVencimento: 10,
  inicio: "2026-01",
  meses: 12,
  reajustes: [{ desde: "2026-07", valorCentavos: 195000, motivo: "annual" }],
};

const recibo: Recibo = {
  numero: 7,
  chave: "c1:2026-05",
  recebidoCentavos: 92500,
  saldoCentavos: 92500,
  forma: "pix",
  data: "2026-05-10",
  locador: "Carlos Menezes",
  locadorDoc: "",
  inquilino: "Marina Duarte",
  inquilinoDoc: "",
  imovel: "Apartment 402",
  endereco: "Rua das Palmeiras, 120",
  cidade: "Campinas/SP",
};

describe("competências", () => {
  it("gera, reajusta a partir do mês informado e limita o vencimento", () => {
    const lista = gerarCompetencias(contrato);
    expect(lista).toHaveLength(12);
    expect(lista[0].vencimento).toBe("2026-01-10");
    expect(lista[5].valorCentavos).toBe(185000);
    expect(lista[6].valorCentavos).toBe(195000);
    const fim = gerarCompetencias({ ...contrato, diaVencimento: 31 });
    expect(fim[1].vencimento).toBe("2026-02-28");
  });

  it("status, saldo e soma de recebimentos parciais", () => {
    const lista = gerarCompetencias(contrato);
    const [jan] = lista;
    expect(statusCompetencia(jan, 0, "2026-01-05")).toBe("open");
    expect(statusCompetencia(jan, 0, "2026-01-20")).toBe("overdue");
    expect(statusCompetencia(jan, 92500, "2026-01-20")).toBe("partial");
    expect(statusCompetencia(jan, 185000, "2026-01-20")).toBe("paid");
    expect(saldoCentavos(jan, 92500)).toBe(92500);
    expect(metadeDoSaldo(185001)).toBe(92501);
    const parcela = { chave: jan.chave, recebidoCentavos: 92500 };
    const recebidos = recebidoPorCompetencia([parcela, parcela]);
    const resumo = resumoPeriodo(lista, recebidos, "2026");
    expect(resumo.recebidoCentavos).toBe(185000);
    expect(resumo.previstoCentavos).toBe(6 * 185000 + 6 * 195000);
  });
});

describe("entradas", () => {
  it("lê valores em notação brasileira e inglesa", () => {
    expect(parseValor("1.850,00")).toBe(185000);
    expect(parseValor("1,850.00")).toBe(185000);
    expect(parseValor("1,850")).toBe(185000);
    expect(parseValor("R$ 925,50")).toBe(92550);
    expect(parseValor("925.50")).toBe(92550);
    expect(parseValor("abc")).toBeNull();
    expect(parseValor("0")).toBeNull();
  });

  it("recusa data inexistente", () => {
    expect(parseData("29/02/2028")).toBe("2028-02-29");
    expect(parseData("31/02/2026")).toBeNull();
  });

  it("mascara telefone e CPF/CNPJ", () => {
    expect(mascaraTelefone("11987654321")).toBe("(11) 98765-4321");
    expect(mascaraTelefone("1134567890")).toBe("(11) 3456-7890");
    expect(mascaraTelefone("1")).toBe("(1");
    expect(mascaraTelefone("")).toBe("");
    expect(mascaraDocumento("12345678909")).toBe("123.456.789-09");
    expect(mascaraDocumento("12345678000195")).toBe("12.345.678/0001-95");
    expect(mascaraDocumento("12abc34501de35")).toBe("12.ABC.345/01DE-35");
  });
});

describe("valor por extenso", () => {
  it.each([
    [
      185000,
      "one thousand eight hundred fifty reais",
      "mil oitocentos e cinquenta reais",
      "mil ochocientos cincuenta reales",
    ],
    [100, "one real", "um real", "un real"],
    [
      92550,
      "nine hundred twenty-five reais and fifty centavos",
      "novecentos e vinte e cinco reais e cinquenta centavos",
      "novecientos veinticinco reales con cincuenta centavos",
    ],
    [
      2_100_000,
      "twenty-one thousand reais",
      "vinte e um mil reais",
      "veintiún mil reales",
    ],
    [
      100_000_000,
      "one million reais",
      "um milhão de reais",
      "un millón de reales",
    ],
    [10000, "one hundred reais", "cem reais", "cien reales"],
    [0, "zero reais", "zero reais", "cero reales"],
  ])("%i", (centavos, en, pt, es) => {
    expect(valorPorExtenso(centavos, "en")).toBe(en);
    expect(valorPorExtenso(centavos, "pt")).toBe(pt);
    expect(valorPorExtenso(centavos, "es")).toBe(es);
  });
});

describe("recibo", () => {
  it("código MV- determinístico que muda com qualquer campo", () => {
    expect(codigoRecibo(recibo)).toMatch(/^MV-[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(codigoRecibo({ ...recibo })).toBe(codigoRecibo(recibo));
    expect(codigoRecibo({ ...recibo, recebidoCentavos: 92501 })).not.toBe(
      codigoRecibo(recibo),
    );
    // Vetor conhecido do FNV-1a 64: "a" -> af63dc4c8601ec8c.
    expect(codigoIntegridade("a")).toBe("AF63-DC4C");
  });

  it("texto nos três idiomas, com saldo no parcial", () => {
    expect(textoRecibo(recibo, "en")).toContain("Partial payment");
    expect(textoRecibo(recibo, "pt")).toContain("10 de maio de 2026");
    expect(textoRecibo(recibo, "es")).toContain("Saldo pendiente");
    expect(textoRecibo(recibo, "en")).toContain(codigoRecibo(recibo));
  });
});

describe("backup", () => {
  it("ida e volta preserva dados e hash", () => {
    const estado = cadernetaExemplo("2026-12");
    const lido = normalizarEstado(JSON.parse(JSON.stringify(estado)));
    expect(lido).toEqual(estado);
    expect(hashBackup(lido!)).toBe(hashBackup(estado));
  });

  it("recusa formato inválido", () => {
    expect(normalizarEstado({ imoveis: [], contratos: [] })).toBeNull();
    expect(normalizarEstado(null)).toBeNull();
    const ruim = { ...estadoVazio(), proximoRecibo: "1" };
    expect(normalizarEstado(ruim)).toBeNull();
  });

  it("migra a caderneta 1.0", () => {
    const lido = normalizarEstado({
      locador: "Carlos",
      imoveis: [{ id: "i1", nome: "Casa", endereco: "Rua A", cidade: "X/SP" }],
      contratos: [{ ...contrato, reajustes: [] }],
      pagamentos: {
        "c1:2026-01": {
          recebidoCentavos: 92500,
          forma: "Dinheiro",
          data: "2026-01-10",
          reciboNumero: 3,
        },
      },
      proximoRecibo: 4,
    });
    expect(lido?.recibos[0]).toMatchObject({
      numero: 3,
      forma: "cash",
      saldoCentavos: 92500,
      locador: "Carlos",
    });
  });
});
