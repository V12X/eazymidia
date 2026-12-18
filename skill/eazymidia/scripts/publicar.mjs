/* Publica no Instagram um post já entregue, pela API oficial (login unificado, graph.facebook.com).

   Sem --confirmo é um ensaio: confere tudo, mostra a conta, as imagens e a legenda, e não publica.
   O ensaio termina com um código, que é a impressão do que foi mostrado (conta, imagens e legenda). Só esse código publica:
   se qualquer coisa mudar depois do "sim" do usuário, o código deixa de valer.

   As chaves ficam em ~/.config/eazymidia/publicar.env, fora da pasta dos projetos (que costuma estar no Google Drive ou no git).
   A Meta só aceita JPEG num endereço que ela consiga abrir: a imagem sobe para um bucket privado do Supabase, com um link
   que vence em 1 hora, e é apagada no fim. */
import { readFile, writeFile, rename, mkdtemp, rm, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import os from 'node:os';
import path from 'node:path';

const rodar = promisify(execFile);
const VERSAO = 'v27.0', BUCKET = 'eazymidia-posts', MB8 = 8 * 1024 * 1024;
const FEED = ['4:5', '1:1'], STORY = '9:16';
const LIMITE = { letras: 2200, hashtags: 5, arrobas: 20, telas: 20 };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export const sha = (b) => createHash('sha256').update(b).digest('hex');
export const PROVA = 'conferencia.json';
const REGISTRO = 'publicado.json';

/* ---------- chaves ---------- */
export function arquivoDeChaves() { return process.env.EAZYMIDIA_CHAVES || path.join(os.homedir(), '.config', 'eazymidia', 'publicar.env'); }
async function lerChaves(idMarca) {
  const arq = arquivoDeChaves(), v = {};
  if (existsSync(arq)) {
    if ((await stat(arq)).mode & 0o077) throw new Error('O arquivo de chaves está aberto a outros usuários da máquina. Rode: chmod 600 "' + arq + '"');
    for (const l of (await readFile(arq, 'utf8')).split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m) v[m[1]] = m[2]; }
  }
  /* um token vale para todas as contas liberadas no mesmo login; cliente com login próprio ganha META_TOKEN_<ID DA MARCA> */
  const proprio = 'META_TOKEN_' + String(idMarca || '').toUpperCase().replace(/-/g, '_');
  const c = { token: v[proprio] || v.META_TOKEN || '', url: (v.SUPABASE_URL || '').replace(/\/+$/, ''), chave: v.SUPABASE_CHAVE || '', bucket: v.SUPABASE_BUCKET || BUCKET };
  c.faltam = [!c.token && 'META_TOKEN', !c.url && 'SUPABASE_URL', !c.chave && 'SUPABASE_CHAVE'].filter(Boolean);
  if (c.url && !/^https:\/\/[^/]+$/.test(c.url) && !local(c.url)) throw new Error('SUPABASE_URL precisa ser só o endereço do projeto, como https://abcd.supabase.co');
  return c;
}
const local = (u) => /^http:\/\/127\.0\.0\.1:\d+$/.test(u);
function baseMeta() { const t = process.env.EAZYMIDIA_META_TESTE; return (t && local(t) ? t : 'https://graph.facebook.com') + '/' + VERSAO; } /* o desvio só serve para testar contra a própria máquina */

