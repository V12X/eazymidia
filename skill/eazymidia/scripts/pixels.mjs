/* Lê o print da folha (PNG) e mede, nos pixels, a maior área chapada sem nada de cada peça e o contraste de cada texto.
   Chapada = quadradinhos de 30 px da arte em que a cor não muda. Foto, texto, retícula e traço quebram a área. */
import { inflateSync } from 'node:zlib';

export function lerPNG(b) {
  if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error('não é PNG');
  let p = 8, w = 0, h = 0, tipo = 0; const idat = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('ascii', p + 4, p + 8);
    if (t === 'IHDR') { w = b.readUInt32BE(p + 8); h = b.readUInt32BE(p + 12); tipo = b[p + 17]; if (b[p + 16] !== 8 || b[p + 20]) throw new Error('PNG fora do esperado'); }
    else if (t === 'IDAT') idat.push(b.subarray(p + 8, p + 8 + n));
    else if (t === 'IEND') break;
    p += 12 + n;
  }
  const c = tipo === 6 ? 4 : tipo === 2 ? 3 : tipo === 4 ? 2 : tipo === 0 ? 1 : 0;
  if (!c) throw new Error('PNG com paleta não é lido');
  const raw = inflateSync(Buffer.concat(idat)), passo = w * c, d = new Uint8Array(h * passo);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (passo + 1)], o = y * (passo + 1) + 1, l = y * passo, a = l - passo;
    for (let x = 0; x < passo; x++) {
      const esq = x >= c ? d[l + x - c] : 0, cima = y ? d[a + x] : 0, diag = y && x >= c ? d[a + x - c] : 0;
      let v = raw[o + x];
      if (f === 1) v += esq; else if (f === 2) v += cima; else if (f === 3) v += (esq + cima) >> 1;
      else if (f === 4) { const pa = Math.abs(cima - diag), pb = Math.abs(esq - diag), pc = Math.abs(esq + cima - 2 * diag); v += pa <= pb && pa <= pc ? esq : pb <= pc ? cima : diag; }
      d[l + x] = v & 255;
    }
  }
  return { w, h, c, d };
}

/* quadro: onde a peça está no print (px do print). escala: 0.5 na folha. seguro: px da arte livres em cima e embaixo (story). */
export function maiorChapado(img, quadro, escala, seguro) {
  const cel = Math.max(2, Math.round(30 * escala)), col = Math.floor(quadro.w / cel), lin = Math.floor(quadro.h / cel);
  const y0 = Math.ceil((seguro || 0) * escala / cel), y1 = lin - y0, classe = new Int32Array(col * lin).fill(-1), cont = new Map();
  const canais = Math.min(3, img.c);
  for (let cy = y0; cy < y1; cy++) for (let cx = 0; cx < col; cx++) {
    const mn = [255, 255, 255], mx = [0, 0, 0], sm = [0, 0, 0]; let n = 0;
    for (let y = 0; y < cel; y++) { const py = quadro.y + cy * cel + y; if (py >= img.h) continue; for (let x = 0; x < cel; x++) { const px = quadro.x + cx * cel + x; if (px >= img.w) continue; const i = (py * img.w + px) * img.c; for (let k = 0; k < canais; k++) { const v = img.d[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; sm[k] += v; } n++; } }
    if (!n) continue;
    if (mx[0] - mn[0] > 10 || mx[1] - mn[1] > 10 || mx[2] - mn[2] > 10) continue;
    const r = sm[0] / n, g = canais > 1 ? sm[1] / n : r, b = canais > 2 ? sm[2] / n : r;
    const id = (Math.round(r / 12) << 16) | (Math.round(g / 12) << 8) | Math.round(b / 12);
    classe[cy * col + cx] = id; cont.set(id, (cont.get(id) || 0) + 1);
  }
  const total = col * (y1 - y0); let melhor = null;
  for (const [id, q] of cont) {
    if (q < total * 0.04) continue;
    const alt = new Int32Array(col);
    for (let y = y0; y < y1; y++) {
      for (let x = 0; x < col; x++) alt[x] = classe[y * col + x] === id ? alt[x] + 1 : 0;
      const pilha = [];
      for (let x = 0; x <= col; x++) {
        const hx = x < col ? alt[x] : 0; let ini = x;
        while (pilha.length && pilha[pilha.length - 1].h > hx) { const t = pilha.pop(), ar = t.h * (x - t.x); if (!melhor || ar > melhor.area) melhor = { area: ar, x: t.x, y: y - t.h + 1, w: x - t.x, h: t.h, id }; ini = t.x; }
        if (!pilha.length || pilha[pilha.length - 1].h < hx) pilha.push({ h: hx, x: ini });
      }
    }
  }
  if (!melhor) return null;
  const hex = '#' + [melhor.id >> 16, (melhor.id >> 8) & 255, melhor.id & 255].map((v) => ('0' + Math.min(255, v * 12).toString(16)).slice(-2)).join('').toUpperCase();
  const k = cel / escala;
  return { pct: Math.round(100 * melhor.area / total), x: Math.round(melhor.x * k), y: Math.round(melhor.y * k), w: Math.round(melhor.w * k), h: Math.round(melhor.h * k), cor: hex };
}

/* Contraste de cada texto com o que está atrás dele. img: o print sem as letras. textos: cor e lugar de cada trecho, medidos na página.
   Vale o pior quarto da área (texto sobre foto pode sumir só de um lado); em texto girado vale a metade, porque a caixa pega o entorno.
   Letra grande (66 px, ou 52 em negrito, que no celular dão os 24 e 18,7 da norma) pede 3; a menor pede 4,5. */
const canal = new Float64Array(256).map((_, i) => { const v = i / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
const luz = (r, g, b) => 0.2126 * canal[r] + 0.7152 * canal[g] + 0.0722 * canal[b];
export function contrastes(img, textos) {
  const pior = new Map();
  for (const t of textos) {
    const vs = [], a = Math.min(1, t.cor.a), mix = (f, b) => Math.max(0, Math.min(255, Math.round(f * a + b * (1 - a))));
    for (const q of t.caixas) {
      const x1 = Math.min(img.w, Math.floor(q.x + q.w)), y1 = Math.min(img.h, Math.floor(q.y + q.h)), passo = Math.max(1, Math.floor(Math.sqrt(q.w * q.h / 6000)));
      for (let y = Math.max(0, Math.ceil(q.y)); y < y1; y += passo) for (let x = Math.max(0, Math.ceil(q.x)); x < x1; x += passo) {
        const i = (y * img.w + x) * img.c, r = img.d[i], g = img.c > 2 ? img.d[i + 1] : r, b = img.c > 2 ? img.d[i + 2] : r;
        const lf = luz(r, g, b), lt = luz(mix(t.cor.r, r), mix(t.cor.g, g), mix(t.cor.b, b));
        vs.push((Math.max(lf, lt) + 0.05) / (Math.min(lf, lt) + 0.05));
      }
    }
    if (!vs.length) continue;
    vs.sort((x, y) => x - y);
    const valor = Math.floor(vs[Math.floor((vs.length - 1) * (t.girado ? 0.5 : 0.25))] * 10) / 10, minimo = t.px >= 66 || (t.forte && t.px >= 52) ? 3 : 4.5, m = pior.get(t.k);
    if (!m || valor / minimo < m.valor / m.minimo) pior.set(t.k, { k: t.k, campo: t.campo, trecho: t.trecho, valor, minimo });
  }
  return [...pior.values()];
}
