/*
 * Releases reais do Orla para macOS.
 * Fonte 1: data/releases.json, gerado por scripts/atualizar-dados.sh (gh api).
 * Fonte 2 (opcional): a API pública do GitHub, para mostrar uma versão publicada depois do último
 * build do site. Sem login e sem dados do visitante; se falhar (limite de 60 pedidos por hora por
 * IP, rede), a página fica com os dados do arquivo.
 */
import { RELEASES } from "./config.js";

export function tamanhoLegivel(bytes) {
  const mb = bytes / (1024 * 1024);
  return mb.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " MB";
}

function daApi(r) {
  return {
    tag: r.tag_name,
    nome: r.name || r.tag_name,
    publicada_em: r.published_at,
    pre_release: r.prerelease,
    url: r.html_url,
    notas: r.body || "",
    arquivos: (r.assets || []).map((a) => ({
      nome: a.name,
      tamanho: a.size,
      url: a.browser_download_url,
      sha256: (a.digest || "").replace(/^sha256:/, ""),
    })),
  };
}

export async function carregarReleases({ usarApi = true } = {}) {
  const resp = await fetch(RELEASES.dados, { cache: "no-cache" });
  if (!resp.ok) throw new Error("dados");
  const base = await resp.json();
  let releases = base.releases;
  let fonte = "arquivo";

  if (usarApi) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const r = await fetch(`https://api.github.com/repos/${RELEASES.repositorio}/releases?per_page=100`, {
        headers: { Accept: "application/vnd.github+json" },
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (r.ok) {
        const api = (await r.json()).filter((x) => !x.draft).map(daApi);
        if (api.length) {
          const conhecidas = new Set(releases.map((x) => x.tag));
          const novas = api.filter((x) => !conhecidas.has(x.tag));
          if (novas.length) {
            releases = [...novas, ...releases].sort((a, b) => b.publicada_em.localeCompare(a.publicada_em));
            fonte = "api";
          }
        }
      }
    } catch { /* fica com o arquivo */ }
  }
  return { releases, fonte, geradoEm: base.gerado_em };
}
