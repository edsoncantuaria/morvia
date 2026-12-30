import { loja, salvar, t } from "../loja";
import { toast } from "../ui/dom";
import { abrirModal, campo, faltando, valorCampo } from "../ui/modal";

export function abrirNovoImovel(depois?: () => void) {
  const f = t().form;
  abrirModal({
    titulo: f.propertyTitle,
    apoio: f.propertyHelp,
    confirmar: f.saveProperty,
    corpo:
      campo({ id: "f-nome", rotulo: f.name, dica: f.nameHint }) +
      campo({ id: "f-endereco", rotulo: f.address, dica: f.addressHint }) +
      campo({ id: "f-cidade", rotulo: f.city, dica: f.cityHint }),
    aoConfirmar() {
      if (faltando("f-nome", "f-endereco", "f-cidade")) return false;
      const nome = valorCampo("f-nome");
      const id = `im-${crypto.randomUUID()}`;
      loja.estado.imoveis.push({
        id,
        nome,
        endereco: valorCampo("f-endereco"),
        cidade: valorCampo("f-cidade"),
      });
      loja.imovelAtivo = id;
      salvar();
      toast(t().toast.property(nome));
      if (!depois) return true;
      // O próximo modal substitui este; por isso ele não se fecha sozinho.
      depois();
      return false;
    },
  });
}
