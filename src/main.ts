import "@fontsource/besley/500.css";
import "@fontsource/besley/700.css";
import "@fontsource/besley/800.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "@fontsource/figtree/800.css";
import "./style.css";
import { createMorph } from "morphicons/dom";
import {
  formatarReais,
  gerarCompetencias,
  metadeDoSaldo,
  parseReais,
  resumoAno,
  rotuloMes,
  saldoCentavos,
  somarMeses,
  statusCompetencia,
  textoRecibo,
  valorPorExtenso,
  type Competencia,
  type Contrato,
  type Imovel,
  type Pagamento,
} from "./core";

interface Estado {
  locador: string;
  imoveis: Imovel[];
  contratos: Contrato[];
  pagamentos: Record<string, Pagamento>;
  proximoRecibo: number;
}

const CHAVE = "morvia-v1";
const FORMAS = [
  "Pix",
  "Transferência",
  "Dinheiro",
  "Boleto do banco do inquilino",
];
const ROTULOS_REAJUSTE = [
  "reajuste anual combinado",
  "renovação do contrato",
  "acordo entre as partes",
];

function hojeISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function mesAtual(): string {
  return hojeISO().slice(0, 7);
}

function estadoDemo(): Estado {
  const inicio = somarMeses(mesAtual(), -5);
  const imoveis: Imovel[] = [
    {
      id: "im-402",
      nome: "Apartamento 402",
      endereco: "Rua das Palmeiras, 120",
      cidade: "Campinas/SP",
    },
    {
      id: "im-casa",
      nome: "Casa da Vila",
      endereco: "Travessa do Comércio, 45",
      cidade: "Campinas/SP",
    },
  ];
  const contratos: Contrato[] = [
    {
      id: "ct-402",
      imovelId: "im-402",
      inquilino: "Marina Duarte (fictícia)",
      valorCentavos: 185000,
      diaVencimento: 10,
      inicio,
      meses: 12,
      reajustes: [],
    },
    {
      id: "ct-casa",
      imovelId: "im-casa",
      inquilino: "Paulo Serra (fictício)",
      valorCentavos: 240000,
      diaVencimento: 5,
      inicio,
      meses: 12,
      reajustes: [],
    },
  ];
  const pagamentos: Record<string, Pagamento> = {};
  let numero = 1;
  for (const contrato of contratos) {
    for (const comp of gerarCompetencias(contrato)) {
      if (comp.anoMes < somarMeses(mesAtual(), -1)) {
        pagamentos[comp.chave] = {
          recebidoCentavos: comp.valorCentavos,
          forma: "Pix",
          data: comp.vencimento,
          reciboNumero: numero++,
        };
      }
    }
  }
  // Mês passado do 402: metade recebida, para o saldo aparecer na demo.
  const parcial = gerarCompetencias(contratos[0]).find(
    (c) => c.anoMes === somarMeses(mesAtual(), -1),
  );
  if (parcial) {
    pagamentos[parcial.chave] = {
      recebidoCentavos: metadeDoSaldo(parcial.valorCentavos),
      forma: "Pix",
      data: parcial.vencimento,
      reciboNumero: numero++,
    };
  }
  return {
    locador: "Carlos Menezes (fictício)",
    imoveis,
    contratos,
    pagamentos,
    proximoRecibo: numero,
  };
}

function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) return JSON.parse(bruto) as Estado;
  } catch {
    /* armazenamento indisponível: segue com a demo */
  }
  return estadoDemo();
}

let estado = carregar();
let imovelAtivo = estado.imoveis[0]?.id ?? "";
let competenciaSelecionada: string | null = null;

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    /* idem */
  }
}

const $ = <T extends HTMLElement>(sel: string) =>
  document.querySelector<T>(sel)!;
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

function toast(mensagem: string) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = mensagem;
  $("#toast-raiz").append(el);
  setTimeout(() => el.remove(), 4200);
}

/* ---------------- combobox próprio ---------------- */
interface OpcaoCombo {
  valor: string;
  rotulo: string;
  detalhe?: string;
}

