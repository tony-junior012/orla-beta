# Site do Orla: direção de design

Leitura: landing e documentação de um app de Mac e Linux, para quem usa o computador o dia todo e
quer ver a ilha funcionando antes de instalar. Linguagem: a noite índigo do ícone do app, com a ilha
preta presa à borda de cima. Dials: ENERGY 2 / RHYTHM 3 / MOTION 3 na página inicial (as demos
são o produto), ENERGY 1 / RHYTHM 1 / MOTION 1 em Documentação e Novidades (leitura).

## Mundo

O nome é a ideia: **orla** é a faixa onde uma coisa encontra a outra. Aqui, a borda de cima da tela.
Toda a identidade sai do ícone que o app já tem: fundo índigo noturno, a ilha preta no topo e a
fita que escorre dela, do azul-gelo ao âmbar. Nada foi inventado por cima disso.

O elemento memorável é um só: **a tela de demonstração**, uma borda de tela de verdade com a ilha
animada pelos mesmos números do app (molas, bolhas, pescoço líquido). O resto da página fica
quieto para ela.

## Tokens (em `css/tokens.css`)

| Token | Valor | Por quê |
|---|---|---|
| `--noite` | `#13112b` | Fundo do ícone, amostrado em pixel. É o chão da página toda |
| `--noite-alta` | `#1c1940` | Superfícies elevadas (blocos de código, tabelas). Um passo acima, sem sombra |
| `--indigo` | `#3b2a75` | O brilho do canto inferior esquerdo do ícone. Só em fundos de demonstração |
| `--mar` | `#096985` | O brilho verde-azulado do ícone. Só em fundos de demonstração |
| `--fita` | `#a8c9ff → #bd79ff → #ff8c9c → #ffb37a` | A fita do ícone. Única cor de destaque, usada como gradiente só no papel de parede da demo e no traço do logotipo |
| `--gelo` | `#a8c9ff` | Primeira cor da fita. Links e foco (contraste 10:1 no `--noite`) |
| `--texto` | `#eceaf6` | Texto principal (15:1) |
| `--texto-2` | `#aaa6c8` | Texto secundário (7,6:1) |
| `--ilha` | `#000000` | A ilha é preta de verdade, como o notch físico. Não é um quase-preto decorativo |

Tema escuro fixo: o produto vive no preto do notch e o ícone é noturno. Não há modo claro para não
entregar um tema pela metade.

**Tipografia.** Uma família só, Familjen Grotesk (OFL, hospedada no site), de 400 a 700: as curvas
com armadilhas de tinta lembram líquido sem virar fantasia. Títulos em 650–700 com tracking
−0,025em; corpo em 400 a 17–18 px, medida até 68ch. Comandos em `ui-monospace` (SF Mono no Mac,
Ubuntu Mono no Linux), porque são código de verdade.

**Forma.** Raio grande (28 px) só na tela de demonstração, que imita uma tela de verdade; 14 px em
blocos; pílula só nos botões, porque o botão principal é a própria ilha (preto, pílula).

**Vidro.** Só na ilha da demonstração, quando o visitante escolhe "Vidro", como no ajuste real do
app (Aparência › Estilo). Nenhum cartão, menu ou cabeçalho usa desfoque.

## Movimento

- **Momento autoral:** a ilha da tela de demonstração. Mola semi-implícita com os valores do
  `IslandAnimator` (abrir: resposta 0,48 s e amortecimento 0,78; fechar: 0,38 s e 1,0). Bolhas
  com o pescoço do `LiquidBridge` (pendurado sob o notch, metaball na ilha flutuante), saída com
  pico de 0,38× a altura e volta em 0,36 s.
- **Conteúdo da ilha:** entra com desfoque de 6 px, opacidade e escala vertical 0,97 depois de
  60 ms, como o `islandContent` do app.
- **Resto da página:** sem entradas ao rolar. Só retorno de ação (pressionar, abas, copiar).
- **Movimento reduzido:** a ilha usa a transição curta sem mola do próprio app (0,22 s,
  amortecimento 1); as cenas não tocam sozinhas, o visitante escolhe cada uma.
- As demos param fora da tela e com a aba oculta, e têm botão de pausar.

## Estrutura

- `index.html`: tela de demonstração, o que aparece na ilha, plataformas, instalação, privacidade.
- `docs.html`: uso, funções, ajustes, permissões, Linux, privacidade, perguntas, desinstalar.
- `novidades.html`: releases reais (dados de `data/releases.json`, atualizados pela API pública).
- `termos.html`: os Termos de Uso (de `data/termos.md`).
