#!/usr/bin/env node
/* Teste: a mesma pasta de um cliente passa pelo Gemini e vira um pacote (design system + modelos), sem retoque humano.
   Etapas: preparar (cores medidas por código) > leitura > modelos > conferência por print (voltas) > posts de exemplo.
   Uso:  node rodar.mjs            roda com a chave do arquivo .env
         node rodar.mjs --ensaio   roda tudo sem chamar o Gemini, com respostas de mentira, para testar o encanamento
         node rodar.mjs --do-zero  ignora as respostas já guardadas e chama tudo de novo */
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarCliente, imagem, texto, PRECOS } from './gemini.mjs';
import { limparHTML, limparCSS } from './limpar.mjs';
import { abrirNavegador, servir } from './navegador.mjs';
import { clienteDeEnsaio } from './ensaio.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PROT = path.join(path.dirname(AQUI), 'prototipo');

/* ---------- opções ---------- */
const arg = (nome, padrao) => { const i = process.argv.indexOf('--' + nome); return i < 0 ? padrao : (process.argv[i + 1] && process.argv[i + 1].indexOf('--') !== 0 ? process.argv[i + 1] : true); };
const ENSAIO = !!arg('ensaio', false), DO_ZERO = !!arg('do-zero', false);
/* --so-guardado: não chama o Gemini; monta o pacote e o relatório só com as respostas já recebidas */
const SO_GUARDADO = !!arg('so-guardado', false);
const PASTA = arg('pasta', '/Users/turra/Desktop/JET');
const NOME = arg('nome', 'JET'), SEGMENTO = arg('segmento', 'Marketing de resultados');
const ID = arg('id', 'jetg'), EXIBIR = arg('exibir', NOME + ' (Gemini)');
const N_MODELOS = +arg('modelos', ENSAIO ? 2 : 10), VOLTAS = +arg('voltas', 2), JUNTOS = +arg('juntos', 3);

const PRIV = path.join(AQUI, ENSAIO ? 'saida-ensaio' : 'saida');
const PUB_REL = 'teste-gemini/' + (ENSAIO ? 'ensaio' : 'saida');
const PUB = path.join(PROT, PUB_REL);
const B = 'assets/marcas/' + ID + '/';

/* fotos já geradas no estilo do cliente. No produto, esta biblioteca nasce dos pedidos de foto que a leitura escreve. */
const BIBLIOTECA = [
  { k: 'gesto', nome: 'Mulher explicando uma ideia, de frente, luz de flash', src: 'assets/marcas/jet/fotos/gesto.jpg', tipo: 'foto' },
  { k: 'mesa', nome: 'Mesa de trabalho vista de cima, com objetos', src: 'assets/marcas/jet/fotos/mesa.jpg', tipo: 'foto' },
  { k: 'equipe', nome: 'Equipe em volta da mesa, foto escura', src: 'assets/marcas/jet/fotos/equipe.jpg', tipo: 'foto' },
  { k: 'parede', nome: 'Homem passando por uma parede clara', src: 'assets/marcas/jet/fotos/parede.jpg', tipo: 'foto' },
  { k: 'parede-larga', nome: 'O mesmo homem de longe: parede clara e vazia em cima, ele na metade de baixo', src: 'assets/marcas/jet/fotos/parede-larga.jpg', tipo: 'foto' },
  { k: 'megafone', nome: 'Mão segurando um megafone âmbar, fundo escuro', src: 'assets/marcas/jet/fotos/megafone.jpg', tipo: 'foto' },
  { k: 'riso', nome: 'Rapaz rindo, retrato com bom contraste', src: 'assets/marcas/jet/fotos/riso.jpg', tipo: 'foto' }
];

/* ---------- utilidades ---------- */
const diz = (...a) => console.log(new Date().toLocaleTimeString('pt-BR'), ...a);
const lerJSON = async (f) => JSON.parse(await readFile(f, 'utf8'));
const slug = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const total = { chamadas: 0, entrada: 0, saida: 0, raciocinio: 0, ms: 0, etapas: [] };

async function lerEnv() {
  const f = path.join(AQUI, '.env'), env = {};
  if (existsSync(f)) (await readFile(f, 'utf8')).split('\n').forEach((l) => { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); });
  return env;
}

let ia, parado = '';
/* cada resposta do Gemini fica guardada: se o teste parar no meio, ele retoma sem pagar de novo */
async function pedir(etapa, montar) {
  const f = path.join(PRIV, 'respostas', etapa + '.json');
  let r;
  if (!DO_ZERO && existsSync(f)) { r = await lerJSON(f); r.uso.guardada = true; }
  else {
    if (SO_GUARDADO || parado) { const e = new Error(parado || 'ainda não pedido ao Gemini'); e.pendente = true; throw e; }
    try { r = await ia.pedir(Object.assign({ etapa }, await montar())); }
    catch (e) { if (e.limiteDiario) { parado = e.message.replace(/^\[[^\]]*\]\s*/, ''); diz('PAROU:', parado); } throw e; }
    await writeFile(f, JSON.stringify(r, null, 1));
  }
  const u = r.uso || {};
  total.chamadas++; total.entrada += u.entrada || 0; total.saida += u.saida || 0; total.raciocinio += u.raciocinio || 0; total.ms += u.ms || 0;
  total.etapas.push({ etapa, ms: u.ms || 0, entrada: u.entrada || 0, saida: u.saida || 0, raciocinio: u.raciocinio || 0, guardada: !!u.guardada });
  return r.dados;
}