function criarCombo(
  raiz: HTMLElement,
  opcoes: OpcaoCombo[],
  valorAtual: string,
  rotuloAcessivel: string,
  aoEscolher: (valor: string) => void,
) {
  raiz.innerHTML = "";
  raiz.classList.add("combo");
  const atual = opcoes.find((o) => o.valor === valorAtual) ?? opcoes[0];
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "combo-botao";
  botao.setAttribute("aria-haspopup", "listbox");
  botao.setAttribute("aria-expanded", "false");
  botao.setAttribute("aria-label", rotuloAcessivel);
  /* Chevron de estado (fechado/aberto) com morph de mola na cor do sistema. */
  const chevronFechado = "M6 9l6 6 6-6";
  const chevronAberto = "M6 15l6-6 6 6";
  botao.innerHTML = `<span>${esc(atual?.rotulo ?? "—")}</span><span class="combo-seta" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${chevronFechado}"/></svg></span>`;
  const morphChevron = createMorph(
    botao.querySelector("path") as SVGPathElement,
    chevronFechado,
    { reducedMotion: "user", strokeWidth: 2 },
  );
  const lista = document.createElement("ul");
  lista.className = "combo-lista";
  lista.setAttribute("role", "listbox");
  lista.hidden = true;
  for (const opcao of opcoes) {
    const item = document.createElement("li");
    item.className =
      "combo-opcao" + (opcao.valor === valorAtual ? " ativa" : "");
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(opcao.valor === valorAtual));
    item.tabIndex = 0;
    item.innerHTML = `${esc(opcao.rotulo)}${opcao.detalhe ? `<small>${esc(opcao.detalhe)}</small>` : ""}`;
    const escolher = () => {
      fechar();
      aoEscolher(opcao.valor);
    };
    item.addEventListener("click", escolher);
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        escolher();
      }
      if (e.key === "Escape") {
        fechar();
        botao.focus();
      }
    });
    lista.append(item);
  }
  const fechar = () => {
    lista.hidden = true;
    raiz.classList.remove("aberto");
    botao.setAttribute("aria-expanded", "false");
    morphChevron.morphTo(chevronFechado);
    document.removeEventListener("click", fora);
  };
  const fora = (e: MouseEvent) => {
    if (!raiz.contains(e.target as Node)) fechar();
  };
  botao.addEventListener("click", () => {
    const abrir = lista.hidden;
    lista.hidden = !abrir;
    raiz.classList.toggle("aberto", abrir);
    botao.setAttribute("aria-expanded", String(abrir));
    morphChevron.morphTo(abrir ? chevronAberto : chevronFechado);
    if (abrir) document.addEventListener("click", fora);
  });
  raiz.append(botao, lista);
  return {
    valor: () => atual?.valor ?? "",
  };
}

/* ---------------- modal ---------------- */
function abrirModal(
  titulo: string,
  apoio: string,
  corpoHTML: string,
): HTMLElement {
  const raiz = $("#modal-raiz");
  raiz.innerHTML = `
    <div class="modal-fundo">
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
        <h3>${esc(titulo)}</h3>
        <p class="modal-apoio">${esc(apoio)}</p>
        ${corpoHTML}
      </div>
    </div>`;
  const fundo = raiz.querySelector<HTMLElement>(".modal-fundo")!;
  fundo.addEventListener("click", (e) => {
    if (e.target === fundo) fecharModal();
  });
  document.addEventListener("keydown", escFecha);
  const primeiro = raiz.querySelector<HTMLElement>(
    "input, .combo-botao, .opcao-valor",
  );
  primeiro?.focus();
  return raiz.querySelector<HTMLElement>(".modal")!;
}
function escFecha(e: KeyboardEvent) {
  if (e.key === "Escape") fecharModal();
}
function fecharModal() {
  $("#modal-raiz").innerHTML = "";
  document.removeEventListener("keydown", escFecha);
}

