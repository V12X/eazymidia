/* Checagem de escrita dos modelos: o HTML e o CSS de um modelo só valem dentro da marca e sem código.
   Aqui ela serve de revisor: diz o que seria removido, para o modelo ser corrigido antes de virar arte.
   No produto, a mesma regra roda no servidor como trava, com um analisador de verdade. */

const TAGS = new Set(['div', 'span', 'p', 'b', 'i', 'em', 'strong', 'u', 's', 'small', 'sup', 'sub', 'br', 'hr', 'img', 'ul', 'ol', 'li',
  'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'clippath', 'mask', 'pattern', 'lineargradient', 'radialgradient', 'stop', 'text', 'tspan']);

export function limparHTML(html) {
  const avisos = [];
  let h = String(html || '');
  h = h.replace(/<!--[\s\S]*?-->/g, '');
  h = h.replace(/<(script|style|iframe|object|embed|template|noscript|foreignObject)\b[\s\S]*?<\/\1\s*>/gi, (m, t) => { avisos.push('bloco <' + t + '> removido'); return ''; });
  h = h.replace(/<\/?([a-zA-Z][\w:-]*)\b([^>]*)>/g, (m, tag, attrs) => {
    if (!TAGS.has(tag.toLowerCase())) { avisos.push('tag <' + tag + '> removida'); return ''; }
    if (m[1] === '/') return '</' + tag + '>';
    let a = attrs;
    a = a.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, () => { avisos.push('evento removido em <' + tag + '>'); return ''; });
    a = a.replace(/\s+(?:xlink:)?href\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, () => { avisos.push('link removido em <' + tag + '>'); return ''; });
    a = a.replace(/\s+srcset\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    let fora = false;
    a = a.replace(/\s+src\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, (s, v) => {
      if (/^["']?\{\{(foto:\w+|logo(?::\w+)?)\}\}["']?$/.test(v)) return s;
      avisos.push('imagem de fora removida'); fora = true; return '';
    });
    if (fora && tag.toLowerCase() === 'img') return '';
    a = a.replace(/\s+style\s*=\s*("[^"]*"|'[^']*')/gi, (s, v) => {
      if (/url\s*\(|expression\s*\(|javascript:|@import/i.test(v.replace(/\{\{foto:\w+\}\}/g, ''))) { avisos.push('style com endereço removido'); return ''; }
      return s.replace(/position\s*:\s*fixed/gi, 'position: absolute');
    });
    if (/javascript:/i.test(a)) { avisos.push('javascript: removido'); a = a.replace(/javascript:/gi, ''); }
    return '<' + tag + a + '>';
  });
  return { texto: h.trim(), avisos };
}

export function partirSeletores(s) {
  const out = []; let nivel = 0, ini = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(' || c === '[') nivel++; else if (c === ')' || c === ']') nivel--;
    else if (c === ',' && nivel === 0) { out.push(s.slice(ini, i)); ini = i + 1; }
  }
  out.push(s.slice(ini));
  return out.map((x) => x.trim()).filter(Boolean);
}

/* raiz: '.pk-jetg' (base da marca) ou '.pk-jetg.md-cartao' (um modelo). Todo seletor passa a começar por ela. */
export function limparCSS(css, raiz, permitido) {
  const avisos = [], pk = raiz.split('.md-')[0];
  let c = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/<\/?style[^>]*>/gi, '');
  const regras = [];
  let i = 0;
  while (i < c.length) {
    const abre = c.indexOf('{', i);
    if (abre < 0) break;
    let seletor = c.slice(i, abre).trim();
    /* instrução solta antes do seletor (@import ...; ou declaração fora de bloco): cai fora, o seletor fica */
    if (seletor.indexOf(';') >= 0) { seletor.split(';').slice(0, -1).forEach((x) => { if (x.trim()) avisos.push('instrução ' + x.trim().split(/[\s(]/)[0] + ' removida'); }); seletor = seletor.slice(seletor.lastIndexOf(';') + 1).trim(); }
    let nivel = 1, j = abre + 1;
    while (j < c.length && nivel > 0) { if (c[j] === '{') nivel++; else if (c[j] === '}') nivel--; j++; }
    const corpo = c.slice(abre + 1, j - 1);
    i = j;
    if (!seletor) continue;
    if (seletor[0] === '@') { avisos.push('regra ' + seletor.split(/\s/)[0] + ' removida'); continue; }
    if (corpo.indexOf('{') >= 0) { avisos.push('regra aninhada removida'); continue; }
    const sels = partirSeletores(seletor).map((s) => {
      s = s.replace(/^(?::root|html|body)\b\s*/i, '');
      if (!s) return raiz;
      if (s.indexOf(raiz) === 0) return s;
      if (s.indexOf(pk) === 0 && raiz !== pk) { avisos.push('seletor preso ao modelo: ' + s); return raiz + s.slice(pk.length).replace(/^\.md-[\w-]+/, ''); }
      if (/^\.md-[\w-]+/.test(s) && raiz !== pk) return raiz + s.replace(/^\.md-[\w-]+/, '');
      if (/^\.(var|fmt)-[\w-]+/.test(s)) return raiz + s;
      avisos.push('seletor preso ao cliente: ' + s);
      return raiz + ' ' + s;
    });
    let decl = corpo.replace(/url\s*\(\s*(["']?)([^)"']*)\1\s*\)/gi, (m, q, u) => {
      if (/^data:image\/(svg\+xml|png)[;,]/i.test(u) || (permitido && u.indexOf(permitido) === 0)) return m;
      avisos.push('endereço removido do CSS'); return 'none';
    });
    decl = decl.replace(/expression\s*\([^)]*\)/gi, '').replace(/(-moz-binding|behavior)\s*:[^;]*;?/gi, '')
      .replace(/position\s*:\s*fixed/gi, () => { avisos.push('position fixed virou absolute'); return 'position: absolute'; })
      .replace(/animation[\w-]*\s*:[^;]*;?/gi, '').replace(/\s+/g, ' ').trim();
    regras.push(sels.join(', ') + ' { ' + decl + ' }');
  }
  return { texto: regras.join('\n'), avisos };
}
