/*
 * Ajustes do site que dependem de publicação.
 *
 * Linux: enquanto `repositorioApt` estiver vazio, a página mostra "Beta fechado" e nenhum
 * comando. Quando o repositório APT for publicado (por exemplo, num GitHub Pages público), ponha
 * aqui o endereço exato que o `make-apt-repo.sh` recebeu (sem barra no fim). Os comandos da
 * página passam a usá-lo, os mesmos da página do pacote (linux/packaging/pagina/index.html).
 *
 *   repositorioApt: "https://SEU-USUARIO.github.io/orla-apt"
 *
 * `pacoteDeb` é opcional: o link direto do .deb, para quem não quer o repositório.
 */
export const LINUX = {
  repositorioApt: "https://tony-junior012.github.io/orla-apt",
  pacoteDeb: { url: "https://tony-junior012.github.io/orla-apt/pool/main/o/orla/orla_0.0.6~fase6_amd64.deb", tamanho: "14,5 MB" },
};

/* Repositório público das releases do macOS. */
export const RELEASES = {
  repositorio: "tony-junior012/orla-beta",
  /* Resolvido a partir deste arquivo, para funcionar em qualquer página e subpasta. */
  dados: new URL("../data/releases.json", import.meta.url).href,
};