function campo(id: string, rotulo: string, valor = "", dica = ""): string {
  return `<div class="campo">
    <label for="${id}">${esc(rotulo)}</label>
    <input id="${id}" value="${esc(valor)}" ${dica ? `placeholder="${esc(dica)}"` : ""} autocomplete="off" />
    <span class="erro" id="${id}-erro" hidden></span>
  </div>`;
}
function erroCampo(id: string, mensagem: string) {
  const el = document.getElementById(`${id}-erro`);
  if (el) {
    el.textContent = mensagem;
    el.hidden = false;
  }
}
function valorCampo(id: string): string {
  return (document.getElementById(id) as HTMLInputElement)?.value.trim() ?? "";
}
function acoesModal(rotuloConfirmar: string): string {
  return `<div class="modal-acoes">
    <button class="botao botao-claro" type="button" id="modal-cancelar">Cancelar</button>
    <button class="botao botao-primario" type="submit" id="modal-confirmar">${esc(rotuloConfirmar)}</button>
  </div>`;
}
function ligarCancelar() {
  $("#modal-cancelar").addEventListener("click", fecharModal);
}

/* ---------------- render ---------------- */
function contratoDoImovel(imovelId: string): Contrato | undefined {
  return estado.contratos.find((c) => c.imovelId === imovelId);
}
function todasCompetencias(): Competencia[] {
  return estado.contratos.flatMap(gerarCompetencias);
}

const ROTULO_STATUS: Record<string, string> = {
  recebido: "Recebido",
  parcial: "Parcial",
  atrasado: "Atrasado",
  aberto: "Em aberto",
};

function render() {
  $("#locador-nome").textContent = estado.locador;
  const hoje = hojeISO();
  const ano = hoje.slice(0, 4);
  const resumo = resumoAno(todasCompetencias(), estado.pagamentos, ano);
  const doMes = todasCompetencias().filter((c) => c.anoMes === mesAtual());
  const previstoMes = doMes.reduce((s, c) => s + c.valorCentavos, 0);
  const recebidoMes = doMes.reduce(
    (s, c) =>
      s +
      Math.min(
        estado.pagamentos[c.chave]?.recebidoCentavos ?? 0,
        c.valorCentavos,
      ),
    0,
  );
  $("#resumo").innerHTML = `
    <div class="resumo-cartao"><small>A receber em ${esc(rotuloMes(mesAtual()).split(" de ")[0])}</small><strong>${formatarReais(previstoMes)}</strong></div>
    <div class="resumo-cartao"><small>Recebido no mês</small><strong class="tom-verde">${formatarReais(recebidoMes)}</strong></div>
    <div class="resumo-cartao"><small>Em aberto em ${ano}</small><strong class="tom-coral">${formatarReais(resumo.emAbertoCentavos)}</strong></div>
    <div class="resumo-cartao"><small>Recebido em ${ano}</small><strong>${formatarReais(resumo.recebidoCentavos)}</strong></div>`;

  criarCombo(
    $("#seletor-imovel"),
    estado.imoveis.map((i) => ({
      valor: i.id,
      rotulo: i.nome,
      detalhe: `${i.endereco} · ${i.cidade}`,
    })),
    imovelAtivo,
    "Escolher imóvel",
    (valor) => {
      imovelAtivo = valor;
      competenciaSelecionada = null;
      render();
    },
  );

  const contrato = contratoDoImovel(imovelAtivo);
  const lista = $("#competencias");
  if (!contrato) {
    $("#contrato-linha").innerHTML =
      "Sem contrato ainda. Use <strong>+ Contrato</strong> para gerar as competências.";
    lista.innerHTML = `<li class="vazio">Nenhuma competência por aqui.</li>`;
    renderRecibo(null);
    return;
  }
  const imovel = estado.imoveis.find((i) => i.id === contrato.imovelId)!;
  $("#contrato-linha").innerHTML =
    `<strong>${esc(contrato.inquilino)}</strong> · ${formatarReais(contrato.valorCentavos)}/mês · ` +
    `vencimento dia ${contrato.diaVencimento} · ${esc(imovel.endereco)}, ${esc(imovel.cidade)}`;

  const competencias = gerarCompetencias(contrato);
  lista.innerHTML = competencias
    .map((comp) => {
      const pagamento = estado.pagamentos[comp.chave];
      const status = statusCompetencia(comp, pagamento, hoje);
      const saldo = saldoCentavos(comp, pagamento);
      const detalhe =
        status === "parcial"
          ? `recebido ${formatarReais(pagamento!.recebidoCentavos)} · saldo ${formatarReais(saldo)}`
          : `vencimento ${comp.vencimento.split("-").reverse().join("/")}`;
      return `<li class="competencia ${comp.chave === competenciaSelecionada ? "selecionada" : ""}">
      <span class="fechadura" aria-hidden="true">${comp.anoMes.slice(5)}</span>
      <div><h3>${esc(comp.rotulo)}</h3><p>${esc(detalhe)}</p></div>
      <div class="competencia-valor">
        <strong>${formatarReais(comp.valorCentavos)}</strong>
        <span class="selo selo-${status}">${ROTULO_STATUS[status]}</span>
        <span class="competencia-acoes">
          ${saldo > 0 ? `<button class="botao botao-pequeno" data-receber="${esc(comp.chave)}" type="button">Receber</button>` : ""}
          ${pagamento ? `<button class="botao botao-pequeno" data-recibo="${esc(comp.chave)}" type="button">Recibo</button>` : ""}
        </span>
      </div>
    </li>`;
    })
    .join("");

  lista
    .querySelectorAll<HTMLButtonElement>("[data-receber]")
    .forEach((b) =>
      b.addEventListener("click", () => abrirReceber(b.dataset.receber!)),
    );
  lista.querySelectorAll<HTMLButtonElement>("[data-recibo]").forEach((b) =>
    b.addEventListener("click", () => {
      competenciaSelecionada = b.dataset.recibo!;
      render();
      $("#recibo-area").scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }),
  );

  const selecionada =
    competencias.find((c) => c.chave === competenciaSelecionada) ??
    [...competencias].reverse().find((c) => estado.pagamentos[c.chave]) ??
    null;
  renderRecibo(selecionada);
}

