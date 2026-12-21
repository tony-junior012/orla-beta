/*
 * Motor da ilha das demonstrações.
 *
 * Porta para o navegador os números do app (Sources/NotchFlow e Sources/NotchFlowKit):
 * - IslandAnimator: mola semi-implícita em sub-passos; abrir com resposta 0,48 s e amortecimento
 *   0,78 (um único passo além), fechar com 0,38 s e 1,0 (sem quicar); movimento reduzido: 0,22 s e 1,0.
 * - NotchShape / IslandSilhouette: topo reto preso à borda, "orelhas" côncavas e cantos de baixo
 *   arredondados; no estilo flutuante, uma pílula.
 * - LiveBubble + LiquidBridge: a bolha sai da lateral da ilha, um pescoço com cintura liga as duas
 *   e some antes do repouso; pico de 0,38 × a altura além do lugar e volta em 0,36 s. Ao abrir,
 *   a ilha engole as bolhas; ao fechar, elas saem de novo.
 *
 * Tudo é desenhado como um único caminho (clip-path), sem filtros de desfoque por quadro.
 */

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Curvas ---------- */

function curva(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const xDe = (t) => ((ax * t + bx) * t + cx) * t;
  const yDe = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = xDe(t) - x;
      if (Math.abs(e) < 1e-5) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    t = Math.min(1, Math.max(0, t));
    return yDe(t);
  };
}

const CURVAS = {
  saida: curva(0.3, 0.41, 0.45, 1),     // a bolha sai
  assenta: curva(0.3, 0, 0.35, 1),      // e volta ao lugar
  mergulho: curva(0.55, 0, 0.7, 0.6),   // volta para dentro (troca ou saída)
  engolir: curva(0.35, 0.1, 0.25, 1),   // a ilha abre e engole
  suave: curva(0.42, 0, 0.58, 1),
};

/* ---------- Caminhos ---------- */

// Um subcaminho fechado, guardado em segmentos para poder ser invertido: todos precisam girar
// no mesmo sentido para a união (regra nonzero) não abrir buracos onde as peças se sobrepõem.
class Sub {
  constructor(x, y) { this.inicio = [x, y]; this.segs = []; }
  L(x, y) { this.segs.push({ t: "L", p: [x, y] }); return this; }
  C(a, b, c, d, x, y) { this.segs.push({ t: "C", c1: [a, b], c2: [c, d], p: [x, y] }); return this; }
  Q(a, b, x, y) { this.segs.push({ t: "Q", c: [a, b], p: [x, y] }); return this; }

  area() {
    const pts = [this.inicio];
    for (const s of this.segs) {
      if (s.t === "C") pts.push(s.c1, s.c2);
      if (s.t === "Q") pts.push(s.c);
      pts.push(s.p);
    }
    let a = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
      a += x1 * y2 - x2 * y1;
    }
    return a;
  }

  invertida() {
    const pontos = [this.inicio, ...this.segs.map((s) => s.p)];
    const r = new Sub(...pontos[pontos.length - 1]);
    for (let i = this.segs.length - 1; i >= 0; i--) {
      const s = this.segs[i], destino = pontos[i];
      if (s.t === "L") r.L(...destino);
      else if (s.t === "C") r.C(...s.c2, ...s.c1, ...destino);
      else r.Q(...s.c, ...destino);
    }
    return r;
  }

  horario() { return this.area() < 0 ? this.invertida() : this; }

  espelhada(eixo) {
    const m = ([x, y]) => [2 * eixo - x, y];
    const r = new Sub(...m(this.inicio));
    for (const s of this.segs) {
      if (s.t === "L") r.L(...m(s.p));
      else if (s.t === "C") r.C(...m(s.c1), ...m(s.c2), ...m(s.p));
      else r.Q(...m(s.c), ...m(s.p));
    }
    return r;
  }

  texto(k) {
    const n = (v) => (Math.round(v * k * 100) / 100).toString();
    const p = (pt) => n(pt[0]) + " " + n(pt[1]);
    let d = "M" + p(this.inicio);
    for (const s of this.segs) {
      if (s.t === "L") d += "L" + p(s.p);
      else if (s.t === "C") d += "C" + p(s.c1) + " " + p(s.c2) + " " + p(s.p);
      else d += "Q" + p(s.c) + " " + p(s.p);
    }
    return d + "Z";
  }
}

