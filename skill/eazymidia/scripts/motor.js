/* Motor de arte da eazymidia. Roda no navegador (folha.html).
   O desenho de cada marca é dado: HTML e CSS do modelo, com campos. O motor só preenche os campos, põe a foto,
   encaixa o texto na caixa que o modelo reservou e mede o resultado. Ele não conhece nenhuma marca. */
(function () {
  'use strict';
  var ALTURAS = { '4:5': 1350, '3:4': 1440, '1:1': 1080, '9:16': 1920 };
  var LARGURA = 1080;

  function esc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function textoArte(t) { return esc(t).replace(/\{/g, '&#123;').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>'); }
  function camposDe(mod) { return (mod.campos || []).concat(mod.opcoes || []); }
  function valorDe(mod, s, k) {
    var v = s.valores && s.valores[k];
    if (v === true) return 'sim';
    if (v === false) return '';
    if (v !== undefined && v !== null) return v;
    var c = camposDe(mod).filter(function (x) { return x.k === k; })[0];
    return c ? (c.exemplo !== undefined ? c.exemplo : (c.padrao ? 'sim' : '')) : '';
  }
  function variacaoDe(mod, s) {
    var vs = mod.variacoes || [];
    return vs.some(function (x) { return x.k === s.variacao; }) ? s.variacao : (vs[0] ? vs[0].k : '');
  }
  var FOTO_VAZIA = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><rect width="400" height="500" fill="#8E8E93"/><path d="M0 500L150 300l90 110 60-70 100 160z" fill="#75757A"/><circle cx="290" cy="170" r="34" fill="#A9A9AE"/></svg>');
  /* recorte de espera: uma silhueta cinza sobre fundo transparente, para o desenho poder ser julgado antes da foto existir */
  var RECORTE_VAZIO = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 400"><path d="M0 170h300c40 0 70 20 100 40l90 50c30 18 60 18 90 0l90-50c30-20 60-40 100-40h230v120H770c-30 0-55 15-80 30l-110 60c-40 22-80 22-120 0l-110-60c-25-15-50-30-80-30H0z" fill="#8E8E93"/></svg>');
  function fotoDe(marca, mod, s, k) {
    var slot = (mod.fotos || []).filter(function (x) { return x.k === k; })[0] || {}, lib = marca.fotos || [];
    var quer = (s.fotos && s.fotos[k]) || slot.exemplo;
    var f = lib.filter(function (x) { return x.k === quer; })[0];
    return f ? f.src : (slot.tipo === 'recorte' ? RECORTE_VAZIO : FOTO_VAZIA);
  }

  /* a linguagem do modelo: {{campo}}, {{#campo}}, {{^campo}}, {{#cada:lista}}, {{foto:k}}, {{logo}}, {{cor:k}} */
  function montar(tpl, ctx) {
    tpl = tpl.replace(/\{\{#cada:(\w+)\}\}([\s\S]*?)\{\{\/cada\}\}/g, function (_, k, corpo) {
      return String(ctx.val(k) || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l, i) {
        var p = l.split('|').map(function (x) { return x.trim(); }), pv = function (t) { return p['abcd'.indexOf(t)] || ''; };
        return corpo.replace(/\{\{#([abcd])\}\}([\s\S]*?)\{\{\/\1\}\}/g, function (_, t, c) { return pv(t) ? c : ''; })
          .replace(/\{\{(item|n|nn|[abcd])\}\}/g, function (_, t) { return t === 'item' ? textoArte(l) : t === 'n' ? String(i + 1) : t === 'nn' ? (i < 9 ? '0' : '') + (i + 1) : textoArte(pv(t)); });
      }).join('');
    });
    var antes;
    do {
      antes = tpl;
      tpl = tpl.replace(/\{\{([#^])(\w+)\}\}((?:(?!\{\{[#^]\w+\}\})[\s\S])*?)\{\{\/\2\}\}/g, function (_, sinal, k, corpo) { var tem = !!String(ctx.val(k) || '').trim(); return (sinal === '#') === tem ? corpo : ''; });
    } while (tpl !== antes);
    return tpl.replace(/\{\{foto:(\w+)\}\}/g, function (_, k) { return ctx.foto(k); })
      .replace(/\{\{logo(?::(\w+))?\}\}/g, function (_, k) { return ctx.logo(k); })
      .replace(/\{\{cor:(\w+)\}\}/g, function (_, k) { return ctx.cor(k); })
      .replace(/\{\{(\w+)\}\}/g, function (_, k) { return textoArte(ctx.val(k)); });
  }

  /* s = { variacao, formato, valores, fotos } */
  function html(marca, mod, s) {
    var H = ALTURAS[s.formato] || 1350, safe = s.formato === '9:16' ? Math.round(H * 0.14) : 0, vari = variacaoDe(mod, s);
    var ctx = {
      val: function (k) { return k === 'site' ? (marca.site || '') : k === 'marca' ? marca.nome : valorDe(mod, s, k); },
      foto: function (k) { return fotoDe(marca, mod, s, k); },
      logo: function (k) { var l = k && marca.logos && marca.logos[k]; return (l && l.src) || (marca.logo && marca.logo.src) || ''; },
      cor: function (k) { var c = (marca.cores || []).filter(function (x) { return x.k === k; })[0]; return c ? c.hex : '#000000'; }
    };
    return '<div class="art" style="height:' + H + 'px;--H:' + H + 'px;--safe:' + safe + 'px">' +
      '<div class="pk pk-' + marca.id + ' md-' + mod.id + (vari ? ' var-' + vari : '') + ' fmt-' + s.formato.replace(':', '') + '">' + montar(mod.html, ctx) + '</div></div>';
  }

  /* o texto encolhe até caber na caixa que o modelo reservou (max-height), sem passar do mínimo de data-fit */
  function encaixar(art) {
    [].forEach.call(art.querySelectorAll('[data-fit]'), function (el) {
      el.style.fontSize = ''; el.removeAttribute('data-estourou');
      var cs = getComputedStyle(el), min = +el.dataset.fit || 24, fs = parseFloat(cs.fontSize) || min, n = 0;
      var lim = /%$/.test(cs.maxHeight) ? el.parentElement.clientHeight * parseFloat(cs.maxHeight) / 100 : parseFloat(cs.maxHeight);
      var passa = function () { var h = 0; if (!isNaN(lim)) { el.style.maxHeight = 'none'; h = el.offsetHeight; el.style.maxHeight = ''; } return (!isNaN(lim) && h > lim + 1) || el.scrollWidth > el.clientWidth + 2; };
      while (passa() && fs > min && n++ < 90) { fs = Math.max(min, fs - Math.max(1, Math.round(fs * 0.04))); el.style.fontSize = fs + 'px'; }
      if (passa()) el.setAttribute('data-estourou', '');
    });
  }

  /* regras que valem para toda arte, mais a logo da marca desenhada em uma cor só (a do color do elemento) */
  function cssMotor(marca) {
    var lg = marca.logo || {}, raz = (lg.largura || 3) + ' / ' + (lg.altura || 1);
    return [
      '.art { position: absolute; left: 0; top: 0; width: ' + LARGURA + 'px; overflow: hidden; transform-origin: 0 0; background: #FFFFFF; color: #111111; font-family: "' + ((marca.fontes && marca.fontes.texto) || 'sans-serif') + '", sans-serif; }',
      '.art .pk { position: absolute; inset: 0; overflow: hidden; }',
      '.art .pk, .art .pk * { box-sizing: border-box; }',
      '.art .pk em { font-style: normal; }',
      '.art .pk img { display: block; }',
      '.art .pk [data-fit] { overflow: hidden; }',
      lg.src ? '.pk-' + marca.id + ' .logo { display: block; flex: none; width: 150px; aspect-ratio: ' + raz + '; background: currentColor; -webkit-mask: url("' + lg.src + '") center / contain no-repeat; mask: url("' + lg.src + '") center / contain no-repeat; }' : ''
    ].join('\n');
  }
  function instalar(marca, base, modelos) {
    var f = marca.fontes || {};
    /* a folha só desenha depois que a lista de fontes chegou: antes disso o navegador nem sabe que há fonte para baixar */
    var pronto = Promise.resolve();
    if (f.url) { var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = f.url; pronto = new Promise(function (r) { lk.onload = lk.onerror = r; setTimeout(r, 8000); }); document.head.appendChild(lk); }
    var faces = (f.arquivos || []).map(function (a) { return '@font-face { font-family: "' + a.familia + '"; src: url("' + a.src + '"); font-weight: ' + (a.peso || 400) + '; font-style: ' + (a.estilo || 'normal') + '; }'; }).join('\n');
    var st = document.createElement('style');
    st.textContent = faces + '\n' + cssMotor(marca) + '\n' + (base || '') + '\n' + modelos.map(function (m) { return m.css || ''; }).join('\n');
    document.head.appendChild(st);
    return pronto;
  }
  /* espera até nenhuma fonte estar a caminho (no máximo 10 s) */
  function fontesProntas() {
    return new Promise(function (ok) {
      var t0 = Date.now(), calmo = 0;
      (function olha() {
        var indo = false; try { document.fonts.forEach(function (x) { if (x.status === 'loading') indo = true; }); } catch (e) {}
        calmo = indo ? 0 : calmo + 1;
        if ((calmo >= 3 && Date.now() - t0 > 350) || Date.now() - t0 > 10000) return ok();
        setTimeout(olha, 120);
      })();
    });
  }

  /* ---------- medida ---------- */
  function corDe(txt) { var m = String(txt).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null; }
  function hexDe(c) { return '#' + [c.r, c.g, c.b].map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('').toUpperCase(); }
  function rgbDeHex(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) }; }

  function medir(art, s, marca, mod, escala) {
    var E = escala || 1, R = art.getBoundingClientRect(), H = ALTURAS[s.formato], safe = s.formato === '9:16' ? Math.round(H * 0.14) : 0;
    var pk = art.querySelector('.pk');
    var caixa = function (r) { return { l: (r.left - R.left) / E, t: (r.top - R.top) / E, r: (r.right - R.left) / E, b: (r.bottom - R.top) / E, w: r.width / E, h: r.height / E }; };
    var a = { formato: s.formato, variacao: s.variacao || '', rotulo: s.rotulo || '', estouros: [], letras: [], fora: [], seguranca: [], sobrepostos: [], vazios: [], fotosFalhas: 0, esticadas: [], textos: [], grade: [], semConteudo: !pk.children.length };

    /* para o contraste: a cor com a transparência de quem está em volta, se está girado e onde cai na folha */
    var acima = function (el, fn) { for (var e = el; e && e !== art; e = e.parentElement) fn(getComputedStyle(e)); };
    var corTodo = function (c, el) { if (!c) return null; var o = 1; acima(el, function (cs) { o *= +cs.opacity; }); return { r: c.r, g: c.g, b: c.b, a: c.a * o }; };
    var visivelTodo = function (el) { var v = getComputedStyle(el).visibility !== 'hidden'; acima(el, function (cs) { if (cs.display === 'none' || +cs.opacity === 0) v = false; }); return v; };
    var girado = function (el) { var g = false; acima(el, function (cs) { if (cs.transform && cs.transform !== 'none' && Math.abs(new DOMMatrix(cs.transform).b) > 0.02) g = true; }); return g; };
    var naFolha = function (r, corte) { var l = Math.max(r.left, R.left), t = Math.max(r.top + r.height * corte, R.top); return { x: l + window.scrollX, y: t + window.scrollY, w: Math.min(r.right, R.right) - l, h: Math.min(r.bottom - r.height * corte, R.bottom) - t }; };

    /* quantas vezes a imagem foi ampliada em relação ao arquivo: acima de 1 ela começa a perder nitidez */
    var ampliou = function (k, w, h, nw, nh, ajuste) { if (!nw || !nh || w < 4 || h < 4) return; var v = ajuste === 'contain' || ajuste === 'scale-down' ? Math.min(w / nw, h / nh) : Math.max(w / nw, h / nh); a.esticadas.push({ k: k, vezes: Math.round(v * 100) / 100, largura: nw, altura: nh }); };

    /* campos: estouro, encolhimento, saída da arte, área segura, sobreposição */
    var cx = [];
    [].forEach.call(art.querySelectorAll('[data-campo]'), function (el) {
      if (getComputedStyle(el).display === 'none' || !el.getClientRects().length) return; /* escondido de propósito neste formato */
      var k = el.dataset.campo, c = caixa(el.getBoundingClientRect());
      if (el.hasAttribute('data-estourou')) a.estouros.push(k);
      if (el.hasAttribute('data-fit')) { var usado = parseFloat(getComputedStyle(el).fontSize), g = el.style.fontSize; el.style.fontSize = ''; var ideal = parseFloat(getComputedStyle(el).fontSize); el.style.fontSize = g; a.letras.push({ k: k, ideal: Math.round(ideal), usado: Math.round(usado), min: +el.dataset.fit || 0 }); }
      if (c.w < 4 || c.h < 4) { if (el.textContent.trim()) a.vazios.push(k); return; }
      var livre = el.hasAttribute('data-livre');
      if (!livre) [['esquerda', -c.l], ['direita', c.r - LARGURA], ['de cima', -c.t], ['de baixo', c.b - H]].forEach(function (x) { if (x[1] > 8) a.fora.push({ k: k, lado: x[0], px: Math.round(x[1]) }); });
      if (safe) { if (c.t < safe - 6) a.seguranca.push({ k: k, lado: 'de cima', px: Math.round(safe - c.t) }); if (c.b > H - safe + 6) a.seguranca.push({ k: k, lado: 'de baixo', px: Math.round(c.b - (H - safe)) }); }
      if (!livre) cx.push({ k: k, c: c });
    });
    [].forEach.call(art.querySelectorAll('.logo'), function (el) {
      var c = caixa(el.getBoundingClientRect());
      if (c.w > 4 && visivelTodo(el) && marca.logo && marca.logo.src) {
        a.textos.push({ k: 'logo', campo: true, trecho: '', px: 999, forte: true, cor: corTodo(corDe(getComputedStyle(el).color), el), girado: girado(el), caixas: [naFolha(el.getBoundingClientRect(), 0)] });
        if (!/\.svg$/i.test(marca.logo.src)) ampliou('logo', el.offsetWidth, el.offsetHeight, marca.logo.largura, marca.logo.altura, 'contain');
      }
      if (c.w > 4) { cx.push({ k: 'logo', c: c }); if (safe && (c.t < safe - 6 || c.b > H - safe + 6)) a.seguranca.push({ k: 'logo', lado: c.t < safe ? 'de cima' : 'de baixo', px: Math.round(c.t < safe ? safe - c.t : c.b - (H - safe)) }); }
    });
    for (var i = 0; i < cx.length; i++) for (var j = i + 1; j < cx.length; j++) {
      var A = cx[i].c, B = cx[j].c, w = Math.min(A.r, B.r) - Math.max(A.l, B.l), h = Math.min(A.b, B.b) - Math.max(A.t, B.t);
      if (w > 0 && h > 0 && w * h > 0.12 * Math.min(A.w * A.h, B.w * B.h) && cx[i].k !== cx[j].k) a.sobrepostos.push([cx[i].k, cx[j].k]);
    }
    var chaveFoto = {}; (mod.fotos || []).forEach(function (f) { var src = fotoDe(marca, mod, s, f.k); chaveFoto[src] = (marca.fotos || []).filter(function (x) { return x.src === src; }).map(function (x) { return x.k; })[0]; });
    [].forEach.call(art.querySelectorAll('img'), function (im) {
      if (!im.complete || !im.naturalWidth) { a.fotosFalhas++; return; }
      var src = im.getAttribute('src') || '', cs = getComputedStyle(im), z = 1;
      if (/^data:|\.svg$/i.test(src) || cs.display === 'none') return;
      for (var e = im; e && e !== pk; e = e.parentElement) { var tf = getComputedStyle(e).transform; if (tf && tf !== 'none') { var m = new DOMMatrix(tf); z *= Math.hypot(m.a, m.b); } }
      ampliou(chaveFoto[src] || 'logo', im.offsetWidth * z, im.offsetHeight * z, im.naturalWidth, im.naturalHeight, cs.objectFit);
    });

    /* régua de desenho: tamanho das letras, cores e fontes usadas. A área vazia é medida depois, nos pixels do print. */
    var areaArte = LARGURA * H, fundoFoto = false, letras = [], cores = {}, fams = {};
    var fundoRaiz = getComputedStyle(pk).backgroundColor;
    var paleta = (marca.cores || []).map(function (c) { return rgbDeHex(c.hex); });
    var naPaleta = function (c) { return paleta.some(function (p) { return Math.abs(p.r - c.r) + Math.abs(p.g - c.g) + Math.abs(p.b - c.b) <= 18; }); };
    var anota = function (txt, onde) { var c = corDe(txt); if (!c || c.a < 0.98) return; if (!naPaleta(c)) { var hx = hexDe(c); if (!cores[hx]) cores[hx] = onde; } };
    var nomeDe = function (el) { return el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : el.tagName.toLowerCase(); };
    var visivel = function (cs) { return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };

    var tw = document.createTreeWalker(pk, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      var pai = n.parentElement, cs = getComputedStyle(pai);
      if (!visivel(cs)) continue;
      var rg = document.createRange(); rg.selectNodeContents(n);
      var c = caixa(rg.getBoundingClientRect());
      if (c.w < 1 || c.h < 1 || c.r < 0 || c.l > LARGURA || c.b < 0 || c.t > H) continue;
      letras.push(parseFloat(cs.fontSize));
      var dono = pai.closest('[data-campo]');
      /* a grade do perfil mostra 3:4: de um 4:5 ela corta 34 px de cada lado */
      if (s.formato === '4:5' && dono && !pai.closest('[data-livre]') && (c.l < 34 || c.r > LARGURA - 34) && a.grade.indexOf(dono.dataset.campo) < 0) a.grade.push(dono.dataset.campo);
      if (!pai.closest('svg') && !pai.closest('[data-apagado]') && visivelTodo(pai)) {
        var tinta = corDe(cs.webkitTextFillColor), contorno = corDe(cs.webkitTextStrokeColor);
        if (tinta && tinta.a < 0.05 && contorno && parseFloat(cs.webkitTextStrokeWidth) > 0) tinta = contorno;
        tinta = corTodo(tinta, pai);
        if (tinta && tinta.a >= 0.05) a.textos.push({ k: dono ? dono.dataset.campo : nomeDe(pai), campo: !!dono, trecho: n.nodeValue.trim().replace(/\s+/g, ' ').slice(0, 40), px: parseFloat(cs.fontSize), forte: (parseInt(cs.fontWeight, 10) || 400) >= 700, cor: tinta, girado: girado(pai), caixas: [].map.call(rg.getClientRects(), function (r) { return naFolha(r, 0.2); }) });
      }
      anota(cs.color, 'letra em ' + nomeDe(pai));
      var fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(); fams[fam] = (fams[fam] || 0) + 1;
    }
    [].forEach.call(pk.querySelectorAll('*'), function (el) {
      var cs = getComputedStyle(el);
      if (!visivel(cs) || el.closest('svg')) return;
      var c = caixa(el.getBoundingClientRect());
      if (c.w < 2 || c.h < 2) return;
      if (el.tagName === 'IMG') { var vis = Math.max(0, Math.min(c.r, LARGURA) - Math.max(c.l, 0)) * Math.max(0, Math.min(c.b, H) - Math.max(c.t, 0)); if (vis >= 0.8 * areaArte) fundoFoto = true; return; }
      var bg = corDe(cs.backgroundColor);
      if (bg && bg.a > 0.05) anota(cs.backgroundColor, 'fundo de ' + nomeDe(el));
    });
    anota(fundoRaiz, 'fundo da arte');

    var dq = (mod.campos || []).filter(function (c) { return c.destaque; })[0], dl = dq ? a.letras.filter(function (l) { return l.k === dq.k; })[0] : null;
    a.desenho = {
      fundoFoto: fundoFoto,
      maiorLetra: letras.length ? Math.round(Math.max.apply(null, letras)) : 0,
      menorLetra: letras.length ? Math.round(Math.min.apply(null, letras)) : 0,
      destaque: dl ? { k: dl.k, px: dl.usado } : null,
      coresFora: Object.keys(cores).slice(0, 8).map(function (h) { return { hex: h, onde: cores[h] }; }),
      /* 'sim' = arquivo da fonte carregado; 'nao' = declarada e não carregou; 'sistema' = não há arquivo: o navegador usou o que a máquina tem */
      fontes: Object.keys(fams).map(function (f) {
        var st = 'sistema';
        try { document.fonts.forEach(function (x) { if (x.family.replace(/["']/g, '') === f) { if (x.status === 'loaded') st = 'sim'; else if (st !== 'sim') st = 'nao'; } }); } catch (e) {}
        return { familia: f, carregou: st, daMarca: !marca.fontes || [marca.fontes.titulo, marca.fontes.texto].concat(marca.fontes.outras || []).indexOf(f) >= 0 };
      })
    };
    /* onde a peça está na folha, para o roteiro medir os pixels dela */
    var Q = art.parentElement.getBoundingClientRect();
    a.quadro = { x: Math.round(Q.left + window.scrollX), y: Math.round(Q.top + window.scrollY), w: Math.round(Q.width), h: Math.round(Q.height) };
    return a;
  }

  /* apaga só as letras e a logo, deixando o resto da arte como está (a cor herdada por blocos e traços não muda) */
  function esconderTexto() {
    var st = document.createElement('style');
    st.textContent = '.art .pk, .art .pk * { -webkit-text-fill-color: transparent !important; -webkit-text-stroke-color: transparent !important; } .art .pk .logo { visibility: hidden !important; }';
    document.head.appendChild(st);
    return new Promise(function (r) { requestAnimationFrame(function () { setTimeout(function () { r(true); }, 60); }); });
  }

  window.Motor = { esconderTexto: esconderTexto, ALTURAS: ALTURAS, html: html, encaixar: encaixar, instalar: instalar, fontesProntas: fontesProntas, medir: medir };
})();