/* ---------- Meta ---------- */
const DICAS = {
  2207042: 'A conta chegou ao limite de posts por API em 24 horas. Tente amanhã.', 2207051: 'O Instagram barrou por suspeita de spam. Pare e tente mais tarde.',
  2207050: 'A conta está inativa, restrita ou pede verificação. Abra o Instagram e resolva por lá.', 2207052: 'O Instagram não conseguiu abrir a imagem no endereço temporário.',
  2207003: 'O Instagram demorou demais para baixar a imagem. Tente de novo.', 2207020: 'O envio venceu. Rode de novo.', 2207001: 'Erro do próprio Instagram. Tente de novo mais tarde.'
};
const DICAS_COD = {
  190: 'O token venceu ou foi revogado. Gere outro no painel da Meta e rode scripts/guardar-chaves.sh.', 10: 'O token não tem permissão para isso (precisa de instagram_basic e instagram_content_publish).',
  200: 'O token não tem permissão para esta conta.', 36000: 'A imagem passa do tamanho que o Instagram aceita.', 36001: 'O Instagram não aceitou o formato da imagem.', 36003: 'O Instagram não aceita esta proporção de imagem.', 36004: 'A legenda passa do limite do Instagram.'
};
async function meta(c, metodo, rota, dados) {
  const url = new URL(baseMeta() + rota), op = { method: metodo, headers: { Authorization: 'Bearer ' + c.token }, signal: AbortSignal.timeout(60000) };
  if (metodo === 'GET') Object.entries(dados || {}).forEach(([k, v]) => url.searchParams.set(k, v));
  else { op.headers['Content-Type'] = 'application/json'; op.body = JSON.stringify(dados || {}); }
  let r, j;
  try { r = await fetch(url, op); } catch (e) { const x = new Error('Sem resposta da Meta (' + (e.name === 'TimeoutError' ? 'tempo esgotado' : 'rede') + ').'); x.semResposta = true; throw x; }
  try { j = await r.json(); } catch (e) { const x = new Error('A Meta respondeu algo que não é JSON (HTTP ' + r.status + ').'); x.semResposta = true; throw x; }
  if (!r.ok || j.error) {
    const e = j.error || {}, dica = DICAS[e.error_subcode] || DICAS[e.code] || DICAS_COD[e.code];
    throw new Error((dica ? dica + ' ' : '') + 'Resposta da Meta: ' + (e.error_user_msg || e.message || 'HTTP ' + r.status) + ' (código ' + (e.code || r.status) + (e.error_subcode ? '/' + e.error_subcode : '') + ').');
  }
  return j;
}
async function contasDoToken(c) {
  const out = []; let after = '';
  for (let i = 0; i < 20; i++) {
    const j = await meta(c, 'GET', '/me/assigned_instagram_accounts', Object.assign({ fields: 'id,username', limit: 100 }, after ? { after } : {}));
    out.push(...(j.data || []));
    after = j.paging && j.paging.next && j.paging.cursors ? j.paging.cursors.after : '';
    if (!after) break;
  }
  return out;
}
async function cota(c, id) {
  const j = await meta(c, 'GET', '/' + id + '/content_publishing_limit', { fields: 'quota_usage,config' }), d = (j.data || [])[0] || {};
  return { usados: d.quota_usage, total: d.config && d.config.quota_total };
}
async function situacaoDoEnvio(c, id) { return meta(c, 'GET', '/' + id, { fields: 'status_code,status' }); }
async function esperarPronto(c, id) {
  for (const s of [2, 3, 5, 10, 20, 30, 60, 60, 60, 60]) {
    const j = await situacaoDoEnvio(c, id);
    if (j.status_code === 'FINISHED') return;
    if (j.status_code === 'ERROR' || j.status_code === 'EXPIRED') { const n = (String(j.status || '').match(/\d{7}/) || [])[0]; throw new Error('O Instagram recusou a imagem. ' + (DICAS[n] || '') + ' ' + (j.status || j.status_code)); }
    await espera(s * 1000);
  }
  throw new Error('O Instagram não terminou de preparar a imagem em 5 minutos. Nada foi publicado.');
}

/* ---------- imagem num endereço temporário (Supabase Storage) ---------- */
async function storage(c, metodo, rota, corpo, tipo) {
  let r;
  try { r = await fetch(c.url + '/storage/v1' + rota, { method: metodo, headers: Object.assign({ apikey: c.chave, Authorization: 'Bearer ' + c.chave }, corpo ? { 'Content-Type': tipo || 'application/json' } : {}), body: corpo, signal: AbortSignal.timeout(60000) }); }
  catch (e) { throw new Error('Sem resposta do Supabase.'); }
  const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch (e) {}
  if (!r.ok) throw new Error('O Supabase recusou: ' + (j.message || j.error || 'HTTP ' + r.status) + '. Confira a chave e se existe o bucket "' + c.bucket + '".');
  return j;
}
async function hospedar(c, arq, subidos) {
  const nome = randomUUID() + '.jpg';
  await storage(c, 'POST', '/object/' + c.bucket + '/' + nome, await readFile(arq), 'image/jpeg');
  subidos.push(nome);
  const j = await storage(c, 'POST', '/object/sign/' + c.bucket + '/' + nome, JSON.stringify({ expiresIn: 3600 }));
  if (!j.signedURL) throw new Error('O Supabase não devolveu o endereço temporário.');
  return c.url + '/storage/v1' + j.signedURL;
}
async function paraJPEG(png, destino) {
  if (process.platform !== 'darwin') throw new Error('A conversão para JPEG usa o sips, que só existe no Mac.');
  await rodar('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', png, '--out', destino]);
  const n = (await stat(destino)).size;
  if (n > MB8) throw new Error(path.basename(png) + ' fica com ' + (n / 1048576).toFixed(1) + ' MB em JPEG; o Instagram aceita até 8 MB.');
  return n;
}