const K = 0.5523; // arco de círculo com cúbica

// NotchShape: retângulo com orelhas (topo) e cantos de baixo. x0/largura incluem as orelhas.
function formaNotch(x0, y0, largura, altura, rTopo, rBaixo) {
  const tr = Math.max(0, Math.min(rTopo, largura / 4, altura / 2));
  const corpo = largura - 2 * tr;
  const br = Math.max(0, Math.min(rBaixo, corpo / 2, altura));
  const x1 = x0 + largura, xl = x0 + tr, xr = x1 - tr, yb = y0 + altura;
  const e = 0.55;
  const s = new Sub(x0, y0).L(x1, y0);
  if (tr > 0) s.C(x1 - tr * e, y0, xr, y0 + tr * (1 - e), xr, y0 + tr);
  s.L(xr, yb - br)
    .C(xr, yb - br * (1 - K), xr - br * (1 - K), yb, xr - br, yb)
    .L(xl + br, yb)
    .C(xl + br * (1 - K), yb, xl, yb - br * (1 - K), xl, yb - br)
    .L(xl, y0 + tr);
  if (tr > 0) s.C(xl, y0 + tr * (1 - e), x0 + tr * e, y0, x0, y0);
  return s;
}

function pilula(x, y, w, h, raio) {
  const r = Math.max(0, Math.min(raio, h / 2, w / 2));
  return new Sub(x + r, y)
    .L(x + w - r, y)
    .C(x + w - r * (1 - K), y, x + w, y + r * (1 - K), x + w, y + r)
    .L(x + w, y + h - r)
    .C(x + w, y + h - r * (1 - K), x + w - r * (1 - K), y + h, x + w - r, y + h)
    .L(x + r, y + h)
    .C(x + r * (1 - K), y + h, x, y + h - r * (1 - K), x, y + h - r)
    .L(x, y + r)
    .C(x, y + r * (1 - K), x + r * (1 - K), y, x + r, y);
}

function circulo(cx, cy, r) {
  const k = r * K;
  return new Sub(cx, cy - r)
    .C(cx + k, cy - r, cx + r, cy - k, cx + r, cy)
    .C(cx + r, cy + k, cx + k, cy + r, cx, cy + r)
    .C(cx - k, cy + r, cx - r, cy + k, cx - r, cy)
    .C(cx - r, cy - k, cx - k, cy - r, cx, cy - r);
}

/* LiquidBridge.appleSpread e LiquidBridge.circles (metaball de Hiroyuki Sato). */
const SNAP = 0.27;
function abertura(gap, altura) {
  if (altura <= 0) return 0;
  return 0.75 * Math.pow(Math.max(0, 1 - Math.max(0, gap / altura) / SNAP), 0.72);
}