function renderRecibo(comp: Competencia | null) {
  const area = $("#recibo-area");
  const pagamento = comp ? estado.pagamentos[comp.chave] : undefined;
  if (!comp || !pagamento) {
    area.innerHTML = `<div class="recibo-vazio">
      <span class="fechadura" aria-hidden="true">§</span>
      <p><strong>Nenhum recibo selecionado.</strong></p>
      <p>Marque um recebimento ou toque em Recibo numa competência paga.</p>
    </div>`;
    return;
  }
  const contrato = estado.contratos.find((c) => c.id === comp.contratoId)!;
  const imovel = estado.imoveis.find((i) => i.id === contrato.imovelId)!;
  const saldo = saldoCentavos(comp, pagamento);
  const texto = textoRecibo({
    numero: pagamento.reciboNumero,
    locador: estado.locador,
    inquilino: contrato.inquilino,
    imovel: imovel.nome,
    endereco: imovel.endereco,
    cidade: imovel.cidade,
    competenciaRotulo: comp.rotulo,
    valorCentavos: pagamento.recebidoCentavos,
    forma: pagamento.forma,
    data: pagamento.data,
    parcial: saldo > 0,
    saldoCentavos: saldo,
  });
  area.innerHTML = `
    <article class="recibo-folha" id="recibo-folha">
      <div class="recibo-topo"><h3>Recibo de aluguel</h3><span class="recibo-numero">nº ${String(pagamento.reciboNumero).padStart(3, "0")}</span></div>
      <p class="recibo-valor">${formatarReais(pagamento.recebidoCentavos)}</p>
      <p class="recibo-extenso">${esc(valorPorExtenso(pagamento.recebidoCentavos))}</p>
      <p class="recibo-texto">${esc(texto.split("\n").slice(1).join("\n"))}</p>
      <p class="recibo-assinatura">${esc(estado.locador)} · locador</p>
    </article>
    <div class="recibo-acoes">
      <button class="botao botao-primario" id="btn-imprimir" type="button">Imprimir / PDF</button>
      <button class="botao botao-claro" id="btn-copiar" type="button">Copiar texto</button>
    </div>`;
  $("#btn-imprimir").addEventListener("click", () => window.print());
  $("#btn-copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(texto);
      toast("Texto do recibo copiado.");
    } catch {
      toast("Não foi possível copiar neste navegador.");
    }
  });
}