/* ---------- o post ---------- */
async function lerRegistro(dir) { const a = path.join(dir, REGISTRO); if (!existsSync(a)) return []; try { const j = JSON.parse(await readFile(a, 'utf8')); if (Array.isArray(j)) return j; } catch (e) {} throw new Error(REGISTRO + ' está estragado, e é ele que evita post repetido. Veja o arquivo antes de publicar.'); }
async function gravarRegistro(dir, r) { const a = path.join(dir, REGISTRO); await writeFile(a + '.novo', JSON.stringify(r, null, 2) + '\n'); await rename(a + '.novo', a); }

function lerLegenda(md, story, impede, confere) {
  if (/^Situação:.*aguardando/im.test(md)) impede.push('o arte.md diz que o post está aguardando confirmação de dado.');
  const pend = (md.match(/^##\s+Pendências\s*\n([\s\S]*?)(?=^##\s|$(?![\s\S]))/m) || [])[1] || '';
  pend.split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter((l) => l && !/^nenhuma\.?$/i.test(l)).forEach((l) => confere.push('pendência anotada no arte.md: ' + l));
  if (story) return '';
  const m = md.match(/^##\s+Legenda\s*\n+(`{3,})[^\n]*\n([\s\S]*?)\n\1\s*$/m), txt = m ? m[2].replace(/\r/g, '').trim() : '';
  if (!txt) { impede.push('não achei a legenda no arte.md (o bloco de código depois de "## Legenda").'); return ''; }
  if (/\[\s*(a\s+)?confirmar|lorem ipsum|\{\{|^\{[^}]*\}$/i.test(txt)) impede.push('a legenda tem um dado a confirmar ou um espaço não preenchido.');
  else if (/\[[^\]]+\]/.test(txt)) confere.push('a legenda tem texto entre colchetes: confirme que não é um espaço a preencher.');
  const tags = (txt.match(/(^|[^\p{L}\p{N}_&])#[\p{L}\p{N}_]+/gu) || []).length, ats = (txt.match(/(^|[^\p{L}\p{N}_.])@[\w.]+/gu) || []).length;
  if ([...txt].length > LIMITE.letras) impede.push('a legenda tem ' + [...txt].length + ' letras; o limite é ' + LIMITE.letras + '.');
  if (tags > LIMITE.hashtags) impede.push('a legenda tem ' + tags + ' hashtags; o limite é ' + LIMITE.hashtags + '.');
  if (ats > LIMITE.arrobas) impede.push('a legenda tem ' + ats + ' menções; o limite é ' + LIMITE.arrobas + '.');
  return txt;
}

async function lerPost(dir, pedido, ressalva) {
  const impede = [], confere = [], arqArte = path.join(dir, 'arte.json'), arqProva = path.join(dir, PROVA);
  if (!existsSync(arqArte)) throw new Error('Não achei arte.json em ' + dir);
  if (!existsSync(arqProva)) throw new Error('Este post ainda não passou pela conferência desta versão da skill. Rode "arte" na pasta dele, olhe o PNG e tente de novo.');
  const P = JSON.parse(await readFile(arqProva, 'utf8'));
  if (P.arte !== sha(await readFile(arqArte))) throw new Error('O arte.json mudou depois do último PNG. Rode "arte" de novo e mostre ao usuário.');
  if (P.teste) impede.push('é uma arte de teste ("teste": true).');
  (P.problemas || []).forEach((t) => impede.push(t));
  (P.medidas || []).forEach((t) => (ressalva ? confere : impede).push((ressalva ? 'aceito com ressalva: ' : '') + t));
  const tem = Object.keys(P.formatos || {});
  if (!tem.length) { if (!impede.length) impede.push('a última rodada de "arte" não gerou PNG.'); return { impede, confere }; }
  if (!pedido && tem.length > 1) throw new Error('Este post tem ' + tem.join(', ') + '. Diga qual sai: --formato 4:5 (um por vez).');
  const formato = pedido || tem[0];
  if (!tem.includes(formato)) throw new Error('Não há PNG em ' + formato + ' neste post (tem ' + tem.join(', ') + ').');
  const story = formato === STORY;
  if (!story && !FEED.includes(formato)) impede.push('o Instagram não aceita ' + formato + ' pela API: a documentação vai de 4:5 a 1.91:1. Gere em 4:5 ou 1:1, ou poste o ' + formato + ' à mão.');
  const imagens = [];
  for (const a of P.formatos[formato]) {
    const arq = path.join(dir, path.basename(a.arquivo));
    if (!existsSync(arq)) { impede.push('o PNG ' + a.arquivo + ' sumiu da pasta.'); continue; }
    if (sha(await readFile(arq)) !== a.sha) impede.push('o PNG ' + a.arquivo + ' não é o que o comando gerou. Gere de novo.');
    imagens.push({ arq, sha: a.sha });
  }
  if (story && imagens.length > 1) impede.push('story com várias telas ainda não é publicado por aqui: um story por post.');
  if (imagens.length > LIMITE.telas) impede.push('o carrossel tem ' + imagens.length + ' telas; o limite é ' + LIMITE.telas + '.');
  const md = path.join(dir, 'arte.md');
  if (!existsSync(md)) impede.push('falta o arte.md, de onde sai a legenda.');
  const legenda = existsSync(md) ? lerLegenda(await readFile(md, 'utf8'), story, impede, confere) : '';
  return { impede, confere, formato, story, imagens, legenda };
}

const arroba = (u) => String(u || '').trim().replace(/^@/, '').toLowerCase();

/* ---------- comandos ---------- */
export async function cmdContas({ diz, marca }) {
  const c = await lerChaves(marca && marca.id);
  if (c.faltam.length) throw new Error('Faltam chaves: ' + c.faltam.join(', ') + '. Rode scripts/guardar-chaves.sh.');
  const l = await contasDoToken(c);
  diz(l.length ? 'Contas que o token pode publicar:' : 'O token é válido, mas não tem nenhuma conta do Instagram liberada.');
  for (const x of l) { let q = ''; try { const n = await cota(c, x.id); if (n.total) q = ' · ' + n.usados + ' de ' + n.total + ' posts nas últimas 24 horas'; } catch (e) { q = ' · não consegui ler o limite: ' + e.message; } diz('  @' + x.username + q); }
  await storage(c, 'POST', '/object/list/' + c.bucket, JSON.stringify({ prefix: '', limit: 1 }));
  diz('Supabase: o bucket "' + c.bucket + '" responde.');
}

export async function cmdPublicar({ dir, marca, diz, formato, confirmo, ressalva, deNovo }) {
  dir = path.resolve(dir); if (dir.endsWith('.json')) dir = path.dirname(dir);
  const conta = arroba(marca.instagram), post = await lerPost(dir, formato, ressalva), { impede, confere } = post;
  if (!conta) impede.push('marca.json não diz em que conta publicar. Pergunte ao usuário e ponha "instagram": "@conta".');
  const tipo = post.story ? 'story' : 'feed', reg = await lerRegistro(dir), antes = reg.filter((r) => r.conta === conta && r.tipo === tipo);
  for (const r of antes) {
    const t = r.estado === 'publicado' ? 'este post já saiu no ' + tipo + ' de @' + conta + ' em ' + r.quando + (r.link ? ' (' + r.link + ')' : '') + '.' : 'uma tentativa em ' + r.quando + ' ficou sem resposta: o post pode ter saído. Abra o perfil e veja.';
    (deNovo ? confere : impede).push(t + (deNovo ? '' : ' Se é para publicar de novo mesmo: --de-novo.'));
  }
  const c = await lerChaves(marca.id);
  let alvo = null;
  if (!c.faltam.length && conta) {
    const l = await contasDoToken(c); alvo = l.find((x) => arroba(x.username) === conta);
    if (!alvo) impede.push('o token não tem acesso a @' + conta + (l.length ? ' (tem ' + l.map((x) => '@' + x.username).join(', ') + ')' : '') + '. Peça ao usuário um token novo com esta conta marcada no login (publicar.md, "Quando o token não alcança a conta").');
    else try { const n = await cota(c, alvo.id); if (n.total && n.usados >= n.total) impede.push('a conta já usou os ' + n.total + ' posts por API das últimas 24 horas.'); } catch (e) { confere.push('não consegui ler o limite diário da conta: ' + e.message); }
  }
  diz('Marca: ' + marca.nome + '\nConta: ' + (conta ? '@' + conta : 'não definida') + (alvo ? ' (confirmada na Meta)' : '') + '\nVai para: ' + tipo + (post.formato ? ' ' + post.formato : '') + (post.imagens && post.imagens.length > 1 ? ', carrossel de ' + post.imagens.length + ' telas' : ''));
  (post.imagens || []).forEach((i) => diz('Imagem: ' + i.arq));
  if (post.legenda) diz('\nLegenda:\n' + post.legenda.split('\n').map((l) => '  | ' + l).join('\n'));
  if (post.story) diz('\nStory vai sem legenda.');
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'eazymidia-')), subidos = [];
  try {
    if (!impede.length) for (const [i, im] of post.imagens.entries()) { im.jpg = path.join(tmp, i + '.jpg'); await paraJPEG(im.arq, im.jpg); }
    diz('\nImpedem a publicação:' + (impede.length ? impede.map((t) => '\n- ' + t).join('') : ' nada.'));
    diz('Para conferir:' + (confere.length ? confere.map((t) => '\n- ' + t).join('') : ' nada.'));
    if (impede.length) { diz('\nNada foi publicado.'); process.exitCode = 1; return; }
    if (c.faltam.length) { diz('\nO post está em ordem, mas faltam as chaves para publicar (' + c.faltam.join(', ') + '). Nada foi publicado.'); process.exitCode = confirmo ? 1 : 0; return; }
    const codigo = sha(JSON.stringify([alvo.id, conta, post.formato, post.legenda, post.imagens.map((i) => i.sha), reg.length])).slice(0, 8);
    if (!confirmo) { diz('\nEnsaio: nada foi publicado. Depois do "sim" do usuário a esta conta, imagem e legenda, rode de novo com --confirmo ' + codigo); return; }
    if (confirmo !== codigo) throw new Error('O código não confere: a conta, a imagem ou a legenda mudou depois do ensaio. Rode sem --confirmo, mostre de novo e peça o "sim".');

    const rota = '/' + alvo.id + '/media', urls = [];
    for (const im of post.imagens) urls.push(await hospedar(c, im.jpg, subidos));
    let envio;
    if (urls.length > 1) {
      const filhos = [];
      for (const u of urls) filhos.push((await meta(c, 'POST', rota, { image_url: u, is_carousel_item: true })).id);
      for (const f of filhos) await esperarPronto(c, f);
      envio = (await meta(c, 'POST', rota, { media_type: 'CAROUSEL', children: filhos.join(','), caption: post.legenda })).id;
    } else envio = (await meta(c, 'POST', rota, post.story ? { image_url: urls[0], media_type: 'STORIES' } : { image_url: urls[0], caption: post.legenda })).id;
    await esperarPronto(c, envio);

    /* Daqui em diante o post pode sair mesmo que a resposta se perca: anota antes, para nunca publicar duas vezes sem ver. */
    const linha = { estado: 'sem resposta', quando: new Date().toLocaleString('sv-SE').slice(0, 16), conta, tipo, formato: post.formato, codigo, envio };
    if (ressalva) linha.ressalva = ressalva;
    reg.push(linha); await gravarRegistro(dir, reg);
    let id = '';
    try { id = (await meta(c, 'POST', '/' + alvo.id + '/media_publish', { creation_id: envio })).id || ''; }
    catch (e) {
      let s = ''; try { await espera(3000); s = (await situacaoDoEnvio(c, envio)).status_code; } catch (x) {}
      if (s !== 'PUBLISHED') {
        if (s && !e.semResposta) { reg.pop(); await gravarRegistro(dir, reg); throw new Error('Não publicou. ' + e.message); }
        throw new Error('Não sei se o post saiu: ' + e.message + ' Abra o perfil de @' + conta + ' e veja antes de tentar de novo.');
      }
    }
    linha.estado = 'publicado'; if (id) linha.id = id;
    await gravarRegistro(dir, reg);
    if (id) try { linha.link = (await meta(c, 'GET', '/' + id, { fields: 'permalink' })).permalink; await gravarRegistro(dir, reg); } catch (e) {}
    diz('\nPUBLICADO em @' + conta + (linha.link ? ': ' + linha.link : '. Não consegui ler o link; abra o perfil para ver.'));
  } finally {
    await rm(tmp, { recursive: true, force: true });
    if (subidos.length) try { await storage(c, 'DELETE', '/object/' + c.bucket, JSON.stringify({ prefixes: subidos })); } catch (e) { diz('Aviso: não consegui apagar a imagem temporária do Supabase (' + subidos.join(', ') + '). O link dela vence em 1 hora.'); }
  }
}