function pescocoCirculos(c1, r1, c2, r2, distMax, v, tamanhoAlca = 2.4) {
  const d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  if (!(r1 > 0 && r2 > 0 && d > Math.abs(r1 - r2) && d < distMax)) return null;
  const lim = (x) => Math.min(1, Math.max(-1, x));
  let u1 = 0, u2 = 0;
  if (d < r1 + r2) {
    u1 = Math.acos(lim((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)));
    u2 = Math.acos(lim((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)));
  }
  const entre = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]);
  const maxAbre = Math.acos(lim((r1 - r2) / d));
  const a1 = entre + u1 + (maxAbre - u1) * v;
  const a2 = entre - u1 - (maxAbre - u1) * v;
  const a3 = entre + Math.PI - u2 - (Math.PI - u2 - maxAbre) * v;
  const a4 = entre - Math.PI + u2 + (Math.PI - u2 - maxAbre) * v;
  const pt = (c, a, r) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const p1 = pt(c1, a1, r1), p2 = pt(c1, a2, r1), p3 = pt(c2, a3, r2), p4 = pt(c2, a4, r2);
  const total = r1 + r2;
  const d2 = Math.min(v * tamanhoAlca, Math.hypot(p3[0] - p1[0], p3[1] - p1[1]) / total) * Math.min(1, (d * 2) / total);
  const h1 = pt(p1, a1 - Math.PI / 2, r1 * d2), h2 = pt(p2, a2 + Math.PI / 2, r1 * d2);
  const h3 = pt(p3, a3 + Math.PI / 2, r2 * d2), h4 = pt(p4, a4 - Math.PI / 2, r2 * d2);
  return new Sub(...p1).C(...h1, ...h3, ...p3).L(...p4).C(...h4, ...h2, ...p2).L(...p1);
}

/* LiquidBridge.hanging: o pescoço entre duas peças penduradas na borda (sob o notch). */
function pescocoPendurado(x1, x2, topo, h, canto, orelha, gapMax) {
  const gap = x2 - x1;
  if (!(h > 0 && gapMax > 0 && gap < gapMax)) return null;
  const k = Math.min(1, Math.max(0, 1 - Math.max(0, gap) / gapMax));
  const cintura = topo + h * Math.pow(k, 1.6);
  if (cintura - topo <= 0.25) return null;
  const xm = (x1 + x2) / 2;
  const yIni = topo + orelha + (h - orelha) * k;
  const recuo = canto * k;
  const w = Math.max(0, x2 - x1) / 2;
  const ombro = Math.max(cintura, Math.min(yIni, cintura + w));
  const pe = Math.max(ombro, yIni - recuo);
  const c = 0.552;
  const s = new Sub(x1 - recuo, topo)
    .L(x2 + recuo, topo)
    .L(x2 + recuo, yIni)
    .Q(x2, yIni, x2, pe)
    .L(x2, ombro);
  if (w > 0.01) {
    const sobe = ombro - cintura;
    s.C(x2, ombro - sobe * c, xm + w * c, cintura, xm, cintura)
      .C(xm - w * c, cintura, x1, ombro - sobe * c, x1, ombro);
  }
  s.L(x1, pe).Q(x1, yIni, x1 - recuo, yIni);
  return s;
}

/* ---------- Estilos (medidas em pontos, como no app) ---------- */

export const ESTILOS = {
  notch: {
    topo: 0,
    flutuante: false,
    fechada: { w: 185, h: 32, tr: 6, br: 10 },
    bolha: { pendurada: true, w: 32, h: 32, topo: 0, gap: 15, canto: 10, orelha: 6 },
  },
  flutuante: {
    topo: 8,
    flutuante: true,
    fechada: { w: 140, h: 37, tr: 0, br: 18.5 },
    bolha: { pendurada: false, w: 37, h: 37, topo: 8, gap: 4, canto: 18.5, orelha: 0 },
  },
};

/* ---------- Bolha ---------- */

class Bolha {
  constructor(ilha, indice) {
    this.ilha = ilha;
    this.indice = indice;
    this.lado = indice === 1 ? -1 : 1;
    this.encadeada = indice === 2;
    this.progresso = 0;
    this.misturaCadeia = 1;
    this.pescoco = true;
    this.mostrada = null;   // chave do ícone
    this.engolindo = false;
    this.tweens = {};
    this.tarefas = [];
    this.icone = null;
  }

  get m() { return this.ilha.estilo.bolha; }

  cancelar() {
    for (const t of this.tarefas) clearTimeout(t);
    this.tarefas = [];
  }

  depois(segundos, fn) {
    const id = setTimeout(() => {
      this.tarefas = this.tarefas.filter((t) => t !== id);
      fn();
    }, segundos * 1000);
    this.tarefas.push(id);
  }

