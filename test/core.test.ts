import { describe, expect, it } from "vitest";
import {
  gerarCompetencias,
  metadeDoSaldo,
  parseReais,
  resumoAno,
  saldoCentavos,
  statusCompetencia,
  textoRecibo,
  valorPorExtenso,
  type Contrato,
} from "../src/core";

const contrato: Contrato = {
  id: "c1",
  imovelId: "i1",
  inquilino: "Marina Duarte (fictícia)",
  valorCentavos: 185000,
  diaVencimento: 10,
  inicio: "2026-01",
  meses: 12,
  reajustes: [
    {
      desde: "2026-07",
      valorCentavos: 195000,
      rotulo: "reajuste anual combinado",
    },
  ],
};

describe("gerarCompetencias", () => {
  it("gera 12 competências com vencimento e rótulo", () => {
    const lista = gerarCompetencias(contrato);
    expect(lista).toHaveLength(12);
    expect(lista[0]).toMatchObject({
      anoMes: "2026-01",
      rotulo: "janeiro de 2026",
      vencimento: "2026-01-10",
      valorCentavos: 185000,
    });
    expect(lista[11].anoMes).toBe("2026-12");
  });

  it("aplica o reajuste só a partir da competência informada", () => {
    const lista = gerarCompetencias(contrato);
    expect(lista[5].valorCentavos).toBe(185000);
    expect(lista[6].valorCentavos).toBe(195000);
  });

  it("limita o vencimento ao último dia do mês", () => {
    const lista = gerarCompetencias({
      ...contrato,
      diaVencimento: 31,
      meses: 2,
    });
    expect(lista[1].vencimento).toBe("2026-02-28");
  });
});

describe("status e saldo", () => {
  const [jan] = gerarCompetencias(contrato);
  it("aberto, atrasado, parcial e recebido", () => {
    expect(statusCompetencia(jan, undefined, "2026-01-05")).toBe("aberto");
    expect(statusCompetencia(jan, undefined, "2026-01-20")).toBe("atrasado");
    const parcial = {
      recebidoCentavos: 92500,
      forma: "Pix",
      data: "2026-01-10",
      reciboNumero: 1,
    };
    expect(statusCompetencia(jan, parcial, "2026-01-20")).toBe("parcial");
    expect(saldoCentavos(jan, parcial)).toBe(92500);
    const total = { ...parcial, recebidoCentavos: 185000 };
    expect(statusCompetencia(jan, total, "2026-01-20")).toBe("recebido");
    expect(saldoCentavos(jan, total)).toBe(0);
  });

  it("metade do saldo arredonda para cima", () => {
    expect(metadeDoSaldo(185001)).toBe(92501);
    expect(metadeDoSaldo(185000)).toBe(92500);
  });
});

describe("valores", () => {
  it("parseReais aceita formato brasileiro e rejeita lixo", () => {
    expect(parseReais("1.850,00")).toBe(185000);
    expect(parseReais("1850")).toBe(185000);
    expect(parseReais("R$ 925,50")).toBe(92550);
    expect(parseReais("abc")).toBeNull();
    expect(parseReais("0")).toBeNull();
  });

  it("valor por extenso", () => {
    expect(valorPorExtenso(185000)).toBe("mil oitocentos e cinquenta reais");
    expect(valorPorExtenso(100)).toBe("um real");
    expect(valorPorExtenso(92550)).toBe(
      "novecentos e vinte e cinco reais e cinquenta centavos",
    );
  });
});

describe("recibo", () => {
  it("contém locador, inquilino, período, valor e cidade", () => {
    const texto = textoRecibo({
      numero: 7,
      locador: "Carlos Menezes (fictício)",
      inquilino: "Marina Duarte (fictícia)",
      imovel: "Apartamento 402",
      endereco: "Rua das Palmeiras, 120",
      cidade: "Campinas/SP",
      competenciaRotulo: "maio de 2026",
      valorCentavos: 185000,
      forma: "Pix",
      data: "2026-05-10",
      parcial: false,
      saldoCentavos: 0,
    });
    expect(texto).toContain("Recibo nº 007");
    expect(texto).toContain("Marina Duarte");
    expect(texto).toContain("maio de 2026");
    expect(texto).toContain("mil oitocentos e cinquenta reais");
    expect(texto).toContain("Campinas/SP, 10 de maio de 2026");
  });

  it("recibo parcial declara o saldo", () => {
    const texto = textoRecibo({
      numero: 8,
      locador: "Carlos",
      inquilino: "Marina",
      imovel: "Casa",
      endereco: "Rua A, 1",
      cidade: "Santos/SP",
      competenciaRotulo: "junho de 2026",
      valorCentavos: 92500,
      forma: "Pix",
      data: "2026-06-10",
      parcial: true,
      saldoCentavos: 92500,
    });
    expect(texto).toContain("Recebimento parcial");
    expect(texto).toContain("Saldo em aberto");
  });
});

describe("resumoAno", () => {
  it("soma previsto, recebido e aberto do ano", () => {
    const lista = gerarCompetencias(contrato);
    const pagamentos = {
      [lista[0].chave]: {
        recebidoCentavos: 185000,
        forma: "Pix",
        data: "2026-01-10",
        reciboNumero: 1,
      },
      [lista[1].chave]: {
        recebidoCentavos: 92500,
        forma: "Pix",
        data: "2026-02-10",
        reciboNumero: 2,
      },
    };
    const resumo = resumoAno(lista, pagamentos, "2026");
    expect(resumo.recebidoCentavos).toBe(277500);
    expect(resumo.previstoCentavos).toBe(6 * 185000 + 6 * 195000);
    expect(resumo.emAbertoCentavos).toBe(resumo.previstoCentavos - 277500);
  });
});
