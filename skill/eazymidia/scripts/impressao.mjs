/* A impressão digital de um modelo: um código curto que muda quando muda qualquer coisa que altere o desenho.
   A conferência grava a impressão do que foi fotografado, a aprovação guarda a do que o usuário viu, e a arte compara com a de agora.
   Cada variação tem a sua: criar a variação "c" não mexe na aprovação da "a" e da "b". Pelo mesmo motivo só entra o que o modelo
   usa: uma classe, uma cor ou uma fonte nova, acrescentada para outro modelo, não derruba os que já foram aprovados. */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { partirSeletores } from './limpar.mjs';

const enxuto = (t) => String(t || '').replace(/\r\n?/g, '\n').replace(/\s+/g, ' ').trim();
const palavra = (p, t) => new RegExp('(^|[^\\w-])' + p.replace(/[-]/g, '\\-') + '($|[^\\w-])').test(t);

function regrasDe(css) {
  const c = String(css || '').replace(/\/\*[\s\S]*?\*\//g, ''), out = [];
  let i = 0;
  while (i < c.length) {
    const abre = c.indexOf('{', i); if (abre < 0) break;
    let nivel = 1, j = abre + 1;
    while (j < c.length && nivel > 0) { if (c[j] === '{') nivel++; else if (c[j] === '}') nivel--; j++; }
    out.push({ sel: enxuto(c.slice(i, abre)), corpo: c.slice(abre + 1, j - 1) }); i = j;
  }
  return out;
}
/* separa as declarações sem quebrar no ponto e vírgula de dentro de aspas ou parênteses */
function declaracoes(corpo) {
  const out = []; let nivel = 0, aspas = '', ini = 0;
  for (let i = 0; i < corpo.length; i++) {
    const ch = corpo[i];
    if (aspas) { if (ch === aspas) aspas = ''; } else if (ch === '"' || ch === "'") aspas = ch;
    else if (ch === '(') nivel++; else if (ch === ')') nivel--;
    else if (ch === ';' && nivel === 0) { out.push(corpo.slice(ini, i)); ini = i + 1; }
  }
  out.push(corpo.slice(ini));
  return out.map(enxuto).filter(Boolean);
}
/* o seletor pode alcançar alguma coisa deste modelo, nesta variação? Na dúvida, sim. */
function alcanca(sel, mod, k, dinamico) {
  const s = sel.replace(/:(not|is|where|has)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '');
  return (s.match(/\.-?[_a-zA-Z][\w-]*/g) || []).every((x) => {
    const c = x.slice(1);
    if (/^(pk|fmt)-/.test(c)) return true;
    if (c.startsWith('md-')) return c === 'md-' + mod.id;
    if (c.startsWith('var-')) return c === 'var-' + k;
    return dinamico || palavra(c, mod.html);
  });
}
async function conteudo(dir, arq) { const a = path.join(dir, arq); return existsSync(a) ? createHash('sha256').update(await readFile(a)).digest('hex') : 'falta'; }

async function uma(M, mod, k) {
  const dinamico = /class\s*=\s*("[^"]*\{\{|'[^']*\{\{)/.test(mod.html), fixas = [], variaveis = [];
  for (const r of regrasDe(M.base + '\n' + mod.css)) {
    const sels = r.sel[0] === '@' ? [r.sel] : partirSeletores(r.sel).filter((s) => alcanca(s, mod, k, dinamico));
    if (!sels.length) continue;
    const ds = declaracoes(r.corpo), comuns = ds.filter((d) => !d.startsWith('--')), sel = sels.map(enxuto).join(', ');
    if (comuns.length) fixas.push(sel + '{' + comuns.join(';') + '}');
    ds.filter((d) => d.startsWith('--')).forEach((d) => variaveis.push({ nome: d.slice(0, d.indexOf(':')).trim(), txt: sel + '{' + d + '}', usada: false }));
  }
  /* variável de cor que ninguém usa neste modelo fica de fora; uma variável pode apontar para outra */
  let texto = mod.html + '\n' + fixas.join('\n'), mudou = true;
  while (mudou) { mudou = false; for (const v of variaveis) if (!v.usada && palavra(v.nome, texto)) { v.usada = mudou = true; texto += '\n' + v.txt; } }
  const f = M.marca.fontes || {}, usaFonte = (n) => !!n && (n === f.texto || texto.includes(n));
  const url = f.url || '', familias = url.match(/family=[^&]+/g);
  const fontes = {
    texto: f.texto || '',
    url: familias ? familias.filter((x) => { let n = x.slice(7).split(':')[0].replace(/\+/g, ' '); try { n = decodeURIComponent(n); } catch (e) {} return usaFonte(n); }) : url,
    arquivos: (f.arquivos || []).filter((a) => usaFonte(a.familia)).map((a) => [a.familia, a.arquivo, a.peso || 400, a.estilo || 'normal'])
  };
  const logos = {};
  if (palavra('logo', mod.html) && M.marca.logo && M.marca.logo.arquivo) logos[''] = await conteudo(M.dir, M.marca.logo.arquivo);
  for (const t of mod.html.match(/\{\{logo:(\w+)\}\}/g) || []) { const n = t.slice(7, -2), l = (M.marca.logos || {})[n]; if (l) logos[n] = await conteudo(M.dir, l.arquivo); }
  const tudo = {
    html: enxuto(mod.html), css: fixas, variaveis: variaveis.filter((v) => v.usada).map((v) => v.txt), fontes, logos,
    cores: (M.marca.cores || []).filter((c) => mod.html.includes('{{cor:' + c.k + '}}')).map((c) => [c.k, c.hex.toUpperCase()]),
    campos: (mod.campos || []).map((c) => [c.k, c.tipo]), opcoes: (mod.opcoes || []).map((o) => [o.k, !!o.padrao]), fotos: (mod.fotos || []).map((x) => [x.k, x.tipo || ''])
  };
  return createHash('sha256').update(JSON.stringify(tudo)).digest('hex').slice(0, 16);
}

/* { chave da variação: impressão }. Modelo sem variações usa a chave vazia. */
export async function impressoes(M, mod) {
  const vs = mod.variacoes && mod.variacoes.length ? mod.variacoes.filter((v) => !v.retirada) : [{ k: '' }], out = {};
  for (const v of vs) out[v.k] = await uma(M, mod, v.k);
  return out;
}
