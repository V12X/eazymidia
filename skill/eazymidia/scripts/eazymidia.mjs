#!/usr/bin/env node
/* eazymidia: numera, confere e aprova os modelos de uma marca e gera o PNG das artes.

   node eazymidia.mjs modelos  <pasta-do-projeto>                    em que etapa a marca está e a lista numerada dos modelos
   node eazymidia.mjs amostra  <pasta-do-projeto> [--titulo "…"] [--texto "…"]   folha com cores, logo e propostas de fonte, para aprovar o sistema
   node eazymidia.mjs checar   <pasta-do-projeto>                    escrita dos modelos, sem abrir o navegador
   node eazymidia.mjs numerar  <pasta-do-projeto>                    dá número aos modelos que ainda não têm (número não muda depois)
   node eazymidia.mjs conferir <pasta-do-projeto> <nº|id>|--todos    folha nos três formatos + medidas + régua de desenho
   node eazymidia.mjs catalogo <pasta-do-projeto> [--variacoes] [--aprovados]   folha numerada com todos os modelos
   node eazymidia.mjs aprovar  <pasta-do-projeto> sistema|<nº>|<nº+letra>… [--desfazer]   registra o que o usuário aprovou
   node eazymidia.mjs arte     <pasta-do-post> [--marca <pasta>]    PNG no tamanho real a partir do arte.json

   Modelo se chama pelo número (3) e variação pela letra (3b). Pede Node 22 ou mais novo e o Google Chrome.
   Não envia nada para fora da máquina, a não ser o pedido das fontes quando marca.json aponta um endereço de fontes. */
import { readFile, writeFile, readdir, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir, abrirNavegador } from './navegador.mjs';
import { limparHTML, limparCSS } from './limpar.mjs';
import { lerPNG, maiorChapado } from './pixels.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ALT = { '4:5': 1350, '1:1': 1080, '9:16': 1920 };
const FORMATOS = Object.keys(ALT);
/* régua de desenho: abaixo ou acima disto a conferência chama a atenção. São sinais para olhar, não veredito. */
/* Calibrada em dois pacotes da mesma marca, um aprovado e um reprovado pelo dono: no aprovado, 8 de 10 títulos passam de 90 px
   e nenhuma área chapada vazia passa de 20% da arte; no reprovado, 7 de 10 títulos ficam abaixo e as áreas vazias chegam a 31%. */
const REGUA = { tituloMin: 0.083, vazioMax: 20, encolheu: 0.78, letraMin: 18 };

const args = process.argv.slice(2), cmd = args[0];
const tem = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const diz = (...a) => console.log(...a);
function sair(msg) { console.error('Erro: ' + msg); process.exit(2); }

/* ---------- leitura da pasta da marca ---------- */
async function json(arq) { try { return JSON.parse(await readFile(arq, 'utf8')); } catch (e) { throw new Error(path.basename(arq) + ' não é um JSON válido: ' + e.message); } }
async function tamanhoPNG(arq) { const b = await readFile(arq); if (b.length > 24 && b.toString('ascii', 1, 4) === 'PNG') return { largura: b.readUInt32BE(16), altura: b.readUInt32BE(20) }; return null; }

