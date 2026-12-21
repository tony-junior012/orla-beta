/* Comportamento comum: menu, topo, abas, copiar, dados da versão e índice das páginas de leitura. */
import { LINUX, RELEASES } from "./config.js";
import { carregarReleases, tamanhoLegivel } from "./releases.js";

/* ---------- Topo ---------- */

const topo = document.querySelector("[data-topo]");
if (topo) {
  const marcar = () => topo.classList.toggle("rolou", window.scrollY > 8);
  marcar();
  window.addEventListener("scroll", marcar, { passive: true });
}

const menu = document.querySelector("[data-menu]");
const nav = document.getElementById("nav-principal");
if (menu && nav) {
  const fechar = () => { nav.classList.remove("aberta"); menu.setAttribute("aria-expanded", "false"); };
  menu.addEventListener("click", () => {
    const abrir = !nav.classList.contains("aberta");
    nav.classList.toggle("aberta", abrir);
    menu.setAttribute("aria-expanded", String(abrir));
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) fechar(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("aberta")) { fechar(); menu.focus(); }
  });
}

/* ---------- Abas (Instalar) ---------- */

const abas = [...document.querySelectorAll('[role="tab"]')];
function escolherAba(aba, focar = false) {
  for (const a of abas) {
    const sel = a === aba;
    a.setAttribute("aria-selected", String(sel));
    a.tabIndex = sel ? 0 : -1;
    document.getElementById(a.getAttribute("aria-controls")).hidden = !sel;
  }
  if (focar) aba.focus();
}
abas.forEach((aba, i) => {
  aba.addEventListener("click", () => escolherAba(aba));
  aba.addEventListener("keydown", (e) => {
    let j = null;
    if (e.key === "ArrowRight") j = (i + 1) % abas.length;
    if (e.key === "ArrowLeft") j = (i - 1 + abas.length) % abas.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = abas.length - 1;
    if (j != null) { e.preventDefault(); escolherAba(abas[j], true); }
  });
});
const abaPorNome = (nome) => document.getElementById("aba-" + nome);
document.querySelectorAll("[data-aba-link]").forEach((link) => {
  link.addEventListener("click", () => { const a = abaPorNome(link.dataset.abaLink); if (a) escolherAba(a); });
});
if (location.hash === "#linux" && abaPorNome("linux")) {
  escolherAba(abaPorNome("linux"));
  document.getElementById("instalar")?.scrollIntoView();
}

/* ---------- Copiar ---------- */

async function copiar(texto, botao) {
  try {
    await navigator.clipboard.writeText(texto);
    botao.dataset.copiado = "";
    const antes = botao.textContent;
    botao.textContent = "Copiado";
    setTimeout(() => { botao.textContent = antes; delete botao.dataset.copiado; }, 1600);
  } catch {
    botao.textContent = "Selecione e copie";
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-copiar-de], [data-copiar]");
  if (!b) return;
  const texto = b.dataset.copiar ?? document.querySelector(b.dataset.copiarDe)?.textContent ?? "";
  copiar(texto.trim(), b);
});

/* ---------- Versão mais recente do macOS ---------- */

const precisaVersao = document.querySelector("[data-link-dmg], [data-versao-texto]");
if (precisaVersao) {
  carregarReleases({ usarApi: false }).then(({ releases }) => {
    const ultima = releases.find((r) => !r.pre_release);
    if (!ultima) return;
    const dmg = ultima.arquivos.find((a) => /^Orla-.*\.dmg$/.test(a.nome)) || ultima.arquivos.find((a) => a.nome.endsWith(".dmg"));
    const versao = ultima.tag.replace(/^v/, "");
    const data = new Date(ultima.publicada_em).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
    document.querySelectorAll("[data-versao-texto]").forEach((el) => { el.textContent = `Versão ${versao}, de ${data}.`; });
    if (!dmg) return;
    document.querySelectorAll("[data-link-dmg]").forEach((a) => { a.href = dmg.url; });
    document.querySelectorAll("[data-rotulo-dmg]").forEach((el) => { el.textContent = `Baixar Orla ${versao}`; });
    document.querySelectorAll("[data-detalhe-dmg]").forEach((el) => {
      el.innerHTML = `${dmg.nome}, ${tamanhoLegivel(dmg.tamanho)}, publicado em ${data}. <a href="${ultima.url}">Notas desta versão</a>.`;
    });
    if (dmg.sha256) {
      document.querySelectorAll("[data-sha]").forEach((el) => { el.textContent = dmg.sha256; });
      document.querySelectorAll("[data-hash]").forEach((el) => { el.hidden = false; });
    }
  }).catch(() => { /* sem dados: os links continuam apontando para a release mais recente no GitHub */ });
}

/* ---------- Linux: comandos só quando o repositório existir ---------- */

const alvoLinux = document.querySelector("[data-linux-comandos]");
if (alvoLinux && LINUX.repositorioApt) {
  const url = LINUX.repositorioApt.replace(/\/+$/, "");
  const bloco = (rotulo, cmd) => `
    <li><h4>${rotulo}</h4>
      <div class="comando"><pre><code>${cmd.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>
      <button class="copiar" type="button" data-copiar="${cmd.replace(/"/g, "&quot;")}">Copiar</button></div></li>`;
  alvoLinux.innerHTML = `
    <h3>Instalar pelo Terminal</h3>
    <p class="nota" style="margin-top:var(--e-2)">Um passo de cada vez. O repositório é assinado: o APT confere cada atualização com a chave do Orla.</p>
    <ol class="passos" style="margin-top:var(--e-5)">
      ${bloco("Baixe a chave do repositório", `sudo install -d -m 0755 /etc/apt/keyrings\nsudo wget -qO /etc/apt/keyrings/orla.gpg ${url}/orla.gpg`)}
      ${bloco("Adicione o repositório", `echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/orla.gpg] ${url} stable main" | sudo tee /etc/apt/sources.list.d/orla.list > /dev/null`)}
      ${bloco("Instale", "sudo apt update\nsudo apt install orla")}
    </ol>
    ${LINUX.pacoteDeb.url ? `<p class="nota">Sem o APT: <a href="${LINUX.pacoteDeb.url}">baixe o pacote .deb</a>${LINUX.pacoteDeb.tamanho ? ` (${LINUX.pacoteDeb.tamanho})` : ""} e instale com <code>sudo apt install ./orla_*.deb</code>. Assim as atualizações não chegam sozinhas.</p>` : ""}`;
  alvoLinux.hidden = false;
  document.querySelector("[data-linux-fechado]")?.setAttribute("hidden", "");
  document.querySelectorAll(".estado.fechado").forEach((el) => { el.textContent = "Beta"; el.classList.remove("fechado"); });
}

/* ---------- Índice das páginas de leitura ---------- */

const indice = document.querySelector("[data-indice]");
if (indice) {
  const links = [...indice.querySelectorAll('a[href^="#"]')];
  const secoes = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
      links.forEach((a) => { if (a.hasAttribute("aria-current")) a.setAttribute("aria-current", "true"); });
    }
  }, { rootMargin: "-20% 0px -70% 0px" });
  secoes.forEach((s) => obs.observe(s));
}

export { RELEASES };