/* ---------- formatos de resposta ---------- */
const str = (d) => (d ? { type: 'string', description: d } : { type: 'string' });
const bool = (d) => (d ? { type: 'boolean', description: d } : { type: 'boolean' });
const int = (d) => (d ? { type: 'integer', description: d } : { type: 'integer' });
const lista = (items, d) => (d ? { type: 'array', items, description: d } : { type: 'array', items });
const obj = (properties, d) => { const o = { type: 'object', properties, required: Object.keys(properties) }; if (d) o.description = d; return o; };

const ESQ_MODELO = obj({
  variacoes: lista(obj({ k: str('chave curta, minúscula, sem acento'), nome: str() })),
  campos: lista(obj({ k: str(), rotulo: str(), tipo: { type: 'string', enum: ['linha', 'texto', 'lista'] }, max: int('letras no total, ou itens quando o tipo é lista'), destaque: bool(), obrigatorio: bool(), exemplo: str('texto de exemplo, com \\n nas quebras'), dica: str() })),
  opcoes: lista(obj({ k: str(), rotulo: str(), padrao: bool() })),
  fotos: lista(obj({ k: str(), rotulo: str(), exemplo: str('chave de uma foto da biblioteca'), dica: str() }), 'vazio quando o modelo não tem foto'),
  html: str('o miolo do modelo, na linguagem do contrato'),
  css: str('todas as regras do modelo, cada seletor começando pela raiz do modelo'),
  notas: str('uma ou duas frases: o que este modelo tirou da referência')
});
const ESQ_LEITURA = obj({
  arquivos: lista(obj({ arquivo: str('o rótulo do arquivo: MARCA, R01, R02...'), nome: str('nome curto do que é'), da_marca: bool('verdadeiro se a peça é do próprio cliente; falso se é de outra marca ou estúdio'), nota: str('o que se aproveita dela') })),
  paleta: lista(obj({ k: str('chave curta, minúscula, sem acento'), hex: str('#RRGGBB, igual ao medido'), nome: str(), papel: str('para que serve na arte'), origem: str('de onde veio: medido em qual arquivo, ou suposto') })),
  papeis: obj({ primaria: str('chave da paleta'), secundaria: str('chave da paleta'), clara: str('chave da paleta'), escura: str('chave da paleta') }),
  fontes: obj({ titulo: str('família do Google Fonts para títulos'), texto: str('família do Google Fonts para a segunda voz ou o texto'), familias: lista(obj({ familia: str(), pesos: lista(int()), italico: bool() }), 'tudo o que precisa ser carregado do Google Fonts'), nota: str('quanto estas fontes são supostas e o que falta decidir'), alternativas: lista(str()) }),
  voz: obj({ tom: str(), frases: lista(str(), 'três frases de exemplo, sobre o negócio do cliente') }),
  assinatura: str('frase de assinatura lida na peça do cliente, ou vazio'),
  imagem: str('o estilo de foto do cliente, em um parágrafo'),
  pedidos_de_foto: lista(obj({ k: str(), descricao: str(), pedido: str('o pedido completo para o gerador de imagem') }), 'seis fotos que a biblioteca do cliente deveria ter'),
  regras: lista(str(), 'regras que toda arte do cliente segue, com contraste medido quando for o caso'),
  pendencias: lista(str(), 'o que o cliente ainda precisa decidir ou enviar'),
  leitura: obj({ comum: lista(str()), varia: lista(str()), fora: lista(str()) }, 'o que as referências têm em comum, o que muda de uma para outra, e o que ficou de fora'),
  css_base: str('CSS comum a todos os modelos do cliente'),
  modelos: lista(obj({ id: str('uma palavra minúscula, sem acento'), nome: str(), uso: str('para que tipo de post serve'), refs: lista(str('rótulo do arquivo de origem')), composicao: str('a composição descrita com precisão: o que fica onde, tamanhos, pesos, grafismos, e o que muda por variação'), tem_foto: bool() }))
});
const ESQ_REVISAO = obj({
  problemas: lista(obj({ gravidade: { type: 'string', enum: ['grave', 'medio', 'leve'] }, onde: str('formato e elemento'), o_que: str() })),
  aprovado: bool('verdadeiro se o print pode ir para o cliente como está'),
  mudou: bool('verdadeiro se o campo modelo traz uma versão corrigida'),
  modelo: ESQ_MODELO
});
const ESQ_POSTS = obj({
  hashtags: str(),
  posts: lista(obj({ nome: str('nome curto do post'), modelo: str('id do modelo'), variacao: str('chave da variação, ou vazio'), formato: { type: 'string', enum: ['4:5', '1:1', '9:16'] }, valores: lista(obj({ k: str('chave do campo'), texto: str() })), legenda: str() }))
});

