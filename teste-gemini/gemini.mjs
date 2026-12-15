/* Cliente mínimo da Interactions API do Gemini, sem biblioteca.
   Formato conferido na documentação oficial em 13 de dezembro de 2026 (aistudio.google.com/docs/interactions).
   A chave só viaja no cabeçalho x-goog-api-key e nunca é impressa. */
import { readFile } from 'node:fs/promises';

const ENDERECO = 'https://generativelanguage.googleapis.com/v1beta/interactions';

/* US$ por milhão de tokens (entrada, saída com raciocínio), lidos na página de preços em 13/12/2026 */
export const PRECOS = {
  'gemini-4-carbon': [4, 20],
  'gemini-4-neon': [3, 15],
  'gemini-4-hydrogen': [1.5, 7.5]
};

export async function imagem(caminho) {
  const mime = /\.png$/i.test(caminho) ? 'image/png' : 'image/jpeg';
  return { type: 'image', data: (await readFile(caminho)).toString('base64'), mime_type: mime };
}
export function texto(t) { return { type: 'text', text: t }; }

function extrairJSON(t) {
  t = String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(t); } catch (e) {
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
    throw e;
  }
}
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export function criarCliente({ chave, modelo, pensar }) {
  const uso = { chamadas: 0, entrada: 0, saida: 0, raciocinio: 0, ms: 0, porEtapa: [] };

  async function pedir({ etapa, sistema, partes, esquema, nivel }) {
    const corpo = {
      model: modelo,
      system_instruction: sistema,
      input: partes,
      response_format: { type: 'text', mime_type: 'application/json', schema: esquema },
      generation_config: { thinking_level: nivel || pensar },
      store: false
    };
    let semEsquema = false, ultimo = '';
    for (let tentativa = 1; tentativa <= 7; tentativa++) {
      const t0 = Date.now();
      let resp, bruto;
      try {
        resp = await fetch(ENDERECO, {
          method: 'POST',
          headers: { 'x-goog-api-key': chave, 'Api-Revision': '2026-05-20', 'Content-Type': 'application/json' },
          body: JSON.stringify(corpo),
          signal: AbortSignal.timeout(11 * 60 * 1000)
        });
        bruto = await resp.text();
      } catch (e) {
        ultimo = 'rede: ' + e.message;
        await espera(4000 * tentativa); continue;
      }
      if (!resp.ok) {
        ultimo = 'HTTP ' + resp.status + ': ' + bruto.slice(0, 600);
        if (resp.status === 400 && !semEsquema && /schema|response_format/i.test(bruto)) {
          /* o esquema não passou: pede JSON livre e segue */
          semEsquema = true; corpo.response_format = { type: 'text', mime_type: 'application/json' }; continue;
        }
        /* faixa gratuita: o limite por minuto estoura fácil, então a espera é longa */
        /* limite por dia: não adianta insistir, e cada tentativa pode contar na cota */
        if (resp.status === 402) { const e = new Error('[' + etapa + '] crédito pré-pago do Google esgotado (HTTP 402)'); e.limiteDiario = true; throw e; }
        if (resp.status === 429 && /per day|daily/i.test(bruto)) { const e = new Error('[' + etapa + '] limite diário da faixa gratuita: ' + (bruto.match(/limit: [^)]*\)/) || [''])[0]); e.limiteDiario = true; throw e; }
        if (resp.status === 429 || resp.status >= 500) { console.error('   [' + etapa + '] tentativa ' + tentativa + ' de 7: HTTP ' + resp.status + (resp.status === 503 ? ' (modelo sobrecarregado)' : '') + ', esperando'); await espera(Math.min(60000, 20000 * tentativa)); continue; }
        throw new Error('[' + etapa + '] ' + ultimo);
      }
      let r;
      try { r = JSON.parse(bruto); } catch (e) { ultimo = 'resposta ilegível'; continue; }
      const u = r.usage || {}, ms = Date.now() - t0;
      const linha = { etapa, ms, entrada: u.total_input_tokens || 0, saida: u.total_output_tokens || 0, raciocinio: u.total_thought_tokens || 0, status: r.status, semEsquema };
      uso.chamadas++; uso.entrada += linha.entrada; uso.saida += linha.saida; uso.raciocinio += linha.raciocinio; uso.ms += ms; uso.porEtapa.push(linha);
      const saida = (r.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
      if (r.status !== 'completed' && !saida.trim()) { ultimo = 'status ' + r.status + (r.errors ? ' ' + JSON.stringify(r.errors).slice(0, 300) : ''); continue; }
      try { return { dados: extrairJSON(saida), uso: linha }; } catch (e) { ultimo = 'JSON inválido na resposta (status ' + r.status + ')'; }
    }
    throw new Error('[' + etapa + '] sem resposta útil depois de 7 tentativas. Último problema: ' + ultimo);
  }

  function custo() {
    const p = PRECOS[modelo];
    return p ? (uso.entrada * p[0] + (uso.saida + uso.raciocinio) * p[1]) / 1e6 : null;
  }
  return { pedir, uso, custo, modelo };
}
