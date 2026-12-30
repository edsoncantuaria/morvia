import { loja, salvar, t } from "../loja";
import { toast } from "../ui/dom";
import { abrirModal, campo, faltando, valorCampo } from "../ui/modal";

export function abrirLocador() {
  const f = t().form;
  const { nome, documento, telefone } = loja.estado.locador;
  abrirModal({
    titulo: f.landlordTitle,
    apoio: f.landlordHelp,
    confirmar: f.save,
    corpo:
      campo({ id: "f-locador", rotulo: f.landlordName, valor: nome }) +
      campo({
        id: "f-locador-doc",
        rotulo: f.landlordDoc,
        mascara: "documento",
        valor: documento,
      }) +
      campo({
        id: "f-locador-tel",
        rotulo: f.landlordPhone,
        mascara: "telefone",
        modo: "tel",
        valor: telefone,
      }),
    aoConfirmar() {
      if (faltando("f-locador")) return false;
      loja.estado.locador = {
        nome: valorCampo("f-locador"),
        documento: valorCampo("f-locador-doc"),
        telefone: valorCampo("f-locador-tel"),
      };
      salvar();
      toast(t().toast.landlord);
    },
  });
}
