/* Linha do tempo das releases reais (data/releases.json + API pública do GitHub). */
import { carregarReleases, tamanhoLegivel } from "./releases.js";
import { markdown } from "./md.js";

const lista = document.querySelector("[data-releases]");
const estado = document.querySelector("[data-releases-estado]");

// Trechos que se repetem em toda release (autoria, como atualizar, hashes, aviso de notarização):
// a página mostra os arquivos e os hashes à parte, e o resto está nas Instruções de instalação.
const REPETIDOS = [
  /^\*\*Criado por /,
  /^\*\*Como atualizar/,
  /^\*\*Como instalar/,
  /^Ao instalar, você aceita/,
  /^SHA-256 /,
  /^O app não é notarizado/,
];

function limparNotas(texto) {
  const blocos = texto.replace(/\r\n?/g, "\n").split(/\n{2,}/);
  return blocos
    .filter((b, i) => !(i === 0 && /^#{1,3}\s/.test(b.trim())))
    .filter((b) => !REPETIDOS.some((re) => re.test(b.trim())))
    .join("\n\n");
}

function dataCurta(iso) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
}

function release(r, i) {
  const versao = r.tag.replace(/^v/, "");
  const antiga = /^NotchFlow/i.test(r.nome);
  const arquivos = r.arquivos
    .filter((a) => !/atualizacao/i.test(a.nome))
    .map((a) => `<span class="arquivo"><a href="${a.url}">${a.nome}</a> <span class="nota">${tamanhoLegivel(a.tamanho)}</span></span>`)
    .join("");
  const notas = markdown(limparNotas(r.notas), { nivelMinimo: 3 });
  return `
    <li class="release" id="v${versao}">
      <div class="release-lado">
        <time datetime="${r.publicada_em}">${dataCurta(r.publicada_em)}</time>
        <span>${r.tag}</span>
      </div>
      <div>
        <h2><a href="${r.url}">${r.nome}</a>${i === 0 ? '<span class="selo-recente">Mais recente</span>' : ""}${antiga ? '<span class="nome-antigo">quando o Orla se chamava NotchFlow</span>' : ""}</h2>
        <div class="release-notas">${notas || "<p>Sem notas nesta versão.</p>"}</div>
        <div class="release-arquivos">${arquivos}<a href="${r.url}">Ver no GitHub</a></div>
      </div>
    </li>`;
}

async function iniciar() {
  try {
    const { releases, fonte, geradoEm } = await carregarReleases({ usarApi: true });
    const publicas = releases;
    if (!publicas.length) {
      estado.textContent = "Ainda não há versões publicadas.";
      return;
    }
    lista.innerHTML = publicas.map(release).join("");
    const quando = new Date(geradoEm).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    estado.textContent = fonte === "api"
      ? `${publicas.length} versões, conferidas agora no GitHub.`
      : `${publicas.length} versões, da primeira beta pública à mais recente. Lista atualizada em ${quando}.`;
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch {
    estado.dataset.tipo = "erro";
    estado.innerHTML = 'Não foi possível carregar a lista agora. Todas as versões estão nas <a href="https://github.com/tony-junior012/orla-beta/releases">releases do GitHub</a>.';
  }
}

iniciar();
