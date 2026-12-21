/* Markdown mínimo para as notas de release e os Termos: títulos, parágrafos, listas, negrito,
 * itálico, código e links. Escapa o HTML antes de tudo. */

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  t = t.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, txt, url) => `<a href="${url}">${txt}</a>`);
  return t;
}

export function markdown(texto, { nivelMinimo = 2 } = {}) {
  const linhas = texto.replace(/\r\n?/g, "\n").split("\n");
  const html = [];
  let par = [], lista = null;
  const fecharPar = () => { if (par.length) { html.push(`<p>${inline(par.join(" "))}</p>`); par = []; } };
  const fecharLista = () => { if (lista) { html.push(`<${lista.tipo}>${lista.itens.map((i) => `<li>${inline(i)}</li>`).join("")}</${lista.tipo}>`); lista = null; } };

  for (const linha of linhas) {
    const titulo = /^(#{1,6})\s+(.*)$/.exec(linha);
    const item = /^\s*[-*]\s+(.*)$/.exec(linha);
    const num = /^\s*\d+[.)]\s+(.*)$/.exec(linha);
    if (titulo) {
      fecharPar(); fecharLista();
      const n = Math.min(6, Math.max(nivelMinimo, titulo[1].length + nivelMinimo - 1));
      const id = titulo[2].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      html.push(`<h${n} id="${id}">${inline(titulo[2])}</h${n}>`);
    } else if (item || num) {
      fecharPar();
      const tipo = item ? "ul" : "ol";
      if (lista && lista.tipo !== tipo) fecharLista();
      if (!lista) lista = { tipo, itens: [] };
      lista.itens.push((item || num)[1]);
    } else if (!linha.trim()) {
      fecharPar(); fecharLista();
    } else if (lista && /^\s{2,}\S/.test(linha)) {
      lista.itens[lista.itens.length - 1] += " " + linha.trim();
    } else {
      fecharLista();
      par.push(linha.trim());
    }
  }
  fecharPar(); fecharLista();
  return html.join("\n");
}