const SISTEMA = [
  'Você é o diretor de arte do eazymidia, uma ferramenta que cria posts de redes sociais para marcas.',
  'Você lê as referências que um cliente enviou e escreve, em HTML e CSS, modelos de post que são só dele.',
  'Cada cliente tem um desenho próprio, tirado das referências dele. Nada de layout genérico de banco de modelos.',
  'Referência de outra marca empresta linguagem (composição, tipografia, ritmo, grafismo). Nunca empresta cor, nome, perfil, foto, símbolo ou texto.',
  'Todo texto sai em português do Brasil, com acentuação correta e sem travessão.',
  'Responda só com o JSON pedido.'
].join('\n');

/* ---------- o que entra no pacote ---------- */
const E = { medidas: null, leitura: null, modelos: new Map(), posts: [], hashtags: '', fontesUrl: '' };

function normalizar(plano, bruto, avisos) {
  const raiz = '.pk-' + ID + '.md-' + plano.id;
  const h = limparHTML(bruto.html), c = limparCSS(bruto.css, raiz, B);
  h.avisos.concat(c.avisos).forEach((a) => avisos.push(a));
  const chave = (x) => slug(x.k) || 'campo';
  return {
    id: plano.id, nome: plano.nome, uso: plano.uso, de: (plano.refs || []).map(nomeDoArquivo).join(' e '), refs: plano.refs || [], notas: bruto.notas || '',
    variacoes: (bruto.variacoes || []).map((v) => ({ k: slug(v.k), nome: v.nome })).filter((v) => v.k),
    campos: (bruto.campos || []).map((x) => ({ k: chave(x), rotulo: x.rotulo, tipo: ['linha', 'texto', 'lista'].indexOf(x.tipo) < 0 ? 'texto' : x.tipo, max: +x.max || 0, destaque: !!x.destaque, obrigatorio: !!x.obrigatorio, exemplo: String(x.exemplo || '').replace(/\\n/g, '\n'), dica: x.dica || '' })),
    opcoes: (bruto.opcoes || []).map((x) => ({ k: chave(x), rotulo: x.rotulo, padrao: !!x.padrao })),
    fotos: (bruto.fotos || []).map((x) => ({ k: chave(x), rotulo: x.rotulo, tipo: 'foto', exemplo: x.exemplo, dica: x.dica || '' })),
    html: h.texto, css: c.texto
  };
}
function nomeDoArquivo(rot) { const a = (E.leitura.arquivos || []).filter((x) => x.arquivo === rot)[0]; return a ? a.nome : rot; }
function srcDoArquivo(rot) { return rot === 'MARCA' ? B + 'marca.png' : B + 'referencias/' + rot.toLowerCase().replace('r', 'ref') + '.png'; }

function montarPacote() {
  const L = E.leitura, lg = E.medidas.logo;
  const mecanico = '.pk-' + ID + ' .logo { display: block; flex: none; width: 150px; aspect-ratio: ' + lg.largura + ' / ' + lg.altura + '; background: currentColor; -webkit-mask: url(' + B + 'logo/logo.png) center / contain no-repeat; mask: url(' + B + 'logo/logo.png) center / contain no-repeat; }';
  const p = {
    id: ID, nome: EXIBIR, segmento: SEGMENTO, site: '', trilha: 6, metaMes: 10,
    lidoEm: new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(' de ', ' de '),
    paleta: L.paleta, papeis: L.papeis,
    fontes: { titulo: L.fontes.titulo, texto: L.fontes.texto, url: E.fontesUrl, nota: L.fontes.nota, alternativas: L.fontes.alternativas || [] },
    logos: { padrao: B + 'logo/logo.png', escura: B + 'logo/logo.png', clara: B + 'logo/logo.png' },
    voz: L.voz, assinatura: L.assinatura || '', imagem: L.imagem, regras: L.regras,
    pendencias: (L.pendencias || []).map((t) => ({ t, feito: false })),
    referencias: (L.arquivos || []).filter((a) => /^(MARCA|R\d\d)$/.test(a.arquivo)).map((a) => ({ nome: a.nome, src: srcDoArquivo(a.arquivo), nota: a.nota, rotulo: a.arquivo, daMarca: !!a.da_marca })),
    leitura: L.leitura, pedidosDeFoto: L.pedidos_de_foto || [],
    css: [mecanico, E.cssBase].concat([...E.modelos.values()].map((m) => m.css)).join('\n'),
    modelos: [...E.modelos.values()].map((m) => ({ id: m.id, nome: m.nome, uso: m.uso, de: m.de, refs: m.refs, notas: m.notas, variacoes: m.variacoes, campos: m.campos, opcoes: m.opcoes, fotos: m.fotos, html: m.html })),
    fotos: BIBLIOTECA, canais: ['instagram', 'linkedin'], hashtags: E.hashtags, aprovador: '', posts: E.posts
  };
  return '/* ' + EXIBIR + ': pacote escrito pelo ' + ia.modelo + ' a partir da pasta do cliente, sem retoque humano.\n   Gerado por teste-gemini/rodar.mjs. Não edite: rode o teste de novo. */\nApp.registrarPacote(' + JSON.stringify(p, null, 1) + ');\n';
}