  animar(prop, para, dur, ease) {
    this.tweens[prop] = { de: this[prop], para, t0: performance.now(), dur: dur * 1000, ease };
    this.ilha.acordar();
  }

  passo(agora) {
    let ativo = false;
    for (const [prop, tw] of Object.entries(this.tweens)) {
      const x = Math.min(1, (agora - tw.t0) / tw.dur);
      this[prop] = tw.de + (tw.para - tw.de) * tw.ease(x);
      if (x >= 1) delete this.tweens[prop];
      else ativo = true;
    }
    return ativo;
  }

  marcarAssentada() {
    this.ilha.assentadas.add(this.indice);
  }

  trocarIcone(chave) {
    this.mostrada = chave;
    this.ilha.iconeBolha(this, chave);
  }

  // Sair (nada → algo), ser engolida (algo → nada) ou mergulhar e voltar (troca).
  atualizar(alvo) {
    const ilha = this.ilha;
    if (this.mostrada && alvo && this.mostrada === alvo && !this.engolindo) return;
    const estavaEngolindo = this.engolindo;
    this.cancelar();
    ilha.assentadas.delete(this.indice);
    this.engolindo = false;
    const v = ilha.velocidade;

    if (ilha.reduzido) {
      this.tweens = {};
      this.pescoco = false;
      if (alvo) this.trocarIcone(alvo);
      this.animar("progresso", alvo ? 1 : 0, 0.2, CURVAS.suave);
      if (alvo) this.marcarAssentada();
      else this.depois(0.2, () => this.trocarIcone(null));
      return;
    }

    const m = this.m;
    const pico = 1 + (0.38 * m.h) / Math.max(1, m.gap + m.w);
    const separar = (atraso) => {
      this.depois(atraso / v, () => {
        const sair = () => {
          this.pescoco = true;
          this.animar("progresso", pico, 0.4 / v, CURVAS.saida);
          this.depois(0.43 / v, () => {
            this.pescoco = false;
            this.animar("progresso", 1, 0.36 / v, CURVAS.assenta);
            this.depois(0.36 / v, () => this.marcarAssentada());
          });
        };
        // A terceira sai da primeira: espera ela assentar.
        if (this.encadeada && !ilha.assentadas.has(0)) {
          let tentativas = 0;
          const esperar = () => {
            if (ilha.assentadas.has(0) || tentativas++ > 40) sair();
            else this.depois(0.05, esperar);
          };
          esperar();
        } else sair();
      });
    };

    if (!this.mostrada && !alvo) return;

    if (!this.mostrada && alvo) {
      this.trocarIcone(alvo);
      this.misturaCadeia = 1;
      this.progresso = 0;
      const assentando = Math.max(0, 0.45 - (performance.now() - ilha.fechouEm) / 1000);
      separar(this.encadeada ? 0.05 : assentando + 0.12 + 0.16 * this.indice);
      return;
    }

    if (this.mostrada && !alvo) {
      this.pescoco = true;
      this.engolindo = !ilha.compacta;
      if (this.engolindo) {
        this.animar("progresso", 0, 0.3 / v, CURVAS.engolir);
        this.animar("misturaCadeia", 0, 0.3 / v, CURVAS.engolir);
      } else {
        this.animar("progresso", 0, 0.28 / v, CURVAS.mergulho);
      }
      this.depois((this.engolindo ? 0.32 : 0.3) / v, () => this.trocarIcone(null));
      return;
    }

    // Troca de atividade, ou a ilha fechou antes de terminar de engolir.
    if (estavaEngolindo) {
      this.trocarIcone(alvo);
      this.misturaCadeia = 1;
      this.pescoco = true;
      separar(0.05);
      return;
    }
    this.pescoco = true;
    this.animar("progresso", 0.1, 0.28 / v, CURVAS.mergulho);
    this.depois(0.26 / v, () => {
      this.trocarIcone(alvo);
      separar(0.02);
    });
  }