/* ---------------- ações ---------------- */
function abrirReceber(chave: string) {
  const comp = todasCompetencias().find((c) => c.chave === chave)!;
  const contrato = estado.contratos.find((c) => c.id === comp.contratoId)!;
  const saldo = saldoCentavos(comp, estado.pagamentos[chave]);
  let modo: "integral" | "metade" | "parcial" = "integral";
  let forma = "Pix";
  const modal = abrirModal(
    `Receber ${comp.rotulo}`,
    `${contrato.inquilino} · saldo de ${formatarReais(saldo)}`,
    `<form id="form-receber">
      <div class="opcoes-valor" role="group" aria-label="Quanto foi recebido">
        <button type="button" class="opcao-valor ativa" data-modo="integral"><small>Integral</small><strong>${formatarReais(saldo)}</strong></button>
        <button type="button" class="opcao-valor" data-modo="metade"><small>Metade</small><strong>${formatarReais(metadeDoSaldo(saldo))}</strong></button>
        <button type="button" class="opcao-valor" data-modo="parcial"><small>Outro valor</small><strong>parcial</strong></button>
      </div>
      <div id="campo-parcial" hidden>${campo("f-valor", "Valor recebido (R$)", "", "Ex.: 700,00")}</div>
      <div class="campo"><label>Forma de recebimento</label><div id="combo-forma"></div></div>
      ${campo("f-data", "Data do recebimento", hojeISO().split("-").reverse().join("/"), "dd/mm/aaaa")}
      ${acoesModal("Registrar recebimento")}
    </form>`,
  );
  criarCombo(
    modal.querySelector("#combo-forma")!,
    FORMAS.map((f) => ({ valor: f, rotulo: f })),
    forma,
    "Forma de recebimento",
    (v) => {
      forma = v;
    },
  );
  modal.querySelectorAll<HTMLButtonElement>(".opcao-valor").forEach((b) =>
    b.addEventListener("click", () => {
      modo = b.dataset.modo as typeof modo;
      modal
        .querySelectorAll(".opcao-valor")
        .forEach((x) => x.classList.toggle("ativa", x === b));
      (modal.querySelector("#campo-parcial") as HTMLElement).hidden =
        modo !== "parcial";
    }),
  );
  ligarCancelar();
  modal.querySelector("#form-receber")!.addEventListener("submit", (e) => {
    e.preventDefault();
    let valor = saldo;
    if (modo === "metade") valor = metadeDoSaldo(saldo);
    if (modo === "parcial") {
      const parsed = parseReais(valorCampo("f-valor"));
      if (!parsed || parsed > saldo) {
        erroCampo(
          "f-valor",
          `Informe um valor entre R$ 0,01 e ${formatarReais(saldo)}.`,
        );
        return;
      }
      valor = parsed;
    }
    const dataBr = valorCampo("f-data");
    const m = dataBr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) {
      erroCampo("f-data", "Use o formato dd/mm/aaaa.");
      return;
    }
    const anterior = estado.pagamentos[chave];
    estado.pagamentos[chave] = {
      recebidoCentavos: (anterior?.recebidoCentavos ?? 0) + valor,
      forma,
      data: `${m[3]}-${m[2]}-${m[1]}`,
      reciboNumero: estado.proximoRecibo++,
    };
    competenciaSelecionada = chave;
    salvar();
    fecharModal();
    render();
    toast(
      valor >= saldo
        ? `Competência de ${comp.rotulo} quitada. Recibo emitido.`
        : `Recebimento parcial registrado. Saldo de ${formatarReais(saldo - valor)}.`,
    );
  });
}

