import "@fontsource/besley/600.css";
import "@fontsource/besley/700.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "./styles/base.css";
import "./styles/landing.css";
import "./styles/app.css";
import "./styles/overlay.css";
import { ligarLoja, loja, t } from "./loja";
import { $, toast } from "./ui/dom";
import { renderApp } from "./views/app";
import { renderLanding } from "./views/landing";

const raiz = $("#raiz");
const noApp = () => location.hash === "#app";
let telaApp = noApp();

function render() {
  const { title, description } = t().meta;
  document.documentElement.lang = loja.idioma === "pt" ? "pt-BR" : loja.idioma;
  document.title = title;
  $<HTMLMetaElement>('meta[name="description"]').content = description;
  (telaApp ? renderApp : renderLanding)(raiz);
}

window.addEventListener("hashchange", () => {
  // "#top" dentro do app volta à apresentação; âncoras na landing só rolam.
  if (noApp() === telaApp) return;
  telaApp = noApp();
  render();
  const alvo = document.getElementById(location.hash.slice(1));
  if (alvo) alvo.scrollIntoView();
  else window.scrollTo(0, 0);
});

ligarLoja(render, () => toast(t().toast.saveFail));
render();
if (loja.corrompido) toast(t().toast.corrupt);