  // Lateral da peça de onde a bolha sai (lado direito, antes de espelhar).
  bordaOrigem(g, meio) {
    const borda = meio + g.w / 2;
    if (!this.encadeada) return borda;
    const m = this.m;
    const bordaCadeia = meio + g.w / 2 + m.gap + m.w + m.w / 2 - m.w / 2;
    return borda + (bordaCadeia - borda) * this.misturaCadeia;
  }

  geometria(g, meio, topoIlha, juntar) {
    if (this.progresso <= 0.005 || !this.mostrada) return null;
    const m = this.m;
    const origem = this.bordaOrigem(g, meio);
    const ini = origem - m.w / 2;
    const repouso = origem + m.gap + m.w / 2;
    let cx = ini + (repouso - ini) * this.progresso;
    const cy = m.topo + m.h / 2;
    const pecas = [];
    if (m.pendurada) {
      pecas.push(formaNotch(cx - m.w / 2 - m.orelha, m.topo, m.w + 2 * m.orelha, m.h, m.orelha, m.canto));
      if (this.pescoco && juntar) {
        const n = pescocoPendurado(origem, cx - m.w / 2, m.topo, Math.min(m.h, g.h), m.canto, m.orelha, 2 * m.orelha);
        if (n) pecas.push(n);
      }
    } else {
      const r2 = m.h / 2;
      pecas.push(circulo(cx, cy, r2));
      if (this.pescoco && juntar) {
        const r1 = this.encadeada ? m.h / 2 : Math.min(g.br, g.h / 2);
        const c1 = [origem - r1, this.encadeada ? cy : topoIlha + g.h / 2];
        const gap = Math.hypot(cx - c1[0], cy - c1[1]) - r1 - r2;
        const abre = abertura(gap, m.h);
        const n = pescocoCirculos(c1, r1, [cx, cy], r2, r1 + r2 + SNAP * m.h, abre);
        if (n) {
          pecas.push(n);
          pecas.push(circulo(c1[0], c1[1], r1));
        }
      }
    }
    const espelhar = this.lado < 0;
    const centro = espelhar ? 2 * meio - cx : cx;
    return {
      pecas: espelhar ? pecas.map((p) => p.espelhada(meio)) : pecas,
      centro: [centro, cy],
      separacao: Math.min(1, Math.max(0, (this.progresso - 0.5) / 0.4)),
    };
  }
}

/* ---------- Ilha ---------- */

export class Ilha {
  /**
   * @param {HTMLElement} palco  elemento .palco (vazio)
   * @param {object} op  { estilo: "notch"|"flutuante", camadas: {nome: {x,y,w,h,html,glifo}},
   *                       icones: {chave: html}, referencia: largura de referência, escalaMax }
   */
  constructor(palco, op) {
    this.palco = palco;
    this.estilo = ESTILOS[op.estilo || "notch"];
    this.referencia = op.referencia || 760;
    this.escalaMax = op.escalaMax || 1.4;
    this.larguraMaxForma = op.larguraMaxForma || 584;
    this.velocidade = 1;
    this.reduzido = reduzirMovimento.matches;
    reduzirMovimento.addEventListener?.("change", (e) => { this.reduzido = e.matches; });

    const f = this.estilo.fechada;
    this.atual = { ...f };
    this.alvo = { ...f };
    this.vel = { w: 0, h: 0, tr: 0, br: 0 };
    this.resposta = 0.45;
    this.amortecimento = 0.8;
    this.compacta = true;
    this.fechouEm = -1e9;
    this.assentadas = new Set();
    this.bolhas = [new Bolha(this, 0), new Bolha(this, 1), new Bolha(this, 2)];
    this.alvosBolhas = [null, null, null];
    this.icones = op.icones || {};
    this.rodando = false;
    this.visivel = true;

    this.montar(op.camadas || {});
    this.medir();
    new ResizeObserver(() => { this.medir(); this.desenhar(); }).observe(palco);
    this.desenhar();
  }