function abrirNovoImovel() {
  const modal = abrirModal(
    "Novo imóvel",
    "Nome curto, endereço e cidade — é o que sai no recibo.",
    `<form id="form-imovel">
      ${campo("f-nome", "Nome do imóvel", "", "Ex.: Apartamento 402")}
      ${campo("f-endereco", "Endereço", "", "Rua, número")}
      ${campo("f-cidade", "Cidade/UF", "", "Ex.: Campinas/SP")}
      ${acoesModal("Cadastrar imóvel")}
    </form>`,
  );
  ligarCancelar();
  modal.querySelector("#form-imovel")!.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = valorCampo("f-nome");
    const endereco = valorCampo("f-endereco");
    const cidade = valorCampo("f-cidade");
    if (!nome) return erroCampo("f-nome", "Informe um nome para o imóvel.");
    if (!endereco) return erroCampo("f-endereco", "Informe o endereço.");
    if (!cidade) return erroCampo("f-cidade", "Informe a cidade/UF.");
    const id = `im-${Date.now()}`;
    estado.imoveis.push({ id, nome, endereco, cidade });
    imovelAtivo = id;
    competenciaSelecionada = null;
    salvar();
    fecharModal();
    render();
    toast(`Imóvel ${nome} cadastrado. Agora o contrato gera as competências.`);
  });
}

function abrirNovoContrato() {
  if (!estado.imoveis.length) {
    toast("Cadastre um imóvel antes do contrato.");
    return;
  }
  let imovelId = imovelAtivo;
  const modal = abrirModal(
    "Novo contrato",
    "As competências são geradas a partir da primeira, mês a mês.",
    `<form id="form-contrato">
      <div class="campo"><label>Imóvel</label><div id="combo-imovel"></div></div>
      ${campo("f-inquilino", "Inquilino", "", "Nome completo")}
      <div class="campo-duplo">
        ${campo("f-valor", "Aluguel mensal (R$)", "", "Ex.: 1.850,00")}
        ${campo("f-dia", "Dia do vencimento", "10", "1 a 31")}
      </div>
      <div class="campo-duplo">
        ${campo("f-inicio", "Primeira competência", mesAtual().split("-").reverse().join("/"), "mm/aaaa")}
        ${campo("f-meses", "Quantidade de meses", "12", "Ex.: 12")}
      </div>
      ${acoesModal("Gerar competências")}
    </form>`,
  );
  criarCombo(
    modal.querySelector("#combo-imovel")!,
    estado.imoveis.map((i) => ({
      valor: i.id,
      rotulo: i.nome,
      detalhe: i.endereco,
    })),
    imovelId,
    "Imóvel do contrato",
    (v) => {
      imovelId = v;
    },
  );
  ligarCancelar();
  modal.querySelector("#form-contrato")!.addEventListener("submit", (e) => {
    e.preventDefault();
    const inquilino = valorCampo("f-inquilino");
    const valor = parseReais(valorCampo("f-valor"));
    const dia = Number(valorCampo("f-dia"));
    const meses = Number(valorCampo("f-meses"));
    const inicioBr = valorCampo("f-inicio").match(/^(\d{2})\/(\d{4})$/);
    if (!inquilino) return erroCampo("f-inquilino", "Informe o inquilino.");
    if (!valor)
      return erroCampo("f-valor", "Informe o valor mensal, ex.: 1.850,00.");
    if (!Number.isInteger(dia) || dia < 1 || dia > 31)
      return erroCampo("f-dia", "Dia entre 1 e 31.");
    if (!inicioBr) return erroCampo("f-inicio", "Use mm/aaaa.");
    if (!Number.isInteger(meses) || meses < 1 || meses > 60)
      return erroCampo("f-meses", "Entre 1 e 60 meses.");
    estado.contratos = estado.contratos.filter((c) => c.imovelId !== imovelId);
    estado.contratos.push({
      id: `ct-${Date.now()}`,
      imovelId,
      inquilino,
      valorCentavos: valor,
      diaVencimento: dia,
      inicio: `${inicioBr[2]}-${inicioBr[1]}`,
      meses,
      reajustes: [],
    });
    imovelAtivo = imovelId;
    competenciaSelecionada = null;
    salvar();
    fecharModal();
    render();
    toast(`${meses} competências geradas para ${inquilino}.`);
  });
}