async function lerMarca(dir) {
  dir = path.resolve(dir);
  if (!existsSync(path.join(dir, 'marca.json'))) throw new Error('Não achei marca.json em ' + dir + '. A marca precisa ter passado pelo passo "Escrever a base" do cadastro.');
  const marca = await json(path.join(dir, 'marca.json')), avisos = [];
  if (!/^[a-z][a-z0-9-]*$/.test(marca.id || '')) throw new Error('marca.json: "id" precisa ser minúsculo, sem espaço nem acento (ex.: "padaria-sol").');
  if (!Array.isArray(marca.cores) || !marca.cores.length) throw new Error('marca.json: falta a lista "cores".');
  marca.fontes = marca.fontes || {};
  if (marca.logo && marca.logo.arquivo) {
    const arq = path.join(dir, marca.logo.arquivo);
    if (!existsSync(arq)) avisos.push('A logo ' + marca.logo.arquivo + ' não existe na pasta da marca.');
    else {
      const t = await tamanhoPNG(arq);
      if (t) { marca.logo.largura = t.largura; marca.logo.altura = t.altura; }
      else if (!marca.logo.largura || !marca.logo.altura) avisos.push('A logo não é PNG: informe "largura" e "altura" em marca.json, ou converta para PNG de fundo transparente.');
      marca.logo.src = '/marca/' + marca.logo.arquivo.split(path.sep).join('/');
    }
  } else avisos.push('marca.json não aponta a logo ("logo": { "arquivo": "logo/logo.png" }).');
  /* outras versões da logo, para <img src="{{logo:nome}}">: "logos": { "colorida": "logo/arquivo.png" } */
  Object.keys(marca.logos || {}).forEach((k) => { const a = marca.logos[k], arq = typeof a === 'string' ? a : a.arquivo; if (!existsSync(path.join(dir, arq))) avisos.push('A logo "' + k + '" (' + arq + ') não existe na pasta.'); marca.logos[k] = { arquivo: arq, src: '/marca/' + arq.split(path.sep).join('/') }; });
  (marca.fontes.arquivos || []).forEach((a) => { a.src = '/marca/' + a.arquivo; if (!existsSync(path.join(dir, a.arquivo))) avisos.push('O arquivo de fonte ' + a.arquivo + ' não existe.'); });
  if (!marca.fontes.url && !(marca.fontes.arquivos || []).length) avisos.push('marca.json não tem endereço nem arquivo de fonte: a arte sai com a letra que a máquina tiver.');
  const dFotos = path.join(dir, 'fotos');
  marca.fotos = existsSync(dFotos) ? (await readdir(dFotos)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => ({ k: f.replace(/\.[^.]+$/, ''), src: '/marca/fotos/' + encodeURIComponent(f) })) : [];
  const dMod = path.join(dir, 'modelos');
  const base = existsSync(path.join(dMod, 'base.css')) ? await readFile(path.join(dMod, 'base.css'), 'utf8') : '';
  if (!base) avisos.push('Falta modelos/base.css (as cores e as letras comuns aos modelos).');
  const modelos = [];
  for (const f of existsSync(dMod) ? (await readdir(dMod)).filter((x) => x.endsWith('.json')).sort() : []) {
    const id = f.replace(/\.json$/, ''), m = await json(path.join(dMod, f));
    for (const ext of ['html', 'css']) { const a = path.join(dMod, id + '.' + ext); if (!existsSync(a)) throw new Error('Falta modelos/' + id + '.' + ext); m[ext] = await readFile(a, 'utf8'); }
    if (m.id !== id) avisos.push('modelos/' + f + ': o "id" (' + m.id + ') é diferente do nome do arquivo.');
    m.id = id; modelos.push(m);
  }
  const pos = (m) => { const i = (marca.ordem || []).indexOf(m.id); return i < 0 ? 999 : i; };
  modelos.sort((a, b) => (a.n || 1e6) - (b.n || 1e6) || pos(a) - pos(b) || a.id.localeCompare(b.id));
  return { dir, marca, base, modelos, avisos };
}
const LETRAS = 'abcdefghijklmnopqrstuvwxyz';
const aprovado = (m) => m.situacao === 'aprovado';
const chamar = (m) => (m.n ? 'modelo ' + m.n : 'modelo ' + m.id);
const hoje = () => { const d = new Date(), z = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
/* "3", 3, "3b" ou o id do modelo. Devolve o modelo e, se veio letra, a chave da variação. */
function achar(M, ref) {
  const t = String(ref == null ? '' : ref).trim(), m = t.match(/^(\d+)\s*([a-zA-Z])?$/);
  if (m) {
    const mod = M.modelos.find((x) => x.n === +m[1]);
    if (!mod) return { erro: 'não existe o modelo ' + m[1] + '. Rode "modelos" para ver a lista.' };
    if (!m[2]) return { mod };
    const v = (mod.variacoes || [])[LETRAS.indexOf(m[2].toLowerCase())];
    if (v && v.retirada) return { erro: 'a variação ' + m[1] + m[2].toLowerCase() + ' foi retirada.' };
    return v ? { mod, variacao: v.k } : { erro: 'o modelo ' + mod.n + ' não tem a variação ' + m[2].toLowerCase() + ' (tem ' + (mod.variacoes || []).map((x, i) => (x.retirada ? '' : LETRAS[i])).filter(Boolean).join(', ') + ').' };
  }
  const mod = M.modelos.find((x) => x.id === t);
  return mod ? { mod } : { erro: 'não existe o modelo "' + t + '". Rode "modelos" para ver a lista.' };
}
async function gravarModelo(M, id, muda) {
  const arq = path.join(M.dir, 'modelos', id + '.json'), j = await json(arq);
  muda(j); await writeFile(arq, JSON.stringify(j, null, 2) + '\n');
}
async function usos(M) {
  /* posts/ é a pasta atual; artes/ é a dos projetos feitos antes da mudança. */
  const pastas = [];
  for (const nome of ['artes', 'posts']) { const d = path.join(M.dir, nome); if (existsSync(d)) for (const p of await readdir(d)) pastas.push({ d, p }); }
  pastas.sort((x, y) => x.p.localeCompare(y.p));
  const out = {};
  for (const { d, p } of pastas) {
    const a = path.join(d, p, 'arte.json'); if (!existsSync(a)) continue;
    let A; try { A = JSON.parse(await readFile(a, 'utf8')); } catch (e) { continue; }
    if (A.teste) continue;
    (A.telas && A.telas.length ? A.telas : [A]).forEach((t) => {
      const r = achar(M, t.modelo || A.modelo); if (r.erro) return;
      const vk = r.variacao || t.variacao || A.variacao || ((r.mod.variacoes || [])[0] || {}).k || '', o = out[r.mod.id] = out[r.mod.id] || { n: 0, ultima: '', porVar: {} };
      o.n++; o.ultima = p; o.porVar[vk] = (o.porVar[vk] || 0) + 1;
    });
  }
  return out;
}

/* ---------- escrita: o que dá para ver sem desenhar ---------- */
function checar(M) {
  const out = [], id = M.marca.id;
  const b = limparCSS(M.base, '.pk-' + id, null);
  b.avisos.forEach((a) => out.push('base.css: ' + a));
  if (/\.pk-[\w-]+\s*\{[^}]*\b(height|width)\s*:\s*\d+px/.test(M.base.replace(/\/\*[\s\S]*?\*\//g, '').split('}').filter((r) => new RegExp('^\\s*\\.pk-' + id + '\\s*\\{').test(r)).join('}'))) out.push('base.css: a raiz .pk-' + id + ' fixa largura ou altura em px. Tire: o tamanho vem do formato, e altura fixa quebra o quadrado e o story.');
  const reservadas = new Set(['site', 'marca', 'item', 'n', 'nn', 'a', 'b', 'c', 'd', 'logo']);
  for (const m of M.modelos) {
    const p = (t) => out.push(m.id + ': ' + t);
    limparHTML(m.html).avisos.forEach((a) => p('HTML, ' + a));
    limparCSS(m.css, '.pk-' + id + '.md-' + m.id, null).avisos.forEach((a) => p('CSS, ' + a));
    if (new RegExp('\\.pk-' + id + '\\.md-' + m.id + '\\s*\\{[^}]*\\bheight\\s*:\\s*\\d+px').test(m.css)) p('CSS, a raiz do modelo fixa a altura em px: use var(--H) ou nada.');
    const campos = m.campos || [], opcoes = m.opcoes || [], fotos = m.fotos || [], ks = new Set();
    if (!m.n) p('ainda sem número: rode "numerar".');
    else if (M.modelos.filter((x) => x.n === m.n).length > 1) p('o número ' + m.n + ' está em mais de um modelo.');
    if (m.situacao && !['rascunho', 'aprovado', 'retirado'].includes(m.situacao)) p('"situacao" precisa ser rascunho, aprovado ou retirado.');
    if (!m.nome) p('falta "nome".');
    if (!m.uso) p('falta "uso" (para que tipo de post o modelo serve): sem isso não dá para escolher o modelo num pedido.');
    if (!m.de || !m.de.length) p('falta "de" (de qual referência o modelo saiu).');
    [...campos, ...opcoes, ...fotos].forEach((c) => { if (!c.k || !/^\w+$/.test(c.k)) p('chave inválida: ' + JSON.stringify(c.k)); else if (ks.has(c.k)) p('chave repetida: ' + c.k); ks.add(c.k); });
    campos.forEach((c) => {
      if (!['linha', 'texto', 'lista'].includes(c.tipo)) p('campo ' + c.k + ': "tipo" precisa ser linha, texto ou lista.');
      if (c.exemplo === undefined || !String(c.exemplo).trim()) p('campo ' + c.k + ': falta o "exemplo".');
      if (!c.max) p('campo ' + c.k + ': falta o "max".');
      else if (c.tipo === 'lista' ? String(c.exemplo || '').split('\n').filter((l) => l.trim()).length > c.max : String(c.exemplo || '').replace(/\*/g, '').length > c.max) p('campo ' + c.k + ': o exemplo passa do próprio "max".');
    });
    const nd = campos.filter((c) => c.destaque).length;
    if (nd !== 1) p('precisa de exatamente um campo com "destaque": true (tem ' + nd + ').');
    const usados = new Set();
    m.html.replace(/\{\{[#^/]?(?:cada:|foto:|cor:)?(\w+)\}\}/g, (_, k) => { usados.add(k); return ''; });
    (m.html.match(/\{\{logo:(\w+)\}\}/g) || []).forEach((t) => { const k = t.slice(7, -2); if (!(M.marca.logos || {})[k]) p('o HTML usa {{logo:' + k + '}}, mas marca.json não tem essa logo em "logos".'); });
    usados.forEach((k) => { if (!ks.has(k) && !reservadas.has(k) && k !== 'cada' && !M.marca.cores.some((c) => c.k === k)) p('o HTML usa {{' + k + '}}, que não está em campos, opções nem fotos.'); });
    ks.forEach((k) => { if (!usados.has(k)) p('"' + k + '" está declarado mas o HTML não usa.'); });
    campos.forEach((c) => { if (usados.has(c.k) && !new RegExp('data-campo=["\']' + c.k + '["\']').test(m.html)) p('campo ' + c.k + ': o bloco não tem data-campo="' + c.k + '", então a conferência não consegue medi-lo.'); });
    fotos.forEach((f) => { if (!f.exemplo) p('foto ' + f.k + ': falta "exemplo" (o nome de uma foto em fotos/).'); else if (!M.marca.fotos.some((x) => x.k === f.exemplo)) p('foto ' + f.k + ': não existe fotos/' + f.exemplo + '.* (a folha sai com a foto cinza de espera).'); });
    if (!(m.variacoes || []).length) p('sem variações: dê ao menos uma, mesmo que seja só a padrão.');
  }
  return out;
}

/* ---------- peças ---------- */
function noLimite(mod) {
  const v = {};
  (mod.campos || []).forEach((c) => {
    const ex = String(c.exemplo || ''), max = c.max || 0;
    if (!max || !ex.trim()) return;
    if (c.tipo === 'lista') { const it = ex.split('\n').filter((l) => l.trim()); const o = []; for (let i = 0; o.length < max && it.length; i++) o.push(it[i % it.length]); v[c.k] = o.join('\n'); return; }
    const linhas = ex.split('\n'), pal = ex.replace(/\n/g, ' ').split(/\s+/).filter(Boolean);
    let t = ex.replace(/\n/g, ' ');
    for (let i = 0; pal.length && t.replace(/\*/g, '').length + pal[i % pal.length].replace(/\*/g, '').length + 1 <= max; i++) t += ' ' + pal[i % pal.length];
    if (linhas.length > 1) { const ps = t.split(' '), por = Math.ceil(ps.length / linhas.length), o = []; for (let i = 0; i < ps.length; i += por) o.push(ps.slice(i, i + por).join(' ')); t = o.join('\n'); }
    if ((t.match(/\*/g) || []).length % 2) t = t.slice(0, t.lastIndexOf('*')) + t.slice(t.lastIndexOf('*') + 1);
    v[c.k] = t;
  });
  return v;
}
function pecasDoModelo(mod, comLimite) {
  const todas = mod.variacoes && mod.variacoes.length ? mod.variacoes : [{ k: '', nome: '' }], out = [];
  const vs = todas.map((v, i) => Object.assign({ letra: (mod.n || '') + (todas.length > 1 ? LETRAS[i] : '') }, v)).filter((v) => !v.retirada);
  const nome = (v) => (v.letra ? v.letra + ' ' : '') + (v.nome || '');
  FORMATOS.forEach((f) => out.push({ rotulo: f + (nome(vs[0]) ? ' · ' + nome(vs[0]) : ''), modelo: mod.id, variacao: vs[0].k, formato: f, valores: {}, fotos: {} }));
  vs.slice(1).forEach((v, i) => out.push({ quebra: i === 0, rotulo: '4:5 · ' + nome(v), modelo: mod.id, variacao: v.k, formato: '4:5', valores: {}, fotos: {} }));
  if (comLimite) out.push({ quebra: vs.length < 2, limite: true, rotulo: '4:5 · texto no limite de cada campo', modelo: mod.id, variacao: vs[0].k, formato: '4:5', valores: noLimite(mod), fotos: {} });
  return out;
}

/* ---------- leitura das medidas ---------- */
const onde = (a) => a.rotulo || (a.formato + (a.variacao ? ', ' + a.variacao : ''));
/* a mesma frase em várias peças vira uma linha só, com a lista de onde aconteceu */
function agrupar(pares, total) {
  const m = new Map();
  pares.forEach(([o, t]) => { if (!m.has(t)) m.set(t, []); if (!m.get(t).includes(o)) m.get(t).push(o); });
  return [...m].map(([t, os]) => t + (total > 1 ? (os.length === total ? ' Em todas as peças.' : ' Em: ' + os.join('; ') + '.') : ''));
}
function defeitos(artes) {
  const out = [];
  artes.forEach((a) => {
    const o = onde(a), p = (t) => out.push([o, t]);
    if (a.semConteudo) p('A arte saiu vazia.');
    a.estouros.forEach((k) => p('O campo "' + k + '" não coube nem na letra mínima.'));
    a.letras.forEach((l) => { if (!a.estouros.includes(l.k) && l.usado < l.ideal * REGUA.encolheu) p('O campo "' + l.k + '" precisou cair de ' + l.ideal + 'px para ' + l.usado + 'px para caber.'); });
    a.fora.forEach((f) => p('O campo "' + f.k + '" passa ' + f.px + 'px da borda ' + f.lado + ' da arte e é cortado.'));
    a.seguranca.forEach((f) => p('"' + f.k + '" entra ' + f.px + 'px na área segura ' + f.lado + ' do story.'));
    a.vazios.forEach((k) => p('O campo "' + k + '" tem texto mas ficou sem tamanho.'));
    if (a.fotosFalhas) p(a.fotosFalhas + ' imagem não carregou.');
    (a.desenho ? a.desenho.fontes : []).forEach((f) => {
      if (f.carregou === 'nao') p('A fonte "' + f.familia + '" não carregou e o texto caiu numa fonte reserva.');
      if (!f.daMarca) p('Há texto em "' + f.familia + '", que não é fonte da marca.');
    });
  });
  return agrupar(out, artes.length);
}
function lugar(v, H) { const cy = (v.y + v.h / 2) / H, cx = (v.x + v.w / 2) / 1080; return (cy < 0.36 ? 'no alto' : cy > 0.64 ? 'embaixo' : 'no meio') + (v.w < 700 ? (cx < 0.4 ? ', à esquerda' : cx > 0.6 ? ', à direita' : '') : ''); }
const vezes = (d) => (d.maiorLetra / Math.max(1, d.menorLetra)).toFixed(1).replace('.', ',');
function nomeCor(hex, marca) {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = n(hex); let m = null;
  (marca.cores || []).forEach((c) => { const b = n(c.hex), d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); if (d <= 40 && (!m || d < m.d)) m = { d, nome: c.nome || c.k }; });
  return m ? m.nome.toLowerCase() : hex;
}
function regua(artes, marca) {
  const linhas = [], sinais = [], normais = artes.filter((a) => a.desenho && !a.limite);
  normais.forEach((a) => {
    const d = a.desenho, H = ALT[a.formato], o = onde(a), partes = [];
    if (d.destaque) partes.push('título principal em ' + d.destaque.px + 'px (' + (100 * d.destaque.px / 1080).toFixed(1).replace('.', ',') + '% da largura)');
    if (d.maiorLetra) partes.push('letras de ' + d.menorLetra + 'px a ' + d.maiorLetra + 'px (' + vezes(d) + ' vezes)');
    if (a.chapado) partes.push('maior área chapada sem nada: ' + a.chapado.pct + '% da arte, ' + lugar(a.chapado, H) + ', em ' + nomeCor(a.chapado.cor, marca));
    linhas.push(o + ': ' + partes.join('; ') + '.');
    if (d.destaque && d.destaque.px < REGUA.tituloMin * 1080) sinais.push([o, 'Título principal pequeno: ' + d.destaque.px + 'px, abaixo de ' + Math.round(REGUA.tituloMin * 1080) + 'px.']);
    if (d.menorLetra && d.menorLetra < REGUA.letraMin) sinais.push([o, 'Letra miúda: ' + d.menorLetra + 'px. Abaixo de ' + REGUA.letraMin + 'px não se lê no celular.']);
    if (a.chapado && a.chapado.pct > REGUA.vazioMax) sinais.push([o, 'Área chapada grande sem nada (' + a.chapado.pct + '% da arte, ' + lugar(a.chapado, H) + ').']);
    d.coresFora.forEach((c) => sinais.push([o, 'Cor fora da paleta: ' + c.hex + ' (' + c.onde + ').']));
    a.sobrepostos.forEach((x) => sinais.push([o, 'As caixas de "' + x[0] + '" e "' + x[1] + '" se sobrepõem.']));
  });
  return { linhas, sinais: agrupar(sinais, normais.length) };
}
function bloco(titulo, itens, vazio) { diz('\n' + titulo); if (itens.length) itens.forEach((t) => diz('- ' + t)); else diz('- ' + vazio); }

/* ---------- comandos ---------- */
async function comNavegador(M, fn) {
  const srv = await servir(AQUI, M.dir); let nav;
  try { nav = await abrirNavegador(); return await fn(srv, nav); }
  finally { if (nav) await nav.fechar(); srv.fechar(); }
}
const pedido = (M, extra) => Object.assign({ marca: M.marca, base: M.base, modelos: M.modelos }, extra);
async function proximaFolha(dir, id) {
  const d = path.join(dir, 'modelos', 'conferencia'); await mkdir(d, { recursive: true });
  const n = (await readdir(d)).filter((f) => f.indexOf(id + '-') === 0 && f.endsWith('.png')).length + 1;
  return path.join(d, id + '-' + String(n).padStart(2, '0') + '.png');
}

async function cmdChecar(dir) {
  const M = await lerMarca(dir), av = M.avisos.concat(checar(M));
  diz(M.marca.nome + ': ' + M.modelos.length + ' modelos, ' + M.marca.fotos.length + ' fotos na biblioteca.');
  bloco('Escrita', av, 'nada a corrigir.');
}

async function cmdConferir(dir, alvo) {
  const M = await lerMarca(dir);
  if (!alvo) sair('Diga o modelo (número ou id), ou --todos.');
  const um = alvo === '--todos' ? null : achar(M, alvo);
  if (um && um.erro) sair(um.erro);
  const mods = um ? [um.mod] : M.modelos;
  if (!mods.length) sair('A marca ainda não tem modelos.');
  const escrita = M.avisos.concat(checar(M));
  await comNavegador(M, async (srv, nav) => {
    for (const mod of mods) {
      const pecas = pecasDoModelo(mod, !tem('--sem-limite')), arq = await proximaFolha(M.dir, mod.id);
      srv.pedir(pedido(M, { escala: 0.5, largura: 1700, pecas }));
      const diag = await nav.fotografar(srv.base + '/folha.html', arq, 1700);
      const img = lerPNG(await readFile(arq));
      diag.artes.forEach((a, i) => { a.rotulo = pecas[i].rotulo; a.limite = !!pecas[i].limite; a.chapado = maiorChapado(img, a.quadro, 0.5, a.formato === '9:16' ? Math.round(ALT[a.formato] * 0.14) : 0); });
      await writeFile(arq.replace(/\.png$/, '.json'), JSON.stringify(diag.artes, null, 1));
      const r = regua(diag.artes, M.marca);
      diz('\n=== ' + (mod.n ? mod.n + ' · ' : '') + mod.id + ' · ' + (mod.nome || '') + ' ===');
      diz('Folha: ' + arq);
      bloco('Medidas (defeitos)', defeitos(diag.artes), 'nenhum defeito medido.');
      bloco('Régua de desenho (números)', r.linhas, 'sem números.');
      bloco('Sinais para olhar (confira na folha se é desenho ou defeito)', r.sinais, 'nenhum pela régua.');
      bloco('Escrita', escrita.filter((t) => t.indexOf(mod.id + ':') === 0 || !/^[\w-]+: /.test(t) || t.indexOf('base.css') === 0), 'nada a corrigir.');
    }
  });
  diz('\nAbra cada folha com a referência do modelo ao lado antes de dar o modelo como pronto.');
}

async function cmdCatalogo(dir) {
  const M = await lerMarca(dir), so = tem('--aprovados'), porVar = tem('--variacoes');
  const lista = M.modelos.filter((m) => m.situacao !== 'retirado' && (!so || aprovado(m)));
  if (!lista.length) sair(so ? 'A marca ainda não tem modelo aprovado.' : 'A marca ainda não tem modelos.');
  if (lista.some((m) => !m.n)) sair('Há modelo sem número. Rode: node eazymidia.mjs numerar ' + dir);
  const pecas = [];
  lista.forEach((m) => {
    const vs = m.variacoes && m.variacoes.length ? m.variacoes : [{ k: '', nome: '' }];
    if (porVar) vs.forEach((v, i) => !v.retirada && pecas.push({ numero: m.n + (vs.length > 1 ? LETRAS[i] : ''), rotulo: m.nome || m.id, revisao: !aprovado(m) || v.aprovada === false, sub: (aprovado(m) ? (v.aprovada === false ? 'variação nova, a aprovar · ' : '') : 'em revisão · ') + (v.nome || 'única'), modelo: m.id, variacao: v.k, formato: '4:5', valores: {}, fotos: {} }));
    else pecas.push({ numero: String(m.n), rotulo: m.nome || m.id, revisao: !aprovado(m), sub: (aprovado(m) ? '' : 'em revisão · ') + (vs.length > 1 ? vs.map((v, i) => (v.retirada ? '' : LETRAS[i] + ' ' + v.nome)).filter(Boolean).join(' · ') : 'sem variações'), modelo: m.id, variacao: (vs.find((v) => !v.retirada) || vs[0]).k, formato: '4:5', valores: {}, fotos: {} });
  });
  const E = 0.25, col = Math.min(5, pecas.length), largura = 40 + col * 270 + (col - 1) * 20;
  pecas.forEach((p, i) => { p.quebra = i > 0 && i % col === 0; });
  const arq = path.join(M.dir, 'modelos', porVar ? 'catalogo-variacoes.png' : 'catalogo.png');
  await comNavegador(M, async (srv, nav) => { srv.pedir(pedido(M, { escala: E, largura, pecas })); await nav.fotografar(srv.base + '/folha.html', arq, largura); });
  diz('Catálogo: ' + arq);
  lista.forEach((m) => diz(m.n + '. ' + (m.nome || m.id) + ' · ' + (m.uso || 'sem uso descrito') + (aprovado(m) ? '' : ' · em revisão')));
}

/* a folha que acompanha o pedido de aprovação do sistema: o usuário vê as cores e escolhe a fonte pelo número */
async function cmdAmostra(dir) {
  const M = await lerMarca(dir), f = M.marca.fontes || {};
  const propostas = (f.propostas && f.propostas.length ? f.propostas : [{ titulo: f.titulo, texto: f.texto, url: f.url }]).filter((x) => x && x.titulo);
  if (!propostas.length) sair('marca.json não tem fontes: preencha "fontes.titulo" e "fontes.texto", ou a lista "fontes.propostas".');
  const lum = (h) => { const n = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2]; };
  const cores = M.marca.cores.filter((c) => /^#[0-9a-fA-F]{6}$/.test(c.hex)), clara = cores.slice().sort((a, b) => lum(b.hex) - lum(a.hex))[0], escura = cores.slice().sort((a, b) => lum(a.hex) - lum(b.hex))[0];
  const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const esc = escura ? escura.hex : '#000000', clr = clara ? clara.hex : '#FFFFFF';
  const logoSobre = cores.map((c) => [c.hex, contraste(c.hex, esc) >= contraste(c.hex, clr) ? esc : clr]);
  const arq = path.join(M.dir, 'amostra-sistema.png');
  let diag;
  await comNavegador(M, async (srv, nav) => {
    srv.pedir(pedido(M, { largura: 1100, amostra: { propostas, logoSobre, titulo: opt('--titulo') || 'O título de um post da ' + M.marca.nome, texto: opt('--texto') || 'A segunda voz, numa frase mais longa, com uma palavra em destaque.' } }));
    diag = await nav.fotografar(srv.base + '/folha.html', arq, 1100);
  });
  diz('Amostra do sistema: ' + arq);
  propostas.forEach((p, i) => diz((i + 1) + '. Título: ' + p.titulo + ' · Texto: ' + (p.texto || p.titulo)));
  (diag.fontesQueNaoCarregaram || []).forEach((n) => diz('Atenção: a fonte "' + n + '" não carregou. Confira o nome e o endereço; na amostra ela saiu com uma fonte reserva.'));
}

async function cmdModelos(dir) {
  const M = await lerMarca(dir), U = await usos(M), ap = M.modelos.filter(aprovado), vivos = M.modelos.filter((m) => m.situacao !== 'retirado');
  diz(M.marca.nome + (M.marca.segmento ? ' · ' + M.marca.segmento : ''));
  diz('Sistema: ' + (M.marca.sistema_aprovado_em ? 'aprovado em ' + M.marca.sistema_aprovado_em : 'ainda não aprovado pelo usuário'));
  diz('Modelos: ' + vivos.length + ' (' + ap.length + (ap.length === 1 ? ' aprovado, ' : ' aprovados, ') + (vivos.length - ap.length) + ' em revisão) · Fotos na biblioteca: ' + (M.marca.fotos.map((f) => f.k).join(', ') || 'nenhuma'));
  diz('Etapa: ' + (!M.marca.sistema_aprovado_em ? '1, cadastro (falta aprovar o sistema)' : !vivos.length ? '2, modelos (nenhum escrito)' : !ap.length ? '2, modelos (nenhum aprovado)' : ap.length < vivos.length ? '3, posts (com modelos ainda em revisão)' : '3, posts'));
  M.modelos.forEach((m) => {
    if (m.situacao === 'retirado') { diz('\n' + m.n + '. ' + (m.nome || m.id) + ' · retirado (o número não é reaproveitado)'); return; }
    const u = U[m.id], vs = m.variacoes || [];
    diz('\n' + (m.n || '?') + '. ' + (m.nome || m.id) + ' [' + m.id + '] · ' + (aprovado(m) ? 'aprovado' + (m.aprovado_em ? ' em ' + m.aprovado_em : '') : 'em revisão'));
    diz('   Serve para: ' + (m.uso || 'não descrito'));
    if (vs.length) diz('   Variações: ' + vs.map((v, i) => v.retirada ? '' : (m.n || '') + LETRAS[i] + ' ' + v.nome + (aprovado(m) && v.aprovada === false ? ' (nova, a aprovar)' : '') + (u && u.porVar[v.k] ? ' ×' + u.porVar[v.k] : '')).filter(Boolean).join(' · '));
    diz('   Campos: ' + (m.campos || []).map((c) => c.k + (c.tipo === 'lista' ? ' (até ' + c.max + ' itens)' : ' (até ' + c.max + ')') + (c.obrigatorio ? '*' : '')).join(', ') + ((m.opcoes || []).length ? ' · Opções: ' + m.opcoes.map((o) => o.k).join(', ') : ''));
    if ((m.fotos || []).length) diz('   Foto: ' + m.fotos.map((f) => f.k + ' (' + (f.dica || f.rotulo || '') + ')').join('; '));
    diz('   Usado em ' + (u ? u.n + (u.n > 1 ? ' artes' : ' arte') + '; a última: ' + u.ultima : 'nenhuma arte ainda'));
  });
  if (M.modelos.some((m) => !m.n)) diz('\nHá modelo sem número. Rode: node eazymidia.mjs numerar ' + dir);
}

async function cmdNumerar(dir) {
  const M = await lerMarca(dir); let prox = Math.max(0, ...M.modelos.map((m) => m.n || 0)) + 1, novos = 0;
  for (const m of M.modelos) if (!m.n) { const n = prox++; await gravarModelo(M, m.id, (j) => { j.n = n; if (!j.situacao) j.situacao = 'rascunho'; }); m.n = n; novos++; }
  diz(novos ? novos + ' modelo(s) numerado(s). O número de um modelo não muda mais, nem quando outro é apagado.' : 'Todos os modelos já tinham número.');
  M.modelos.sort((a, b) => a.n - b.n).forEach((m) => diz(m.n + '. ' + (m.nome || m.id)));
}

/* registra o que o usuário aprovou. Só depois de ele dizer que aprova: o comando não julga, anota. */
async function cmdAprovar(dir, itens) {
  const M = await lerMarca(dir), desfaz = tem('--desfazer'), dia = hoje();
  itens = itens.filter((x) => x !== '--desfazer');
  if (!itens.length) sair('Diga o que aprovar: sistema, o número do modelo (3) ou da variação (3b).');
  for (const it of itens) {
    if (it === 'sistema') {
      const arq = path.join(M.dir, 'marca.json'), j = await json(arq);
      if (desfaz) delete j.sistema_aprovado_em; else j.sistema_aprovado_em = dia;
      await writeFile(arq, JSON.stringify(j, null, 2) + '\n'); diz('Sistema: ' + (desfaz ? 'voltou para não aprovado.' : 'aprovado em ' + dia + '.')); continue;
    }
    const r = achar(M, it); if (r.erro) sair(r.erro);
    const m = r.mod;
    if (r.variacao !== undefined && /[a-zA-Z]$/.test(it) && /^\d/.test(it)) {
      if (!aprovado(m)) sair('O ' + chamar(m) + ' ainda não foi aprovado: aprove o modelo antes da variação.');
      await gravarModelo(M, m.id, (j) => { j.variacoes.forEach((v) => { if (v.k === r.variacao) { if (desfaz) v.aprovada = false; else { v.aprovada = true; v.aprovada_em = dia; } } }); });
      diz('Variação ' + it + ': ' + (desfaz ? 'voltou para "a aprovar".' : 'aprovada em ' + dia + '.')); continue;
    }
    if (desfaz) { await gravarModelo(M, m.id, (j) => { j.situacao = 'rascunho'; delete j.aprovado_em; }); diz(chamar(m) + ': voltou para revisão.'); continue; }
    const dc = path.join(M.dir, 'modelos', 'conferencia'), folhas = existsSync(dc) ? (await readdir(dc)).filter((f) => f.indexOf(m.id + '-') === 0 && f.endsWith('.png')).sort() : [];
    if (!folhas.length) sair('O ' + chamar(m) + ' nunca passou pela conferência. Rode "conferir" e olhe a folha antes de registrar a aprovação.');
    const tf = (await stat(path.join(dc, folhas[folhas.length - 1]))).mtimeMs;
    for (const ext of ['html', 'css']) if ((await stat(path.join(M.dir, 'modelos', m.id + '.' + ext))).mtimeMs > tf + 1000) sair('O ' + chamar(m) + ' mudou depois da última folha de conferência. Rode "conferir" de novo e mostre a folha nova antes de registrar a aprovação.');
    await gravarModelo(M, m.id, (j) => { j.situacao = 'aprovado'; j.aprovado_em = dia; (j.variacoes || []).forEach((v) => { if (v.aprovada !== true) { v.aprovada = true; v.aprovada_em = dia; } }); });
    diz(chamar(m) + ' (' + (m.nome || m.id) + '): aprovado em ' + dia + '. Variações aprovadas junto: ' + ((m.variacoes || []).filter((v) => !v.retirada).map((v) => v.nome).join(', ') || 'a única') + '.');
  }
}

async function cmdArte(alvo) {
  let arqArte = path.resolve(alvo || '.');
  if (!arqArte.endsWith('.json')) arqArte = path.join(arqArte, 'arte.json');
  if (!existsSync(arqArte)) sair('Não achei ' + arqArte);
  const dirArte = path.dirname(arqArte), A = await json(arqArte);
  const M = await lerMarca(opt('--marca') || path.resolve(dirArte, '..', '..'));
  const telas = A.telas && A.telas.length ? A.telas : [A], formatos = A.formatos || (A.formato ? [A.formato] : ['4:5']);
  const problemas = [], avisos = [];
  telas.forEach((t, i) => {
    const quem = telas.length > 1 ? 'tela ' + (i + 1) + ': ' : '', r = achar(M, t.modelo || A.modelo), mod = r.mod;
    if (!mod) { problemas.push(quem + r.erro + ' (não existe na marca)'); return; }
    t.modelo = mod.id; t.variacao = r.variacao || t.variacao || A.variacao || ''; t.valores = t.valores || {}; t.fotos = t.fotos || {};
    if (mod.situacao === 'retirado') problemas.push(quem + 'o ' + chamar(mod) + ' foi retirado e ainda não foi aprovado de novo.');
    else if (!aprovado(mod) && !A.teste) problemas.push(quem + 'o ' + chamar(mod) + ' ainda não foi aprovado. Post sai só de modelo aprovado; para testar um modelo em revisão, ponha "teste": true no arte.json.');
    const vv = (mod.variacoes || []).find((v) => v.k === t.variacao);
    if (vv && vv.retirada) problemas.push(quem + 'a variação "' + vv.nome + '" do ' + chamar(mod) + ' foi retirada.');
    if (aprovado(mod) && vv && vv.aprovada === false) avisos.push(quem + 'a variação "' + vv.nome + '" do ' + chamar(mod) + ' é nova e ainda não foi aprovada: diga isso ao usuário na entrega.');
    const campos = mod.campos || [], conhecidos = new Set([...campos, ...(mod.opcoes || [])].map((c) => c.k));
    Object.keys(t.valores).forEach((k) => { if (!conhecidos.has(k)) avisos.push(quem + 'o modelo ' + mod.id + ' não tem o campo "' + k + '": o valor foi ignorado.'); });
    if (t.variacao && !(mod.variacoes || []).some((v) => v.k === t.variacao)) avisos.push(quem + 'a variação "' + t.variacao + '" não existe no modelo ' + mod.id + ': saiu a padrão.');
    campos.forEach((c) => {
      const dado = t.valores[c.k], v = String(dado === undefined ? '' : dado), limpo = v.replace(/\*/g, '');
      if (dado === undefined) avisos.push(quem + 'o campo "' + c.k + '" ficou com o texto de exemplo do modelo. Preencha, ou passe "" para deixar vazio.');
      if (c.obrigatorio && dado !== undefined && !limpo.trim()) problemas.push(quem + 'o campo obrigatório "' + c.k + '" está vazio.');
      if (c.max && c.tipo === 'lista' && v.split('\n').filter((l) => l.trim()).length > c.max) avisos.push(quem + '"' + c.k + '" tem mais itens que os ' + c.max + ' do modelo.');
      if (c.max && c.tipo !== 'lista' && limpo.length > c.max) avisos.push(quem + '"' + c.k + '" tem ' + limpo.length + ' letras; o modelo foi desenhado para ' + c.max + '.');
    });
    (mod.fotos || []).forEach((f) => { const q = t.fotos[f.k] || f.exemplo; if (!M.marca.fotos.some((x) => x.k === q)) problemas.push(quem + 'a foto "' + q + '" (espaço ' + f.k + ') não existe em fotos/.'); else if (!t.fotos[f.k]) avisos.push(quem + 'o espaço de foto "' + f.k + '" ficou com a foto de exemplo do modelo (' + q + ').'); });
  });
  const feitos = [], diags = [];
  if (!problemas.some((p) => /não existe na marca|ainda não foi aprovado|foi retirad/.test(p))) await comNavegador(M, async (srv, nav) => {
    for (let i = 0; i < telas.length; i++) for (const f of formatos) {
      if (!ALT[f]) { problemas.push('formato desconhecido: ' + f); continue; }
      const nome = (telas.length > 1 ? 'tela-' + String(i + 1).padStart(2, '0') : 'arte') + '-' + f.replace(':', 'x') + '.png', arq = path.join(dirArte, nome);
      const peca = Object.assign({}, telas[i], { formato: f, rotulo: (telas.length > 1 ? 'tela ' + (i + 1) + ', ' : '') + f });
      srv.pedir(pedido(M, { escala: 1, exata: true, largura: 1080, pecas: [peca] }));
      const diag = await nav.fotografar(srv.base + '/folha.html', arq, 1080, ALT[f]);
      diag.artes.forEach((a) => { a.rotulo = peca.rotulo; diags.push(a); });
      feitos.push(arq);
    }
  });
  const d = defeitos(diags), graves = d.filter((t) => !/se sobrepõem|precisou cair/.test(t)).concat(problemas), leves = d.filter((t) => /se sobrepõem|precisou cair/.test(t)).concat(avisos);
  diz('Marca: ' + M.marca.nome + ' · ' + telas.length + (telas.length > 1 ? ' telas' : ' tela') + ' · formatos ' + formatos.join(', '));
  feitos.forEach((f) => diz('PNG: ' + f));
  bloco('Impedem a entrega', graves, 'nada.');
  bloco('Para conferir', leves, 'nada.');
  diz(graves.length ? '\nA arte NÃO está pronta: corrija o que impede a entrega e gere de novo.' : '\nMedidas em ordem. Falta olhar o PNG.');
  process.exitCode = graves.length ? 1 : 0;
}

try {
  if (cmd === 'checar' && args[1]) await cmdChecar(args[1]);
  else if (cmd === 'modelos' && args[1]) await cmdModelos(args[1]);
  else if (cmd === 'amostra' && args[1]) await cmdAmostra(args[1]);
  else if (cmd === 'numerar' && args[1]) await cmdNumerar(args[1]);
  else if (cmd === 'aprovar' && args[1]) await cmdAprovar(args[1], args.slice(2));
  else if (cmd === 'conferir' && args[1]) await cmdConferir(args[1], args[2]);
  else if (cmd === 'catalogo' && args[1]) await cmdCatalogo(args[1]);
  else if (cmd === 'arte' && args[1]) await cmdArte(args[1]);
  else { diz('Uso:\n  node eazymidia.mjs modelos  <pasta-do-projeto>\n  node eazymidia.mjs amostra  <pasta-do-projeto> [--titulo "…"] [--texto "…"]\n  node eazymidia.mjs checar   <pasta-do-projeto>\n  node eazymidia.mjs numerar  <pasta-do-projeto>\n  node eazymidia.mjs conferir <pasta-do-projeto> <nº|id>|--todos [--sem-limite]\n  node eazymidia.mjs catalogo <pasta-do-projeto> [--variacoes] [--aprovados]\n  node eazymidia.mjs aprovar  <pasta-do-projeto> sistema|<nº>|<nº+letra>… [--desfazer]\n  node eazymidia.mjs arte     <pasta-do-post> [--marca <pasta-do-projeto>]'); process.exitCode = 2; }
} catch (e) { sair(e.message); }
