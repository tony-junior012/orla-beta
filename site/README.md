# Site do Orla

Site estático: HTML, CSS e JavaScript sem etapa de build. Qualquer hospedagem de arquivos estáticos serve (GitHub Pages, Cloudflare Pages, Netlify, um servidor próprio).

| Página | O que tem |
|---|---|
| `index.html` → `/` | Apresentação, demonstrações animadas da ilha, plataformas, instalação e privacidade |
| `docs/index.html` → `/docs/` | Documentação: uso, funções, configurações, permissões, Linux, privacidade, perguntas, desinstalar |
| `novidades/index.html` → `/novidades/` | Histórico das versões, lido de `data/releases.json` e atualizado pela API pública do GitHub |
| `termos/index.html` → `/termos/` | Termos de uso (cópia de `TERMOS.md`) |
| `404.html` | Página de endereço não encontrado |

Cada página fica numa pasta com `index.html`, então os endereços não têm `.html`: `/docs`, `/docs/` e `/docs/#permissoes` funcionam.

A direção visual e os tokens estão em [`DESIGN.md`](DESIGN.md).

## Ver localmente

```bash
python3 -m http.server 8731 --directory site
```

Abra `http://127.0.0.1:8731`. Abrir os arquivos direto (`file://`) não funciona, porque os módulos JavaScript e o `fetch` dos dados precisam de um servidor.

## Onde está publicado e como se atualiza

O site publicado mora no repositório público [`tony-junior012/orla-beta`](https://github.com/tony-junior012/orla-beta), na pasta `site/`, e sai em **https://tony-junior012.github.io/orla-beta/**. O workflow `.github/workflows/site.yml` de lá (cópia em [`publicar/site.yml`](publicar/site.yml)) publica sozinho quando:

- uma release do `orla-beta` é publicada, editada ou apagada: a página de novidades e o botão de download mostram a versão nova cerca de um minuto depois;
- algo muda em `site/` ou no `TERMOS.md` do `orla-beta`;
- todo dia, como garantia;
- você roda à mão em Actions › Site › Run workflow.

Em cada publicação ele roda `scripts/atualizar-dados.sh`, que gera `data/releases.json` e `data/termos.md` com as releases e os termos daquele momento. Não é preciso commitar esses dados.

Além disso, a página inicial e a de novidades consultam a API pública do GitHub no navegador de quem visita (60 consultas por hora por pessoa) e juntam versões que ainda não estavam no arquivo. Então, mesmo entre uma publicação e outra, uma release nova já aparece.

Para mudar o site, edite `site/` no `orla-beta` e faça push na `main`.

## Linux

O Linux está no primeiro beta. O repositório APT fica em `tony-junior012/orla-apt` (publicado em https://tony-junior012.github.io/orla-apt) e está configurado em `js/config.js`. A aba Linux mostra os comandos do `apt`, o link do `.deb` e o aviso de que é a primeira versão de teste.

A cada versão nova do Linux, troque em `js/config.js` o endereço e o tamanho do `.deb` (o nome do arquivo muda com a versão). Os comandos do APT não mudam. Se `repositorioApt` ficar vazio, a aba esconde os comandos.

## Domínio próprio

Em Settings › Pages do `orla-beta`, preencha Custom domain e configure o DNS como a documentação do GitHub Pages descreve. Nada no site depende do endereço: todos os caminhos são relativos.

## Observações

- `404.html` calcula a raiz do site sozinha (`/orla-beta/` no github.io, `/` num domínio próprio), então aparece com estilo em qualquer endereço errado.
- O botão de download aponta para `releases/latest` e, quando os dados carregam, para o DMG da versão mais recente, com o SHA-256 ao lado.
- Nenhum serviço pago, nenhum rastreador, nenhum cookie. A única requisição externa é a consulta opcional à API pública do GitHub.
- As demonstrações são animações em HTML, CSS e JavaScript (`js/ilha.js` e `js/cenas.js`) com as curvas e medidas do app. Músicas, sessões e avisos mostrados nelas são fictícios, e o rodapé diz isso.
- Com "reduzir movimento" ligado no sistema, as demonstrações mostram um quadro parado e só se mexem quando a pessoa pede.
