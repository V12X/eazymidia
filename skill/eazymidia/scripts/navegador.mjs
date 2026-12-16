/* Navegador sem tela para a conferência e para o PNG da arte. Fala direto com o Chrome (protocolo DevTools),
   sem biblioteca, e serve a pasta da marca num endereço local só enquanto o comando roda. Pede Node 22 ou mais novo. */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
].filter(Boolean);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf' };

/* /folha.html e /motor.js saem da skill; /marca/... sai da pasta da marca; /_pedido.json é o pedido da vez */
export function servir(dirSkill, dirMarca) {
  const estado = { pedido: {} };
  return new Promise((ok) => {
    const srv = createServer(async (req, res) => {
      try {
        const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        if (rel === '/_pedido.json') { res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(estado.pedido)); }
        let raiz, resto;
        if (rel === '/folha.html' || rel === '/motor.js') { raiz = dirSkill; resto = rel; }
        else if (rel.indexOf('/marca/') === 0) { raiz = dirMarca; resto = rel.slice('/marca'.length); }
        else { res.writeHead(404); return res.end(); }
        const alvo = path.join(raiz, resto);
        if (alvo.indexOf(raiz + path.sep) !== 0) { res.writeHead(403); return res.end(); }
        const dados = await readFile(alvo);
        res.writeHead(200, { 'Content-Type': MIME[path.extname(alvo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(dados);
      } catch (e) { res.writeHead(404); res.end(); }
    });
    srv.listen(0, '127.0.0.1', () => ok({ base: 'http://127.0.0.1:' + srv.address().port, pedir: (p) => { estado.pedido = p; }, fechar: () => srv.close() }));
  });
}

export async function abrirNavegador() {
  if (typeof WebSocket === 'undefined') throw new Error('Este comando pede Node 22 ou mais novo (o seu é ' + process.version + ').');
  const exe = CHROME.find((p) => existsSync(p));
  if (!exe) throw new Error('Chrome não encontrado. Instale o Google Chrome ou aponte o executável em CHROME_PATH.');
  const perfil = path.join(os.tmpdir(), 'eazymidia-chrome-' + process.pid);
  await rm(perfil, { recursive: true, force: true });
  await mkdir(perfil, { recursive: true });
  const proc = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + perfil, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--disable-extensions', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, erro) => {
    let buf = '';
    const t = setTimeout(() => erro(new Error('O Chrome não abriu a tempo.')), 20000);
    proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); ok(m[1]); } });
    proc.on('exit', () => { clearTimeout(t); erro(new Error('O Chrome fechou antes de abrir.')); });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, erro) => { ws.onopen = ok; ws.onerror = () => erro(new Error('Sem conexão com o Chrome.')); });
  let seq = 0; const espera = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && espera.has(m.id)) { const p = espera.get(m.id); espera.delete(m.id); m.error ? p.erro(new Error(m.error.message)) : p.ok(m.result); } };
  const cmd = (method, params, sessionId) => new Promise((ok, erro) => { const id = ++seq; espera.set(id, { ok, erro }); ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
  const { targetId } = await cmd('Target.createTarget', { url: 'about:blank' });
  const { sessionId: sid } = await cmd('Target.attachToTarget', { targetId, flatten: true });
  await cmd('Page.enable', {}, sid); await cmd('Runtime.enable', {}, sid);

  /* abre a folha, espera ela dizer que terminou (window.__diag) e salva o print. Devolve também, em diag.fundo, um segundo
     print sem as letras e sem a logo: é nele que se mede o contraste do texto com o que está atrás. */
  async function fotografar(url, arquivo, largura, altura) {
    await cmd('Emulation.setDeviceMetricsOverride', { width: largura || 1700, height: altura || 1000, deviceScaleFactor: 1, mobile: false }, sid);
    await cmd('Page.navigate', { url }, sid);
    let diag = null;
    for (let n = 0; n < 160 && !diag; n++) {
      await new Promise((r) => setTimeout(r, 250));
      const r = await cmd('Runtime.evaluate', { expression: 'window.__diag ? JSON.stringify(window.__diag) : ""', returnByValue: true }, sid).catch(() => null);
      if (r && r.result && r.result.value) diag = JSON.parse(r.result.value);
    }
    if (!diag) throw new Error('A folha de render não terminou.');
    if (diag.erro) throw new Error('A folha de render falhou: ' + diag.erro);
    const print = async () => Buffer.from((await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: altura ? largura : diag.largura, height: altura || diag.altura, scale: 1 } }, sid)).data, 'base64');
    const imagem = await print();
    await mkdir(path.dirname(arquivo), { recursive: true });
    await writeFile(arquivo, imagem);
    if ((diag.artes || []).length) { await cmd('Runtime.evaluate', { expression: 'Motor.esconderTexto()', awaitPromise: true }, sid); diag.fundo = await print(); }
    return diag;
  }
  async function fechar() { try { ws.close(); } catch (e) {} proc.kill(); await new Promise((r) => setTimeout(r, 300)); await rm(perfil, { recursive: true, force: true }).catch(() => {}); }
  return { fotografar, fechar };
}