function abrirReajuste() {
  const contrato = contratoDoImovel(imovelAtivo);
  if (!contrato) {
    toast("Este imóvel ainda não tem contrato.");
    return;
  }
  let rotulo = ROTULOS_REAJUSTE[0];
  const proxima = somarMeses(mesAtual(), 1);
  const modal = abrirModal(
    "Reajustar aluguel",
    "Sem cálculo de índice: informe o novo valor e a partir de qual competência ele vale.",
    `<form id="form-reajuste">
      <div class="campo-duplo">
        ${campo("f-novo-valor", "Novo valor mensal (R$)", "", "Ex.: 1.950,00")}
        ${campo("f-desde", "A partir de", proxima.split("-").reverse().join("/"), "mm/aaaa")}
      </div>
      <div class="campo"><label>Motivo registrado</label><div id="combo-rotulo"></div></div>
      ${acoesModal("Registrar reajuste")}
    </form>`,
  );
  criarCombo(
    modal.querySelector("#combo-rotulo")!,
    ROTULOS_REAJUSTE.map((r) => ({ valor: r, rotulo: r })),
    rotulo,
    "Motivo do reajuste",
    (v) => {
      rotulo = v;
    },
  );
  ligarCancelar();
  modal.querySelector("#form-reajuste")!.addEventListener("submit", (e) => {
    e.preventDefault();
    const valor = parseReais(valorCampo("f-novo-valor"));
    const desdeBr = valorCampo("f-desde").match(/^(\d{2})\/(\d{4})$/);
    if (!valor)
      return erroCampo("f-novo-valor", "Informe o novo valor, ex.: 1.950,00.");
    if (!desdeBr) return erroCampo("f-desde", "Use mm/aaaa.");
    const desde = `${desdeBr[2]}-${desdeBr[1]}`;
    contrato.reajustes.push({ desde, valorCentavos: valor, rotulo });
    salvar();
    fecharModal();
    render();
    toast(
      `Reajuste registrado: ${formatarReais(valor)} a partir de ${rotuloMes(desde)} (${rotulo}).`,
    );
  });
}

/* ---------------- topo da caderneta ---------------- */
$("#btn-novo-imovel").addEventListener("click", abrirNovoImovel);
$("#btn-novo-contrato").addEventListener("click", abrirNovoContrato);
$("#btn-reajuste").addEventListener("click", abrirReajuste);
$("#btn-demo").addEventListener("click", () => {
  estado = estadoDemo();
  imovelAtivo = estado.imoveis[0].id;
  competenciaSelecionada = null;
  salvar();
  render();
  toast("Demonstração restaurada com dados fictícios.");
});
$("#btn-exportar").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(estado, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "morvia-caderneta.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Cópia da caderneta exportada em JSON.");
});
$("#btn-importar").addEventListener("click", () =>
  $("#input-importar").click(),
);
$("#input-importar").addEventListener("change", async (e) => {
  const arquivo = (e.target as HTMLInputElement).files?.[0];
  if (!arquivo) return;
  try {
    const dados = JSON.parse(await arquivo.text()) as Estado;
    if (!Array.isArray(dados.imoveis) || !Array.isArray(dados.contratos))
      throw new Error("formato");
    estado = dados;
    imovelAtivo = estado.imoveis[0]?.id ?? "";
    competenciaSelecionada = null;
    salvar();
    render();
    toast("Caderneta importada.");
  } catch {
    toast("Arquivo inválido: esperado um JSON exportado pela Morvia.");
  }
});

/* popover ⓘ */
document
  .querySelectorAll<HTMLButtonElement>("[data-popover]")
  .forEach((botao) => {
    botao.addEventListener("click", () => {
      document.querySelector(".popover")?.remove();
      const pop = document.createElement("div");
      pop.className = "popover";
      pop.textContent = botao.dataset.popover!;
      document.body.append(pop);
      const r = botao.getBoundingClientRect();
      pop.style.left = `${Math.min(r.left, window.innerWidth - 320)}px`;
      pop.style.top = `${r.bottom + window.scrollY + 8}px`;
      const fechar = (e: MouseEvent) => {
        if (!pop.contains(e.target as Node) && e.target !== botao) {
          pop.remove();
          document.removeEventListener("click", fechar);
        }
      };
      setTimeout(() => document.addEventListener("click", fechar), 0);
    });
  });

render();
