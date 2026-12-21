#!/usr/bin/env bash
# Gera os dados estáticos do site a partir das fontes reais:
#   data/releases.json  ← releases públicas de tony-junior012/orla-beta (gh api)
#   data/termos.md      ← TERMOS.md da raiz do repositório
#
# Uso (da raiz do repositório ou de qualquer lugar):
#   site/scripts/atualizar-dados.sh
#
# Precisa do `gh` com login e do `jq`. Não envia nada: só lê a API pública do GitHub.
set -euo pipefail

SITE="$(cd "$(dirname "$0")/.." && pwd)"
RAIZ="$(cd "$SITE/.." && pwd)"
REPO="tony-junior012/orla-beta"

gh api "repos/$REPO/releases" --paginate \
  | jq -s --arg repo "$REPO" --arg gerado "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '
      {
        repositorio: $repo,
        gerado_em: $gerado,
        releases: [ add[]
          | select(.draft | not)
          | {
              tag: .tag_name,
              nome: .name,
              publicada_em: .published_at,
              pre_release: .prerelease,
              url: .html_url,
              notas: (.body // ""),
              arquivos: [ .assets[] | {
                nome: .name,
                tamanho: .size,
                url: .browser_download_url,
                sha256: ((.digest // "") | sub("^sha256:"; ""))
              } ]
            }
        ] | sort_by(.publicada_em) | reverse
      }' > "$SITE/data/releases.json.tmp"

mv "$SITE/data/releases.json.tmp" "$SITE/data/releases.json"
cp "$RAIZ/TERMOS.md" "$SITE/data/termos.md"

# Pendrive exFAT: o macOS cria arquivos AppleDouble (._*) ao lado dos que mudaram.
find "$SITE" -name '._*' -type f -delete 2>/dev/null || true

echo "releases: $(jq '.releases | length' "$SITE/data/releases.json") ($(jq -r '.releases[0].tag' "$SITE/data/releases.json") é a mais recente)"
