/* Termos de Uso: renderiza data/termos.md (cópia do TERMOS.md do repositório). */
import { markdown } from "./md.js";

const alvo = document.querySelector("[data-termos]");
fetch(new URL("../data/termos.md", import.meta.url), { cache: "no-cache" })
  .then((r) => { if (!r.ok) throw new Error(); return r.text(); })
  .then((md) => {
    // O título vira o h1 da página; o resto vem como está no arquivo.
    const semTitulo = md.replace(/^#\s+.*\n+/, "");
    alvo.innerHTML = markdown(semTitulo, { nivelMinimo: 2 });
  })
  .catch(() => {
    alvo.innerHTML = '<p class="releases-estado" data-tipo="erro">Não foi possível carregar os termos agora. Recarregue a página para tentar de novo.</p>';
  });