/* ---------- render ---------- */
let nav, srv, fila = Promise.resolve();
function emFila(fn) { const p = fila.then(fn); fila = p.catch(() => {}); return p; }
function renderizar(consulta, arquivo, largura) {
  return emFila(async () => {
    await writeFile(path.join(PUB, 'pacote.js'), montarPacote());
    return nav.fotografar(srv.base + '/teste-gemini/render.html?pacote=' + encodeURIComponent(PUB_REL + '/pacote.js') + '&id=' + ID + '&' + consulta + '&t=' + Date.now(), path.join(PUB, 'prints', arquivo), largura);
  });
}
function lerDiag(d) {
  const l = [];
  (d.fontes || []).filter((f) => !f.ok).forEach((f) => l.push('A fonte "' + f.familia + '" não carregou: o texto caiu numa fonte reserva.'));
  (d.artes || []).forEach((a) => {
    const onde = a.formato + (a.variacao ? ', variação ' + a.variacao : '');
    (a.estouros || []).forEach((k) => l.push(onde + ': o campo "' + k + '" não coube nem no tamanho mínimo.'));
    (a.letras || []).filter((x) => x.usado < x.ideal * 0.75).forEach((x) => l.push(onde + ': o campo "' + x.k + '" precisou cair de ' + x.ideal + 'px para ' + x.usado + 'px para caber.'));
    (a.fora || []).forEach((x) => l.push(onde + ': o campo "' + x.k + '" passa ' + x.px + 'px da borda ' + x.lado + ' da arte (o excesso é cortado).'));
    (a.seguranca || []).forEach((x) => l.push(onde + ': "' + x.k + '" entra ' + x.px + 'px na faixa de segurança ' + x.lado + ' do story.'));
    (a.sobrepostos || []).forEach((x) => l.push(onde + ': as caixas de "' + x[0] + '" e "' + x[1] + '" se sobrepõem.'));
    (a.vazios || []).forEach((k) => l.push(onde + ': o campo "' + k + '" tem exemplo mas ficou sem área visível.'));
    if (a.fotosFalhas) l.push(onde + ': ' + a.fotosFalhas + ' imagem não carregou.');
    if (a.semConteudo) l.push(onde + ': a arte ficou sem nenhum elemento visível.');
  });
  return l;
}

/* ---------- etapas ---------- */
async function preparar() {
  await mkdir(path.join(PRIV, 'respostas'), { recursive: true });
  await mkdir(path.join(PUB, 'prints'), { recursive: true });
  execFileSync('python3', [path.join(AQUI, 'preparar.py'), PASTA, path.join(PRIV, 'entrada')], { stdio: ['ignore', 'pipe', 'inherit'] });
  E.medidas = await lerJSON(path.join(PRIV, 'entrada', 'medidas.json'));
  await mkdir(path.join(PROT, B, 'referencias'), { recursive: true });
  await mkdir(path.join(PROT, B, 'logo'), { recursive: true });
  await copyFile(E.medidas.logo.origem, path.join(PROT, B, 'logo', 'logo.png'));
  if (E.medidas.cores) await copyFile(E.medidas.cores.origem, path.join(PROT, B, 'marca.png'));
  for (const r of E.medidas.referencias) await copyFile(r.origem, path.join(PROT, B, 'referencias', 'ref' + String(r.n).padStart(2, '0') + '.png'));
  diz('Entrada pronta:', E.medidas.referencias.length, 'referências;', 'cores medidas:', (E.medidas.cores ? E.medidas.cores.medidas : []).map((c) => c.hex).join(' '), '; logo', E.medidas.logo.hex);
}
const arq = (nome) => path.join(PRIV, 'entrada', nome);
const arquivoDoRotulo = (rot) => (rot === 'MARCA' ? 'cores.jpg' : rot === 'LOGO' ? 'logo.jpg' : rot.toLowerCase().replace('r', 'ref') + '.jpg');