  montar(camadas) {
    const p = this.palco;
    p.innerHTML = "";
    this.elIlha = document.createElement("div");
    this.elIlha.className = "ilha";
    this.elEscala = document.createElement("div");
    this.elEscala.className = "ilha-escala";
    this.elIlha.appendChild(this.elEscala);
    p.appendChild(this.elIlha);

    const ns = "http://www.w3.org/2000/svg";
    this.elBorda = document.createElementNS(ns, "svg");
    this.elBorda.setAttribute("class", "borda-vidro");
    this.elBorda.setAttribute("aria-hidden", "true");
    const id = "brilho-" + Math.random().toString(36).slice(2, 8);
    this.elBorda.innerHTML =
      `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#fff" stop-opacity="0"/>` +
      `<stop offset="0.35" stop-color="#fff" stop-opacity="0.12"/>` +
      `<stop offset="1" stop-color="#fff" stop-opacity="0.38"/></linearGradient></defs>` +
      `<path fill="none" stroke="url(#${id})" stroke-width="1"/>`;
    this.elBordaPath = this.elBorda.querySelector("path");
    p.appendChild(this.elBorda);

    this.camadas = {};
    for (const [nome, c] of Object.entries(camadas)) {
      const el = document.createElement("div");
      el.className = "camada" + (c.glifo ? " glifo" : "");
      el.innerHTML = c.html;
      el.style.width = c.w + "px";
      el.style.height = c.h + "px";
      el.setAttribute("aria-hidden", "true");
      this.elEscala.appendChild(el);
      this.camadas[nome] = { ...c, el };
    }
    for (const b of this.bolhas) {
      const el = document.createElement("div");
      el.className = "icone-bolha";
      el.setAttribute("aria-hidden", "true");
      this.elEscala.appendChild(el);
      b.icone = el;
    }
  }

  medir() {
    const r = this.palco.getBoundingClientRect();
    this.W = r.width || 1;
    this.H = r.height || 1;
    this.s = Math.min(this.escalaMax, this.W / this.referencia, this.W / this.larguraMaxForma);
    this.Wu = this.W / this.s;
    this.elEscala.style.width = this.Wu + "px";
    this.elEscala.style.height = this.H / this.s + "px";
    this.elEscala.style.transform = `scale(${this.s})`;
    this.elBorda.setAttribute("viewBox", `0 0 ${this.W} ${this.H}`);
    this.posicionarCamadas();
  }

  get meio() { return this.Wu / 2; }

  posicionarCamadas() {
    const topo = this.estilo.topo;
    for (const c of Object.values(this.camadas)) {
      c.el.style.left = this.meio + c.x + "px";
      c.el.style.top = topo + c.y + "px";
    }
  }

  iconeBolha(bolha, chave) {
    bolha.icone.innerHTML = chave ? this.icones[chave] || "" : "";
  }

  /**
   * Novo estado.
   * @param {object} e  { forma: {w,h,tr,br} | undefined (fechada), compacta: bool,
   *                      camadas: [nomes], bolhas: [chave|null × 3] }
   */
  estado(e) {
    const f = { ...this.estilo.fechada, ...(e.forma || {}) };
    if (this.estilo.flutuante) f.tr = 0;
    f.w = Math.min(f.w, this.Wu - 24);
    const eraCompacta = this.compacta;
    this.compacta = e.compacta !== false;
    if (this.compacta && !eraCompacta) this.fechouEm = performance.now();
    this.irPara(f);

    const ativas = new Set(e.camadas || []);
    for (const [nome, c] of Object.entries(this.camadas)) {
      c.el.classList.toggle("ativa", ativas.has(nome));
    }

    this.alvosBolhas = e.bolhas || [null, null, null];
    this.aplicarBolhas();
  }

  aplicarBolhas() {
    this.bolhas.forEach((b, i) => {
      const alvo = this.compacta ? this.alvosBolhas[i] || null : null;
      b.atualizar(alvo);
    });
  }

