// Caderneta de exemplo, carregada só a pedido a partir do estado vazio.
import { gerarCompetencias, somarMeses, type Contrato } from "./core";
import { estadoVazio, type Estado } from "./estado";

const IMOVEL = {
  id: "im-exemplo",
  nome: "Apartment 12",
  endereco: "Rua das Palmeiras, 120",
  cidade: "Campinas/SP",
};

export function cadernetaExemplo(mesAtual: string): Estado {
  const estado = estadoVazio();
  estado.locador.nome = "Alex Moreira";
  estado.imoveis.push({ ...IMOVEL });
  const contrato: Contrato = {
    id: "ct-exemplo",
    imovelId: IMOVEL.id,
    inquilino: "Jordan Lima",
    inquilinoDoc: "",
    inquilinoTelefone: "",
    valorCentavos: 185000,
    diaVencimento: 10,
    inicio: somarMeses(mesAtual, -3),
    meses: 12,
    reajustes: [],
  };
  estado.contratos.push(contrato);
  const pagos = [185000, 185000, 92500];
  estado.recibos = gerarCompetencias(contrato)
    .slice(0, pagos.length)
    .map((comp, i) => ({
      numero: i + 1,
      chave: comp.chave,
      recebidoCentavos: pagos[i],
      saldoCentavos: comp.valorCentavos - pagos[i],
      forma: "pix",
      data: comp.vencimento,
      locador: estado.locador.nome,
      locadorDoc: "",
      inquilino: contrato.inquilino,
      inquilinoDoc: "",
      imovel: IMOVEL.nome,
      endereco: IMOVEL.endereco,
      cidade: IMOVEL.cidade,
    }));
  estado.proximoRecibo = pagos.length + 1;
  return estado;
}