async function lerReferencias() {
  const M = E.medidas;
  const L = await pedir('leitura', async () => {
    const partes = [texto([
      'Cliente: ' + NOME + '. Segmento: ' + SEGMENTO + '.',
      'O cliente enviou uma pasta com a logo, um arquivo de cores e ' + M.referencias.length + ' imagens de modelos. As imagens vêm a seguir, cada uma com o seu rótulo.',
      'As capturas de tela podem trazer botões e bordas do site de onde foram tiradas: ignore o que não for da arte. Uma captura pode mostrar várias artes juntas.'
    ].join('\n')), texto('LOGO (arquivo ' + M.logo.arquivo + ', ' + (M.logo.fundo_transparente ? 'fundo transparente' : 'fundo opaco') + '):'), await imagem(arq('logo.jpg'))];
    if (M.cores) { partes.push(texto('MARCA (arquivo ' + M.cores.arquivo + ', enviado pelo cliente como as cores da marca):')); partes.push(await imagem(arq('cores.jpg'))); }
    for (const r of M.referencias) { partes.push(texto('R' + String(r.n).padStart(2, '0') + ':')); partes.push(await imagem(arq(r.leve))); }
    partes.push(texto([
      'Cores medidas por código (são exatas; a sua leitura de cor pela imagem não é):',
      M.cores ? '- no arquivo MARCA: ' + M.cores.medidas.map((c) => c.hex + ' (' + Math.round(c.area * 100) + '% da área)').join(', ') : '- sem arquivo de cores',
      '- na logo: ' + M.logo.hex,
      '',
      'Fotos que a biblioteca do cliente já tem (para você saber o que existe ao planejar modelos com foto):',
      BIBLIOTECA.map((f) => '- ' + f.k + ': ' + f.nome).join('\n'),
      '',
      'Tarefa:',
      '1. arquivos: para MARCA e para cada R, diga o que é e se a peça é do próprio cliente ou de outra marca. Olhe nomes, perfis e cores para decidir.',
      '2. Design system do cliente. A paleta usa só as cores medidas, com o hex igual ao medido; escolha quais entram e diga o papel de cada uma. As fontes têm de existir no Google Fonts: escolha as mais próximas do que as referências mostram e diga na nota que são supostas. A voz sai do ritmo dos textos das referências e do que a peça do cliente diz. Nas regras, inclua as de contraste (que cor não pode ser letra sobre qual fundo).',
      '3. leitura: o que as referências têm em comum, o que muda de uma para outra, e o que ficou de fora por ser de outra marca.',
      '4. css_base: o CSS que vale para todos os modelos deste cliente. Todo seletor começa por `.pk-' + ID + '`. Na raiz `.pk-' + ID + '`, defina uma variável por cor da paleta, o fundo, a cor do texto e a família de letra padrão. Não fixe largura nem altura na raiz: a mesma base serve aos três formatos e o tamanho já vem do motor. Depois, as classes de letra que os modelos vão combinar (título, segunda voz, texto pequeno), cada uma com família, peso, caixa, espaçamento entre letras e entrelinha em em, e o que o `em` faz dentro dela.',
      '5. modelos: planeje exatamente ' + N_MODELOS + ' modelos de post para este cliente. Cada um nasce de uma ou mais referências e é diferente dos outros na composição, não só na cor. Aproveite a variedade das referências; se a peça do cliente tiver um grafismo próprio, um dos modelos nasce dela. A composição tem de estar descrita com precisão suficiente para outra pessoa desenhar sem ver a referência.',
      '6. pedidos_de_foto: seis fotos que a biblioteca deste cliente deveria ter, no estilo de imagem lido.'
    ].join('\n')));
    return { sistema: SISTEMA, partes, esquema: ESQ_LEITURA };
  });
  /* normaliza o que é mecânico e anota o que fugiu do pedido, sem corrigir o conteúdo */
  const avisos = [];
  const medidos = new Set((M.cores ? M.cores.medidas.map((c) => c.hex) : []).concat([M.logo.hex]));
  L.paleta.forEach((c) => { c.k = slug(c.k); c.hex = String(c.hex).toUpperCase(); if (!medidos.has(c.hex)) avisos.push('Cor ' + c.hex + ' (' + c.nome + ') não está entre as medidas.'); });
  ['primaria', 'secundaria', 'clara', 'escura'].forEach((k) => { L.papeis[k] = slug(L.papeis[k]); if (!L.paleta.some((c) => c.k === L.papeis[k])) avisos.push('Papel "' + k + '" aponta para uma cor que não está na paleta.'); });
  const usados = new Set();
  L.modelos = L.modelos.slice(0, N_MODELOS).map((m, i) => { let id = slug(m.id) || 'modelo' + (i + 1); while (usados.has(id)) id += 'b'; usados.add(id); return Object.assign({}, m, { id, refs: (m.refs || []).map((r) => String(r).toUpperCase().trim()).filter((r) => /^(MARCA|R\d\d)$/.test(r)) }); });
  if (L.modelos.length < N_MODELOS) avisos.push('Pedidos ' + N_MODELOS + ' modelos, vieram ' + L.modelos.length + '.');
  const base = limparCSS(L.css_base, '.pk-' + ID, B);
  E.cssBase = base.texto; base.avisos.forEach((a) => avisos.push('css_base: ' + a));
  E.leitura = L;
  const fontes = await conferirFontes(L.fontes.familias || []);
  E.fontesUrl = fontes.url; fontes.avisos.forEach((a) => avisos.push(a));
  diz('Leitura pronta:', L.paleta.length, 'cores;', 'fontes', L.fontes.titulo, '+', L.fontes.texto + ';', L.modelos.length, 'modelos planejados.');
  return avisos;
}