  irPara(g) {
    const igual = ["w", "h", "tr", "br"].every((k) => Math.abs(this.alvo[k] - g[k]) < 0.01);
    if (igual) return;
    const crescendo = g.w * g.h > this.atual.w * this.atual.h;
    this.alvo = g;
    const v = Math.max(0.25, this.velocidade);
    if (this.reduzido) { this.resposta = 0.22; this.amortecimento = 1; }
    else if (crescendo) { this.resposta = 0.48 / v; this.amortecimento = 0.78; }
    else { this.resposta = 0.38 / v; this.amortecimento = 1; }
    this.ultimo = null;
    this.acordar();
  }

  acordar() {
    if (this.rodando || !this.visivel) return;
    this.rodando = true;
    this.ultimo = null;
    requestAnimationFrame((t) => this.quadro(t));
  }

  quadro(agora) {
    if (!this.visivel) { this.rodando = false; return; }
    const dt = Math.min(1 / 30, Math.max(1 / 240, this.ultimo == null ? 1 / 60 : (agora - this.ultimo) / 1000));
    this.ultimo = agora;
    const omega = (2 * Math.PI) / this.resposta;
    const k = omega * omega;
    const c = 2 * this.amortecimento * omega;
    const passos = 4, h = dt / passos;
    const x = this.atual, v = this.vel, alvo = this.alvo;
    for (let i = 0; i < passos; i++) {
      for (const p of ["w", "h", "tr", "br"]) {
        const a = -k * (x[p] - alvo[p]) - c * v[p];
        v[p] += a * h;
        x[p] += v[p] * h;
      }
    }
    x.tr = Math.max(0, x.tr); x.br = Math.max(0, x.br); x.h = Math.max(1, x.h);
    let molaAtiva = true;
    if (Math.abs(x.w - alvo.w) < 0.2 && Math.abs(x.h - alvo.h) < 0.2 && Math.abs(v.w) < 1 && Math.abs(v.h) < 1) {
      this.atual = { ...alvo };
      this.vel = { w: 0, h: 0, tr: 0, br: 0 };
      molaAtiva = false;
    }
    let bolhasAtivas = false;
    for (const b of this.bolhas) bolhasAtivas = b.passo(agora) || bolhasAtivas;
    this.desenhar();
    if (molaAtiva || bolhasAtivas) requestAnimationFrame((t) => this.quadro(t));
    else this.rodando = false;
  }

  /** Para o laço quando o palco sai da tela; retoma do ponto em que estava. */
  definirVisivel(v) {
    this.visivel = v;
    if (v) this.acordar();
  }

  desenhar() {
    const g = this.atual, meio = this.meio, topo = this.estilo.topo;
    const largura = g.w + 2 * g.tr;
    const x0 = meio - largura / 2;
    const pecas = [];
    if (this.estilo.flutuante) pecas.push(pilula(x0, topo, largura, g.h, g.br));
    else pecas.push(formaNotch(x0, topo, largura, g.h, g.tr, g.br));

    for (const b of this.bolhas) {
      const juntar = !b.encadeada || b.engolindo || this.assentadas.has(0);
      const geo = b.geometria(g, meio, topo, juntar);
      if (!geo) {
        b.icone.style.opacity = "0";
        continue;
      }
      pecas.push(...geo.pecas);
      const sep = geo.separacao;
      b.icone.style.left = geo.centro[0] + "px";
      b.icone.style.top = geo.centro[1] + "px";
      b.icone.style.opacity = String(sep);
      b.icone.style.filter = sep < 1 && !this.reduzido ? `blur(${((1 - sep) * 5).toFixed(2)}px)` : "";
      b.icone.style.transform = `scale(${(0.7 + 0.3 * sep).toFixed(3)})`;
    }

    const d = pecas.map((p) => p.horario().texto(this.s)).join("");
    this.elIlha.style.clipPath = `path("${d}")`;
    this.elBordaPath.setAttribute("d", d);
    this.caixa = { x: (x0 - (this.estilo.flutuante ? 0 : 0)) * this.s, y: topo * this.s, w: largura * this.s, h: g.h * this.s };
    this.aoDesenhar?.(this.caixa);
  }
}

