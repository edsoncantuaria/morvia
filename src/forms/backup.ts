import { estadoVazio, hashBackup, normalizarEstado } from "../estado";
import { loja, substituirEstado, t } from "../loja";
import { esc, toast } from "../ui/dom";
import { abrirModal } from "../ui/modal";

export function exportarBackup() {
  const blob = new Blob([JSON.stringify(loja.estado, null, 2)], {
    type: "application/json",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "morvia-ledger.json";
  link.click();
  URL.revokeObjectURL(link.href);
  toast(t().toast.exported(hashBackup(loja.estado)));
}

async function lerArquivo(arquivo: File) {
  try {
    return normalizarEstado(JSON.parse(await arquivo.text()));
  } catch (erro) {
    if (erro instanceof SyntaxError) return null;
    throw erro;
  }
}

export async function previaImportacao(arquivo: File) {
  const novo = await lerArquivo(arquivo);
  if (!novo) return toast(t().toast.badFile);
  const f = t().form;
  const linhas = [
    [f.countProperties, novo.imoveis.length],
    [f.countContracts, novo.contratos.length],
    [f.countReceipts, novo.recibos.length],
    [f.hash, hashBackup(novo)],
  ]
    .map(
      ([k, v]) =>
        `<div><dt>${esc(String(k))}</dt><dd class="num">${esc(String(v))}</dd></div>`,
    )
    .join("");
  abrirModal({
    titulo: f.importTitle,
    apoio: f.importHelp,
    confirmar: f.confirmImport,
    corpo: `<dl class="previa">${linhas}</dl>`,
    aoConfirmar() {
      substituirEstado(novo);
      toast(t().toast.imported);
    },
  });
}

export function confirmarApagar() {
  const f = t().form;
  abrirModal({
    titulo: f.eraseTitle,
    apoio: f.eraseHelp,
    confirmar: f.confirmErase,
    perigo: true,
    corpo: "",
    aoConfirmar() {
      substituirEstado(estadoVazio());
      toast(t().toast.erased);
    },
  });
}