/* monta o endereço do Google Fonts e confere se as famílias existem */
async function conferirFontes(familias) {
  const avisos = [], ok = [];
  for (const f of familias) {
    const nome = String(f.familia || '').trim(); if (!nome) continue;
    const pesos = [...new Set((f.pesos || []).map(Number).filter((n) => n >= 100 && n <= 900))].sort((a, b) => a - b);
    const eixo = !pesos.length ? '' : f.italico ? ':ital,wght@' + pesos.map((p) => '0,' + p).concat(pesos.map((p) => '1,' + p)).join(';') : ':wght@' + pesos.join(';');
    const tentativas = [nome.replace(/ /g, '+') + eixo, nome.replace(/ /g, '+') + (pesos.length ? ':wght@' + pesos.join(';') : ''), nome.replace(/ /g, '+')];
    let achou = '';
    for (const t of [...new Set(tentativas)]) {
      try { const r = await fetch('https://fonts.googleapis.com/css2?family=' + t + '&display=swap', { signal: AbortSignal.timeout(15000) }); if (r.ok) { achou = t; break; } }
      catch (e) { achou = tentativas[0]; avisos.push('Não foi possível conferir a fonte "' + nome + '" no Google Fonts (sem rede).'); break; }
    }
    if (!achou) avisos.push('A fonte "' + nome + '" não existe no Google Fonts.');
    else { ok.push(achou); if (achou !== tentativas[0]) avisos.push('A fonte "' + nome + '" não tem todos os pesos ou o itálico pedidos; carregou o que existe.'); }
  }
  return { url: ok.length ? 'https://fonts.googleapis.com/css2?' + ok.map((t) => 'family=' + t).join('&') + '&display=swap' : '', avisos };
}

function fichaDoCliente() {
  const L = E.leitura;
  return JSON.stringify({ cliente: NOME, segmento: SEGMENTO, paleta: L.paleta, fontes: { titulo: L.fontes.titulo, texto: L.fontes.texto }, voz: L.voz, assinatura: L.assinatura, imagem: L.imagem, regras: L.regras }, null, 1);
}
async function imagensDasRefs(refs) {
  const partes = [];
  for (const r of refs) { const f = arq(arquivoDoRotulo(r)); if (existsSync(f)) { partes.push(texto('Referência ' + r + ' (' + nomeDoArquivo(r) + '):')); partes.push(await imagem(f)); } }
  return partes;
}

async function fazerModelo(plano, contrato, rel) {
  const raiz = '.pk-' + ID + '.md-' + plano.id, L = E.leitura;
  const cabeca = [
    texto(contrato),
    texto('FICHA DO CLIENTE\n' + fichaDoCliente()),
    texto('BASE DA MARCA (css_base, já carregada em toda arte)\n' + E.cssBase),
    texto('BIBLIOTECA DE FOTOS\n' + BIBLIOTECA.map((f) => '- ' + f.k + ': ' + f.nome).join('\n'))
  ];
  const outros = L.modelos.filter((m) => m.id !== plano.id).map((m) => '- ' + m.nome + ': ' + m.composicao.slice(0, 160)).join('\n');
  const bruto = await pedir('modelo-' + plano.id + '-v0', async () => ({
    sistema: SISTEMA, esquema: ESQ_MODELO,
    partes: cabeca.concat(await imagensDasRefs(plano.refs), [texto([
      'MODELO A ESCREVER',
      'id: ' + plano.id + '   raiz do CSS: ' + raiz,
      'nome: ' + plano.nome, 'uso: ' + plano.uso, 'tem foto: ' + (plano.tem_foto ? 'sim' : 'não'),
      'composição planejada: ' + plano.composicao,
      '',
      'Os outros modelos do cliente (este tem de ser diferente deles):', outros,
      '',
      'Escreva este modelo seguindo o contrato. Reproduza a composição da referência com as cores, a logo e a voz do cliente. Confira mentalmente as contas de posição nos três formatos: nada de texto fora da arte, em cima de outro texto ou sem contraste. Os exemplos dos campos falam do negócio do cliente e cabem no desenho.'
    ].join('\n'))])
  }));
  let atual = normalizar(plano, bruto, rel.trava);
  E.modelos.set(plano.id, atual);
  let diag = await renderizar('modelo=' + plano.id, plano.id + '-v0.png');
  rel.prints.push(plano.id + '-v0.png');
  rel.medidas.push(lerDiag(diag));
  diz('  ' + plano.id + ': escrito.', lerDiag(diag).length, 'avisos de medida.');

  try {
  for (let v = 1; v <= VOLTAS; v++) {
    const anterior = plano.id + '-v' + (v - 1) + '.png', medidas = lerDiag(diag);
    const r = await pedir('modelo-' + plano.id + '-v' + v, async () => ({
      sistema: SISTEMA, esquema: ESQ_REVISAO, nivel: process.env.GEMINI_PENSAR_REVISAO,
      partes: cabeca.concat(await imagensDasRefs(plano.refs), [
        texto('PRINT DO MODELO como ele saiu de verdade. Linha de cima: a primeira variação em 4:5, 1:1 e 9:16. Linha de baixo, quando existe: as outras variações em 4:5. Os rótulos cinza acima de cada arte não fazem parte dela.'),
        await imagem(path.join(PUB, 'prints', anterior)),
        texto([
          'MEDIDAS FEITAS NO NAVEGADOR', medidas.length ? medidas.map((m) => '- ' + m).join('\n') : '- nenhum problema medido',
          '',
          'MODELO ATUAL (id ' + plano.id + ', raiz ' + raiz + ')',
          JSON.stringify({ variacoes: atual.variacoes, campos: atual.campos, opcoes: atual.opcoes, fotos: atual.fotos, html: atual.html, css: atual.css }, null, 1),
          '',
          'composição planejada: ' + plano.composicao,
          '',
          'Você é o revisor. Compare o print com a referência e com o plano, como um diretor de arte exigente:',
          '- o desenho lembra a referência na composição, na escala da letra e no grafismo, com as cores do cliente?',
          '- algum texto está cortado, pequeno demais, em cima de outro elemento, em cima do rosto da foto, ou com pouco contraste?',
          '- a logo aparece e tem contraste?',
          '- os três formatos funcionam? No story, texto e logo ficam fora das faixas de segurança?',
          '- as variações funcionam?',
          'Liste os problemas que você vê, do mais grave ao mais leve. Se houver o que corrigir, marque mudou e devolva em modelo a versão inteira corrigida (todos os campos, HTML e CSS completos). Se o print pode ir para o cliente como está, marque aprovado, mudou falso, e deixe html e css vazios.'
        ].join('\n'))
      ])
    }));
    const volta = { volta: v, aprovado: !!r.aprovado, mudou: !!r.mudou, problemas: r.problemas || [] };
    rel.voltas.push(volta);
    if (!r.mudou || !r.modelo || !String(r.modelo.html || '').trim() || !String(r.modelo.css || '').trim()) { diz('  ' + plano.id + ': volta ' + v + ', ' + (r.aprovado ? 'aprovado pelo revisor.' : 'sem mudança.')); break; }
    atual = normalizar(plano, r.modelo, rel.trava);
    E.modelos.set(plano.id, atual);
    diag = await renderizar('modelo=' + plano.id, plano.id + '-v' + v + '.png');
    rel.prints.push(plano.id + '-v' + v + '.png');
    rel.medidas.push(lerDiag(diag));
    diz('  ' + plano.id + ': volta ' + v + ' corrigiu ' + volta.problemas.length + ' pontos.', lerDiag(diag).length, 'avisos de medida.');
  }
  } catch (e) { rel.interrompido = e.message; diz('  ' + plano.id + ': conferência interrompida.', e.message.slice(0, 120)); }
  rel.final = diag;
}