/* ---------- Roteiro: cenas que se repetem ---------- */

export class Roteiro {
  /**
   * @param {Ilha} ilha
   * @param {Array<{nome, legenda, passos: Array<{dur, estado}>}>} cenas
   */
  constructor(ilha, cenas, op = {}) {
    this.ilha = ilha;
    this.cenas = cenas;
    this.aoMudarCena = op.aoMudarCena;
    this.autoplay = !reduzirMovimento.matches && op.autoplay !== false;
    this.pausado = false;
    this.cena = 0;
    this.passo = 0;
    this.timer = null;
    this.restante = 0;
    this.visivel = false;
    reduzirMovimento.addEventListener?.("change", (e) => { if (e.matches) this.pausar(true); });
  }

  iniciar(cena = 0) {
    this.cena = cena;
    this.passo = 0;
    this.aoMudarCena?.(this.cena);
    this.executar();
  }

  executar() {
    clearTimeout(this.timer);
    const c = this.cenas[this.cena];
    const p = c.passos[this.passo];
    this.ilha.estado(p.estado);
    this.inicioPasso = performance.now();
    this.restante = p.dur * 1000;
    this.agendar();
  }

  agendar() {
    clearTimeout(this.timer);
    if (!this.visivel) return;
    const c = this.cenas[this.cena];
    const ultimo = this.passo >= c.passos.length - 1;
    if (ultimo && (this.pausado || !this.autoplay)) return; // fica no último quadro da cena
    if (this.pausado) return;
    this.inicioPasso = performance.now();
    this.timer = setTimeout(() => this.avancar(), this.restante);
  }

  avancar() {
    const c = this.cenas[this.cena];
    if (this.passo < c.passos.length - 1) {
      this.passo++;
    } else {
      this.cena = (this.cena + 1) % this.cenas.length;
      this.passo = 0;
      this.aoMudarCena?.(this.cena);
    }
    this.executar();
  }

  /** Pausa: para no estado atual (a ilha termina o movimento em curso e assenta). */
  pausar(p) {
    this.pausado = p;
    if (p) {
      clearTimeout(this.timer);
      this.restante = Math.max(300, this.restante - (performance.now() - this.inicioPasso));
    } else {
      this.autoplay = true;
      this.agendar();
    }
  }

  /** Só roda enquanto o palco está visível e a aba aberta. */
  definirVisivel(v) {
    if (v === this.visivel) return;
    this.visivel = v;
    this.ilha.definirVisivel(v);
    if (v) {
      if (!this.iniciado) {
        this.iniciado = true;
        if (this.autoplay) this.iniciar(this.cena);
        else this.mostrarQuadro(this.cena);
      } else this.agendar();
    } else {
      clearTimeout(this.timer);
      this.restante = Math.max(300, this.restante - (performance.now() - (this.inicioPasso || performance.now())));
    }
  }

  irParaCena(i) {
    this.iniciado = true;
    this.iniciar(i);
  }

  /** Movimento reduzido: mostra o quadro representativo da cena, sem avançar sozinho. */
  mostrarQuadro(i) {
    clearTimeout(this.timer);
    this.cena = i;
    const c = this.cenas[i];
    this.passo = c.passos.length - 1;
    this.aoMudarCena?.(i);
    this.ilha.estado(c.passos[c.quadro ?? 0].estado);
  }

  /** Troca as cenas (por exemplo, ao mudar um ajuste da demonstração) e recomeça. */
  trocarCenas(cenas) {
    clearTimeout(this.timer);
    this.cenas = cenas;
    this.iniciado = true;
    this.iniciar(0);
  }
}
