/*
 * As demonstrações da página inicial: o conteúdo de cada estado da ilha e os roteiros.
 * Faixas, sessões e números são fictícios; o comportamento segue o app (veja ilha.js).
 */
import { Ilha, Roteiro } from "./ilha.js";

const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Ícones (desenhados aqui, traço e preenchimento consistentes) ---------- */

const I = {
  ant: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 6.4v11.2a.8.8 0 0 1-1.25.66L12 13.5v4.1a.8.8 0 0 1-1.25.66L2.9 12.66a.8.8 0 0 1 0-1.32l7.85-5.6A.8.8 0 0 1 12 6.4v4.1l6.75-4.76A.8.8 0 0 1 20 6.4z"/></svg>',
  prox: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6.4v11.2a.8.8 0 0 0 1.25.66L12 13.5v4.1a.8.8 0 0 0 1.25.66l7.85-5.6a.8.8 0 0 0 0-1.32l-7.85-5.6A.8.8 0 0 0 12 6.4v4.1L5.25 5.74A.8.8 0 0 0 4 6.4z"/></svg>',
  pausa: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>',
  raio: '<svg viewBox="0 0 24 24" fill="#5fd38d"><path d="M13.4 2.6 5.2 13.3a.6.6 0 0 0 .48.97H11l-1.3 7.1a.4.4 0 0 0 .72.31l8.3-10.8a.6.6 0 0 0-.48-.97H13l1.13-7.02a.4.4 0 0 0-.72-.3z"/></svg>',
  anel: (fracao, cor = "#ffb37a") => {
    const r = 9, c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 24 24" class="anel"><circle cx="12" cy="12" r="${r}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="3"/><circle cx="12" cy="12" r="${r}" fill="none" stroke="${cor}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(c * fracao).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 12 12)"/></svg>`;
  },
};

const capa = (tam, variante = "") =>
  `<div class="capa ${variante}" style="width:${tam}px;height:${tam}px;border-radius:${Math.round(tam * 0.22)}px"></div>`;
const barras = '<div class="barras"><i></i><i></i><i></i><i></i></div>';
const ast = (tam = 15) => `<span class="asterisco" data-gira style="font-size:${tam}px">✻</span>`;
const abs = (estilo, html) => `<div style="position:absolute;${estilo}">${html}</div>`;

const FAIXA = { titulo: "Maré de março", artista: "Quarteto Vento Sul" };

const ICONES_BOLHA = {
  timer: I.anel(0.62),
  bateria: `<span style="display:block;width:18px;height:18px">${I.raio}</span>`,
  claude: ast(17),
};

/* ---------- Camadas (posições em pontos, relativas ao centro do topo da ilha) ---------- */

// Ilha sob o notch: 185 × 32 pt, a câmera no meio. Os lados têm a mesma largura.
const N = 92.5;

function camadasNotch() {
  return {
    capa: { glifo: true, x: -(N + 20) - 11, y: 5, w: 22, h: 22, html: capa(22) },
    "capa-b": { glifo: true, x: -(N + 20) - 11, y: 5, w: 22, h: 22, html: capa(22, "capa-b") },
    "capa-c": { glifo: true, x: -(N + 20) - 11, y: 5, w: 22, h: 22, html: capa(22, "capa-c") },
    barras: { glifo: true, x: N + 20 - 9, y: 9, w: 18, h: 14, html: barras },

    "aberta-midia": {
      x: -280, y: 0, w: 560, h: 150,
      html:
        abs("left:28px;top:8px", '<div class="ilha-abas"><b>Início</b><span>Calendário</span><span>IA</span></div>') +
        abs("right:28px;top:8px", '<div class="ilha-abas"><span>Shelf</span><span>Timer</span><span>Mirror</span></div>') +
        abs("left:28px;top:46px", capa(74)) +
        abs(
          "left:120px;top:52px;width:236px",
          `<div class="ilha-texto-1">${FAIXA.titulo}</div><div class="ilha-texto-2">${FAIXA.artista}</div>` +
            '<div class="progresso" style="margin-top:15px"><i></i></div>' +
            '<div class="ilha-pequeno" style="display:flex;justify-content:space-between;margin-top:5px"><span>1:24</span><span>−2:31</span></div>'
        ) +
        abs("right:34px;top:72px", `<div class="controles-midia">${I.ant}<span class="play">${I.pausa}</span>${I.prox}</div>`),
    },

    "aberta-inicio": {
      x: -280, y: 0, w: 560, h: 150,
      html:
        abs("left:28px;top:8px", '<div class="ilha-abas"><b>Início</b><span>Calendário</span><span>IA</span></div>') +
        abs("right:28px;top:8px", '<div class="ilha-abas"><span>Shelf</span><span>Timer</span><span>Mirror</span></div>') +
        abs(
          "left:22px;top:42px;width:254px;height:88px",
          `<div class="cartao-ilha" style="width:100%;height:100%;position:relative">` +
            abs("left:14px;top:15px", capa(58)) +
            abs("left:86px;top:22px;width:150px", `<div class="ilha-texto-1" style="font-size:14px">${FAIXA.titulo}</div><div class="ilha-texto-2">${FAIXA.artista}</div>`) +
            "</div>"
        ) +
        abs(
          "right:22px;top:42px;width:254px;height:88px",
          `<div class="cartao-ilha" style="width:100%;height:100%;position:relative">` +
            abs("left:16px;top:20px;width:48px;height:48px", I.anel(0.62).replace('class="anel"', 'style="width:48px;height:48px"')) +
            abs("left:76px;top:22px", '<div class="ilha-pequeno">Timer</div><div class="ilha-texto-1" style="font-size:24px;font-weight:600;letter-spacing:-.01em">4:12</div>') +
            abs("left:160px;top:22px", `<div class="ilha-pequeno">Bateria</div><div style="display:flex;align-items:center;gap:4px;margin-top:6px"><span style="width:14px;height:14px;display:block">${I.raio}</span><span class="ilha-texto-1" style="font-size:14px">82%</span></div>`) +
            "</div>"
        ),
    },

    // Modo discreto: o nome da faixa e depois o artista ao lado da câmera.
    "disc-capa": { glifo: true, x: -(N + 136) + 12, y: 5, w: 22, h: 22, html: capa(22, "capa-b") },
    "disc-titulo": { glifo: true, x: N + 10, y: 7, w: 124, h: 18, html: `<div class="ilha-texto-1" style="font-size:13px">${FAIXA.titulo}</div>` },
    "disc-artista": { glifo: true, x: N + 10, y: 7, w: 124, h: 18, html: `<div class="ilha-texto-2" style="font-size:13px;color:rgba(255,255,255,.72)">${FAIXA.artista}</div>` },

    // "Abrir a ilha": o anúncio da faixa nova.
    anuncio: {
      x: -200, y: 0, w: 400, h: 100,
      html:
        abs("left:22px;top:36px", capa(50, "capa-b")) +
        abs("left:86px;top:38px;width:220px", `<div class="ilha-pequeno">Tocando agora</div><div class="ilha-texto-1" style="font-size:14px">${FAIXA.titulo}</div><div class="ilha-texto-2" style="font-size:12px">${FAIXA.artista}</div>`) +
        abs("right:26px;top:54px", barras),
    },

    "aviso-claude": {
      x: -180, y: 0, w: 360, h: 80,
      html:
        abs("left:24px;top:41px", ast(22)) +
        abs("left:56px;top:38px;width:270px", '<div class="ilha-texto-1" style="font-size:14px">Claude Code</div><div class="ilha-texto-2" style="font-size:12px">Pronto em 2 min 14 s, em orla-site</div>'),
    },

    "aviso-airpods": {
      x: -190, y: 0, w: 380, h: 86,
      html:
        abs("left:24px;top:38px", '<div class="ilha-texto-1" style="font-size:14px">AirPods conectados</div>') +
        abs(
          "left:24px;top:60px;display:flex;gap:18px",
          ["Esquerdo 80%", "Direito 78%", "Estojo 55%"].map((t) => `<span class="ilha-pequeno" style="color:rgba(255,255,255,.72)">${t}</span>`).join("")
        ),
    },

    // Claude Code trabalhando: o asterisco do terminal e a palavra exata que ele mostra.
    "claude-ast": { glifo: true, x: -(N + 100) + 12, y: 8, w: 18, h: 18, html: ast(15) },
    "claude-tempo": { glifo: true, x: -(N + 100) + 36, y: 8, w: 40, h: 18, html: '<span class="ilha-texto-2" style="font-size:12.5px">0:42</span>' },
    "claude-palavra": { glifo: true, x: N + 10, y: 7, w: 88, h: 18, html: '<span class="ilha-texto-1" style="font-size:13px;color:#f2b49c">Noodling…</span>' },

    permissao: {
      x: -220, y: 0, w: 440, h: 128,
      html:
        abs("left:24px;top:40px", ast(20)) +
        abs("left:54px;top:38px", '<div class="ilha-texto-1" style="font-size:14px">Claude Code pede permissão</div>') +
        abs("right:26px;top:41px", '<span class="ilha-pequeno">orla-site</span>') +
        abs("left:54px;top:62px", '<code style="font-family:ui-monospace,Menlo,monospace;font-size:12px;color:rgba(255,255,255,.8);background:rgba(255,255,255,.08);border:0;border-radius:6px;padding:3px 8px">Bash: npm test</code>') +
        abs("right:24px;top:90px;display:flex;gap:8px", '<span class="pilula-ilha neutra">Negar</span><span class="pilula-ilha laranja">Permitir</span>'),
    },
  };
}

// Ilha flutuante (Linux e monitores sem notch): pílula de 140 × 37 pt, 8 pt abaixo da borda.
function camadasFlutuante() {
  return {
    capa: { glifo: true, x: -100 + 8, y: 7.5, w: 22, h: 22, html: capa(22) },
    barras: { glifo: true, x: 100 - 9 - 18, y: 11.5, w: 18, h: 14, html: barras },
    aberta: {
      x: -240, y: 0, w: 480, h: 150,
      html:
        abs("left:26px;top:16px", '<div class="ilha-abas"><b>Início</b><span>IA</span><span>Timer</span></div>') +
        abs("left:22px;top:46px;width:212px;height:84px", `<div class="cartao-ilha" style="width:100%;height:100%;position:relative">${abs("left:13px;top:14px", capa(56))}${abs("left:80px;top:20px;width:120px", `<div class="ilha-texto-1" style="font-size:13.5px">${FAIXA.titulo}</div><div class="ilha-texto-2" style="font-size:12px">Vento Sul</div>`)}</div>`) +
        abs("left:244px;top:46px;width:104px;height:84px", `<div class="cartao-ilha" style="width:100%;height:100%;position:relative">${abs("left:14px;top:14px;width:26px;height:26px", I.anel(0.62).replace('class="anel"', 'style="width:26px;height:26px"'))}${abs("left:14px;top:46px", '<div class="ilha-texto-1" style="font-size:17px">4:12</div>')}</div>`) +
        abs("left:358px;top:46px;width:100px;height:84px", `<div class="cartao-ilha" style="width:100%;height:100%;position:relative">${abs("left:14px;top:16px", ast(22))}${abs("left:14px;top:46px", '<div class="ilha-pequeno" style="color:rgba(255,255,255,.75)">Pronto</div>')}</div>`),
    },
  };
}

/* ---------- Estados ---------- */

const F = (w, h = 32, tr = 6, br = 10) => ({ w, h, tr, br });
const compactaMidia = (extra = {}) => ({ forma: F(185 + 80), camadas: ["capa", "barras"], ...extra });

/* ---------- Montagem de um palco ---------- */

function animarAsteriscos(palco) {
  const quadros = ["·", "✢", "✳", "✶", "✻", "✽"];
  let i = 0, id = null;
  const tick = () => {
    i = (i + 1) % quadros.length;
    palco.querySelectorAll("[data-gira]").forEach((el) => { el.textContent = quadros[i]; });
  };
  return {
    ligar() { if (!id && !reduzir.matches) id = setInterval(tick, 120); },
    desligar() { clearInterval(id); id = null; },
  };
}

function montarPalco(raiz, { estilo, camadas, cenas, referencia, escalaMax, larguraMaxForma, aoMudarCena }) {
  const palco = raiz.querySelector(".palco");
  const ilha = new Ilha(palco, {
    estilo, camadas, icones: ICONES_BOLHA, referencia, escalaMax, larguraMaxForma,
  });
  const roteiro = new Roteiro(ilha, cenas, { aoMudarCena });
  const asteriscos = animarAsteriscos(palco);

  let naTela = false;
  const atualizar = () => {
    const v = naTela && !document.hidden;
    roteiro.definirVisivel(v);
    const tocando = v && !roteiro.pausado;
    palco.classList.toggle("tocando", tocando);
    if (tocando) asteriscos.ligar(); else asteriscos.desligar();
  };
  new IntersectionObserver((entradas) => {
    naTela = entradas[0].isIntersecting;
    atualizar();
  }, { threshold: 0.2 }).observe(raiz);
  document.addEventListener("visibilitychange", atualizar);

  // Botão de pausar (movimento contínuo precisa de controle).
  const pausar = raiz.closest("[data-demo]")?.querySelector("[data-pausar]");
  if (pausar) {
    const rotulo = pausar.querySelector("span");
    const icone = pausar.querySelector("svg use");
    const sincronizar = () => {
      const p = roteiro.pausado || !roteiro.autoplay;
      pausar.setAttribute("aria-pressed", String(p));
      rotulo.textContent = p ? "Continuar" : "Pausar";
      pausar.setAttribute("aria-label", p ? "Continuar a demonstração" : "Pausar a demonstração");
      icone?.setAttribute("href", p ? "#i-play" : "#i-pausa");
    };
    pausar.addEventListener("click", () => {
      const pausado = roteiro.pausado || !roteiro.autoplay;
      roteiro.pausar(!pausado);
      atualizar();
      sincronizar();
    });
    sincronizar();
    roteiro.sincronizarPausa = sincronizar;
  }
  return { ilha, roteiro, palco, atualizar };
}

/* ---------- Abertura (tela grande, estilo notch) ---------- */

function cenasAbertura() {
  return [
    {
      nome: "abrir",
      legenda: "<strong>Abrir e fechar.</strong> Passe o cursor pelo notch e a ilha abre com uma mola leve; ao sair, ela volta sem quicar. Experimente na ilha acima.",
      quadro: 1,
      passos: [
        { dur: 1.6, estado: compactaMidia() },
        { dur: 3.0, estado: { forma: F(560, 150, 12, 32), compacta: false, camadas: ["aberta-midia"] } },
        { dur: 1.8, estado: compactaMidia() },
      ],
    },
    {
      nome: "bolhas",
      legenda: "<strong>Bolhas.</strong> Com mais de uma atividade, as menos importantes saem da ilha em peças separadas, ligadas por um pescoço líquido. Ao abrir, a ilha engole as bolhas; ao fechar, elas saem de novo.",
      quadro: 1,
      passos: [
        { dur: 2.4, estado: compactaMidia({ bolhas: ["timer", null, null] }) },
        { dur: 2.4, estado: compactaMidia({ bolhas: ["timer", "bateria", null] }) },
        { dur: 2.8, estado: { forma: F(560, 150, 12, 32), compacta: false, camadas: ["aberta-inicio"], bolhas: ["timer", "bateria", null] } },
        { dur: 2.6, estado: compactaMidia({ bolhas: ["timer", "bateria", null] }) },
        { dur: 1.4, estado: compactaMidia() },
      ],
    },
    {
      nome: "faixa",
      legenda: "<strong>Troca de faixa, modo discreto.</strong> O nome da faixa e depois o artista aparecem ao lado da câmera, sem a ilha abrir. Trocas rápidas, como em Reels e Shorts, não disparam aviso.",
      quadro: 1,
      passos: [
        { dur: 1.2, estado: compactaMidia() },
        { dur: 1.9, estado: { forma: F(185 + 272), camadas: ["disc-capa", "disc-titulo"] } },
        { dur: 1.9, estado: { forma: F(185 + 272), camadas: ["disc-capa", "disc-artista"] } },
        { dur: 1.2, estado: compactaMidia({ camadas: ["capa-b", "barras"] }) },
      ],
    },
    {
      nome: "avisos",
      legenda: "<strong>Avisos.</strong> O fim de um turno do Claude Code e a bateria dos AirPods ao conectar aparecem na ilha e somem sozinhos.",
      quadro: 1,
      passos: [
        { dur: 1.0, estado: compactaMidia() },
        { dur: 2.6, estado: { forma: F(360, 80, 10, 26), compacta: false, camadas: ["aviso-claude"] } },
        { dur: 1.2, estado: compactaMidia() },
        { dur: 2.6, estado: { forma: F(380, 86, 10, 26), compacta: false, camadas: ["aviso-airpods"] } },
        { dur: 1.4, estado: compactaMidia() },
      ],
    },
  ];
}

function iniciarAbertura() {
  const raiz = document.querySelector("[data-demo='abertura']");
  if (!raiz) return;
  const legenda = document.querySelector("[data-legenda='abertura']");
  const chips = [...document.querySelectorAll("[data-cena]")];
  const tela = raiz.querySelector(".tela");
  const cenas = cenasAbertura();

  const marcar = (i) => {
    chips.forEach((c, j) => c.setAttribute("aria-pressed", String(i === j)));
    if (legenda) legenda.innerHTML = cenas[i].legenda;
  };

  const { ilha, roteiro, palco, atualizar } = montarPalco(tela, {
    estilo: "notch",
    camadas: camadasNotch(),
    cenas,
    referencia: 1000,
    escalaMax: 1.3,
    aoMudarCena: marcar,
  });

  // Escolher uma cena toca-a do começo (mesmo pausado ou com movimento reduzido: é um pedido seu).
  chips.forEach((chip, i) => chip.addEventListener("click", () => roteiro.irParaCena(i)));

  // Sólido ou Vidro, como em Configurações › Aparência › Estilo. O vidro mostra o papel de
  // parede desfocado: uma cópia dele dentro da ilha, alinhada com o original.
  const papel = tela.querySelector(".papel-de-parede");
  if (papel) {
    const fundo = document.createElement("div");
    fundo.className = "vidro-fundo";
    fundo.setAttribute("aria-hidden", "true");
    const copia = papel.cloneNode(true);
    copia.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    fundo.appendChild(copia);
    ilha.elIlha.prepend(fundo);
  }
  const material = raiz.querySelectorAll("[data-material]");
  material.forEach((b) => b.addEventListener("click", () => {
    palco.dataset.material = b.dataset.material;
    material.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));

  // A ilha responde ao cursor e ao toque, como no app: passar o cursor abre; sair fecha.
  const alvo = document.createElement("button");
  alvo.type = "button";
  alvo.className = "alvo-ilha";
  alvo.setAttribute("aria-label", "Abrir a ilha");
  alvo.setAttribute("aria-expanded", "false");
  tela.appendChild(alvo);
  ilha.aoDesenhar = (c) => {
    alvo.style.left = c.x + "px";
    alvo.style.top = c.y + "px";
    alvo.style.width = c.w + "px";
    alvo.style.height = Math.max(c.h, 30) + "px";
  };
  ilha.desenhar();

  let aberta = false, tHover = null, tFecha = null, tVolta = null;
  const pausadoAntes = () => alvo.dataset.pausadoAntes === "1";
  const abrir = () => {
    clearTimeout(tFecha); clearTimeout(tVolta);
    if (aberta) return;
    aberta = true;
    alvo.dataset.pausadoAntes = roteiro.pausado ? "1" : "0";
    roteiro.pausar(true);
    ilha.estado({ forma: F(560, 150, 12, 32), compacta: false, camadas: ["aberta-midia"] });
    alvo.setAttribute("aria-expanded", "true");
    alvo.setAttribute("aria-label", "Fechar a ilha");
  };
  const fechar = () => {
    if (!aberta) return;
    aberta = false;
    ilha.estado(compactaMidia());
    alvo.setAttribute("aria-expanded", "false");
    alvo.setAttribute("aria-label", "Abrir a ilha");
    if (!pausadoAntes()) tVolta = setTimeout(() => { roteiro.pausar(false); atualizar(); }, 2200);
  };
  alvo.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(tFecha);
    tHover = setTimeout(abrir, 180);
  });
  alvo.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(tHover);
    tFecha = setTimeout(fechar, 700);
  });
  alvo.addEventListener("click", () => (aberta ? fechar() : abrir()));
}

/* ---------- Linhas de demonstração ---------- */

function cenasMidia(modo) {
  const comum = { dur: 2.2, estado: compactaMidia() };
  if (modo === "discreto") {
    return [{
      nome: "discreto", quadro: 1,
      passos: [
        comum,
        { dur: 1.9, estado: { forma: F(185 + 272), camadas: ["disc-capa", "disc-titulo"] } },
        { dur: 1.9, estado: { forma: F(185 + 272), camadas: ["disc-capa", "disc-artista"] } },
        { dur: 2.0, estado: compactaMidia({ camadas: ["capa-b", "barras"] }) },
      ],
    }, cenaTrocasRapidas()];
  }
  return [{
    nome: "abrir", quadro: 1,
    passos: [
      comum,
      { dur: 2.8, estado: { forma: F(400, 100, 12, 30), compacta: false, camadas: ["anuncio"] } },
      { dur: 2.0, estado: compactaMidia({ camadas: ["capa-b", "barras"] }) },
    ],
  }, cenaTrocasRapidas()];
}

// Três trocas em menos de um minuto: a ilha fechada acompanha, mas não abre.
function cenaTrocasRapidas() {
  return {
    nome: "rapidas", quadro: 0,
    passos: [
      { dur: 0.9, estado: compactaMidia({ camadas: ["capa", "barras"] }) },
      { dur: 0.9, estado: compactaMidia({ camadas: ["capa-c", "barras"] }) },
      { dur: 0.9, estado: compactaMidia({ camadas: ["capa-b", "barras"] }) },
      { dur: 1.6, estado: compactaMidia({ camadas: ["capa", "barras"] }) },
    ],
  };
}

function iniciarMidia() {
  const raiz = document.querySelector("[data-demo='midia']");
  if (!raiz) return;
  const legenda = raiz.querySelector("[data-legenda]");
  const textos = {
    abrir: "Faixa nova: a ilha abre e mostra o que começou a tocar.",
    discreto: "Faixa nova, modo discreto: título e artista ao lado da câmera.",
    rapidas: "Trocas rápidas: a ilha fechada acompanha, sem abrir.",
  };
  let cenas = cenasMidia("abrir");
  const { roteiro } = montarPalco(raiz.querySelector(".mini-tela"), {
    estilo: "notch", camadas: camadasNotch(), cenas, referencia: 360, escalaMax: 1.45, larguraMaxForma: 480,
    aoMudarCena: (i) => { if (legenda) legenda.textContent = textos[cenas[i].nome]; },
  });
  raiz.querySelectorAll("[data-modo]").forEach((b, _, todos) => b.addEventListener("click", () => {
    todos.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    cenas = cenasMidia(b.dataset.modo);
    roteiro.trocarCenas(cenas);
  }));
}

function iniciarBolhas() {
  const raiz = document.querySelector("[data-demo='bolhas']");
  if (!raiz) return;
  const fl = (w, h = 37) => ({ w, h, tr: 0, br: h / 2 });
  const compacta = (bolhas) => ({ forma: fl(200), camadas: ["capa", "barras"], bolhas });
  montarPalco(raiz.querySelector(".mini-tela"), {
    estilo: "flutuante",
    camadas: camadasFlutuante(),
    referencia: 360,
    escalaMax: 1.45,
    larguraMaxForma: 504,
    cenas: [{
      nome: "bolhas", quadro: 3,
      passos: [
        { dur: 1.6, estado: compacta([null, null, null]) },
        { dur: 2.0, estado: compacta(["timer", null, null]) },
        { dur: 2.0, estado: compacta(["timer", "bateria", null]) },
        { dur: 2.6, estado: compacta(["timer", "bateria", "claude"]) },
        { dur: 2.8, estado: { forma: { w: 480, h: 150, tr: 0, br: 34 }, compacta: false, camadas: ["aberta"], bolhas: ["timer", "bateria", "claude"] } },
        { dur: 2.8, estado: compacta(["timer", "bateria", "claude"]) },
        { dur: 1.6, estado: compacta([null, null, null]) },
      ],
    }],
  });
}

function iniciarClaude() {
  const raiz = document.querySelector("[data-demo='claude']");
  if (!raiz) return;
  const trabalhando = { forma: F(185 + 200), camadas: ["claude-ast", "claude-tempo", "claude-palavra"] };
  montarPalco(raiz.querySelector(".mini-tela"), {
    estilo: "notch",
    camadas: camadasNotch(),
    referencia: 360,
    escalaMax: 1.45,
    larguraMaxForma: 464,
    cenas: [{
      nome: "claude", quadro: 1,
      passos: [
        { dur: 2.4, estado: trabalhando },
        { dur: 3.2, estado: { forma: F(440, 128, 12, 30), compacta: false, camadas: ["permissao"] } },
        { dur: 2.2, estado: trabalhando },
        { dur: 2.8, estado: { forma: F(360, 80, 10, 26), compacta: false, camadas: ["aviso-claude"] } },
        { dur: 1.6, estado: {} },
      ],
    }],
  });
}

iniciarAbertura();
iniciarMidia();
iniciarBolhas();
iniciarClaude();