async function escreverPosts() {
  const modelos = [...E.modelos.values()];
  if (!modelos.length) return [];
  const r = await pedir('posts', async () => ({
    sistema: SISTEMA, esquema: ESQ_POSTS,
    partes: [texto([
      'FICHA DO CLIENTE', fichaDoCliente(), '',
      'MODELOS DO CLIENTE (campos de cada um)',
      JSON.stringify(modelos.map((m) => ({ id: m.id, nome: m.nome, uso: m.uso, variacoes: m.variacoes.map((v) => v.k), campos: m.campos.map((c) => ({ k: c.k, rotulo: c.rotulo, tipo: c.tipo, max: c.max, dica: c.dica, exemplo: c.exemplo })) })), null, 1), '',
      'Escreva ' + Math.min(8, modelos.length) + ' posts de exemplo para a agenda deste cliente, cada um em um modelo diferente.',
      'Os textos são novos, não repita os exemplos dos campos. Respeite o tipo, o limite e o formato de linhas de cada campo (o exemplo mostra quantas linhas e de que tamanho o desenho aguenta), e use os asteriscos como a dica do campo explica.',
      'Cada post tem legenda de uma a três frases, na voz do cliente. Resultado em número só se o cliente informou: não invente dado.',
      'Em hashtags, de duas a quatro para o cliente.'
    ].join('\n'))]
  }));
  const avisos = [];
  E.hashtags = r.hashtags || '';
  E.posts = (r.posts || []).map((p, i) => {
    const m = E.modelos.get(slug(p.modelo));
    if (!m) { avisos.push('Post "' + p.nome + '" pede um modelo que não existe: ' + p.modelo); return null; }
    const v = {};
    (p.valores || []).forEach((x) => { const k = slug(x.k); if (m.campos.some((c) => c.k === k)) v[k] = String(x.texto || '').replace(/\\n/g, '\n'); else avisos.push('Post "' + p.nome + '": campo desconhecido ' + x.k); });
    const vari = slug(p.variacao);
    return { nome: p.nome, modelo: m.id, variacao: m.variacoes.some((x) => x.k === vari) ? vari : '', dia: 14 + i + (i > 4 ? 2 : 0), hora: ['09:00', '12:00', '18:00'][i % 3], status: 'rascunho', formato: ['4:5', '1:1', '9:16'].indexOf(p.formato) < 0 ? '4:5' : p.formato, v, vf: {}, legenda: p.legenda || '' };
  }).filter(Boolean);
  return avisos;
}

/* ---------- principal ---------- */
async function main() {
  const t0 = Date.now(), env = await lerEnv();
  const modeloIA = env.GEMINI_MODELO || 'gemini-4-carbon', pensar = env.GEMINI_PENSAR || 'high';
  process.env.GEMINI_PENSAR_REVISAO = env.GEMINI_PENSAR_REVISAO || pensar;
  if (ENSAIO) ia = clienteDeEnsaio(ID);
  else if (SO_GUARDADO) ia = { modelo: modeloIA, pedir: null };
  else {
    if (!env.GEMINI_API_KEY) { console.error('Falta a chave. Abra ' + path.join(AQUI, '.env') + ' e preencha GEMINI_API_KEY (crie em https://aistudio.google.com/apikey).'); process.exit(2); }
    ia = criarCliente({ chave: env.GEMINI_API_KEY, modelo: modeloIA, pensar });
  }
  diz(ENSAIO ? 'ENSAIO: nenhuma chamada ao Gemini.' : 'Modelo ' + modeloIA + ', raciocínio ' + pensar + '.');

  const rel = { quando: new Date().toISOString(), ensaio: ENSAIO, ia: ia.modelo, pensar, cliente: { id: ID, nome: NOME, exibir: EXIBIR }, pasta: PASTA, leitura: { avisos: [] }, modelos: [], posts: { avisos: [] } };
  await preparar();
  rel.entrada = { referencias: E.medidas.referencias.length, cores: E.medidas.cores ? E.medidas.cores.medidas : [], logo: E.medidas.logo.hex };
  if (!E.medidas.logo.fundo_transparente) rel.leitura.avisos.push('A logo não tem fundo transparente: ela sai como um retângulo cheio até alguém recortar.');
  const contrato = (await readFile(path.join(AQUI, 'contrato.md'), 'utf8')).replace(/\{ID\}/g, ID);

  rel.leitura.avisos = rel.leitura.avisos.concat(await lerReferencias());
  srv = await servir(PROT); nav = await abrirNavegador(path.join(PRIV, '.chrome'));
  try {
    diz('Escrevendo', E.leitura.modelos.length, 'modelos,', JUNTOS, 'por vez, com até', VOLTAS, 'voltas de conferência cada.');
    const fila2 = E.leitura.modelos.map((plano) => ({ plano, rel: { id: plano.id, nome: plano.nome, refs: plano.refs, voltas: [], prints: [], medidas: [], trava: [], final: null, erro: '' } }));
    fila2.forEach((x) => rel.modelos.push(x.rel));
    let prox = 0;
    await Promise.all(Array.from({ length: Math.max(1, JUNTOS) }, async () => {
      while (prox < fila2.length) {
        const x = fila2[prox++];
        try { await fazerModelo(x.plano, contrato, x.rel); }
        catch (e) { x.rel.erro = e.message; x.rel.pendente = !!e.pendente; E.modelos.delete(x.plano.id); diz('  ' + x.plano.id + (e.pendente ? ': ainda não escrito.' : ': FALHOU.'), e.message.slice(0, 200)); }
      }
    }));
    /* a ordem do pacote segue o plano, não a ordem em que os modelos terminaram */
    E.modelos = new Map(E.leitura.modelos.filter((p) => E.modelos.has(p.id)).map((p) => [p.id, E.modelos.get(p.id)]));
    try { rel.posts.avisos = await escreverPosts(); } catch (e) { rel.posts.avisos = ['Os posts não foram escritos: ' + e.message]; }
    if (E.posts.length) { const d = await renderizar('posts=1', 'posts.png', 2300); rel.posts.medidas = lerDiag(d); rel.posts.total = E.posts.length; }
    else await emFila(() => writeFile(path.join(PUB, 'pacote.js'), montarPacote()));
  } finally { await nav.fechar(); srv.fechar(); }

  rel.parado = parado; rel.soGuardado = SO_GUARDADO;
  rel.tempo_s = Math.round((Date.now() - t0) / 1000);
  rel.uso = { chamadas: total.chamadas, entrada: total.entrada, saida: total.saida, raciocinio: total.raciocinio, segundos_de_ia: Math.round(total.ms / 1000), etapas: total.etapas };
  const pr = PRECOS[ia.modelo];
  rel.custo_usd = pr ? +((total.entrada * pr[0] + (total.saida + total.raciocinio) * pr[1]) / 1e6).toFixed(2) : null;
  await writeFile(path.join(PRIV, 'relatorio.json'), JSON.stringify(rel, null, 1));
  await writeFile(path.join(PUB, 'relatorio.js'), 'window.RELATORIO = ' + JSON.stringify(rel) + ';\n');
  const bons = rel.modelos.filter((m) => !m.erro).length;
  diz('Pronto em ' + rel.tempo_s + 's:', bons + ' de ' + rel.modelos.length + ' modelos,', E.posts.length + ' posts,', total.chamadas + ' chamadas,', (total.entrada + total.saida + total.raciocinio).toLocaleString('pt-BR') + ' tokens' + (rel.custo_usd !== null ? ', cerca de US$ ' + rel.custo_usd : '') + '.');
  diz('Pacote: ' + path.join(PUB, 'pacote.js'));
}
main().catch((e) => { console.error('O teste parou:', e.message); process.exit(1); });
