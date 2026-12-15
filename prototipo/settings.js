/* eazymidia · Configurações
   Segue a grade única de Configurações da família Eazy (alinhada em 01/12/2026 no
   Eazyleads, no Eazy Prospect e no Eazyspace): mesma ordem, mesmos nomes, mesmo desenho.
   Esquerda, a pessoa: Sua conta, Time, IA, Preferências.
   Direita, a empresa: Plano e uso, Sua empresa, as seções do produto (aqui, Criação),
   Canais e Avançado, que começa fechado.
   Cada linha abre a sua tela, com "Configurações" de volta no topo. */
(function () {
  'use strict';
  var A = window.App, esc = A.esc, icon = A.icon, $ = A.$, $$ = A.$$;

  var EMPRESA = 'V12X';
  var PAPEIS = { editor: 'Editor', aprovador: 'Aprovador', admin: 'Administrador' };
  var PAPEL_DICA = { editor: 'Cria e ajusta posts. Não aprova.', aprovador: 'Vê e aprova posts. Não edita.', admin: 'Tudo, inclusive plano, conexões e time.' };
  var LUGARES = 5;
  var TIME = [
    { id: 'eu', nome: 'Turra', iniciais: 'T', papel: 'admin', acesso: 'agora', voce: true, email: 'turra@exemplo.com' },
    { id: 'ar', nome: 'Anna Ribeiro', iniciais: 'AR', papel: 'editor', acesso: 'há 5 min', email: 'anna@exemplo.com' },
    { id: 'bm', nome: 'Bruno Matos', iniciais: 'BM', papel: 'aprovador', acesso: 'ontem', email: 'bruno@exemplo.com', sem2fa: true }
  ];
  var CODIGOS = [{ codigo: 'K7QM-4RTX', papel: 'editor', ate: '18/12/2026' }];
  var CONEXOES = {
    magnific: { estado: 'conectado' },
    meta: { estado: 'desligado' },
    linkedin: { estado: 'desligado' },
    drive: { estado: 'desligado' }
  };
  var PREF = { avisos: false, eazy: true, aprovacaoLink: true, aprovacaoDupla: false, hashFixas: '#meew', formatos: { '4:5': false, '3:4': true, '1:1': false, '9:16': true } };

  function tema() { try { return localStorage.getItem('eazymidia-tema') || 'dark'; } catch (e) { return 'dark'; } }
  function aplicarTema(t) {
    try { localStorage.setItem('eazymidia-tema', t); } catch (e) {}
    document.documentElement.dataset.theme = t === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : t;
  }

  /* ---------- peças (as mesmas do ConfiguracoesHub do Eazy Prospect) ---------- */
  function secao(titulo, corpo) {
    return '<section class="eaz-secao"><h2 class="eaz-secao-titulo">' + esc(titulo) + '</h2>' + corpo + '</section>';
  }
  /* lista agrupada: ícone, rótulo, dica, meta e a seta; cada linha leva a uma tela */
  function linhas(itens) {
    return '<div class="ez-rows">' + itens.map(function (l) {
      return '<button class="ez-row eaz-linha" type="button" data-go="' + l[0] + '" style="width:100%;text-align:left"><span class="ez-row-icon">' + icon(l[1], 'medium') + '</span>' +
        '<span class="ez-row-body"><span class="eaz-linha-titulo">' + esc(l[2]) + '</span><span class="eaz-linha-dica">' + esc(l[3]) + '</span>' + (l[4] ? '<span class="eaz-linha-meta">' + esc(l[4]) + '</span>' : '') + '</span>' +
        '<span class="ez-row-caret">' + icon('caret-right') + '</span></button>';
    }).join('') + '</div>';
  }
  /* bloco de configuração das telas de dentro: título e dica fora do cartão, conteúdo dentro */
  function bloco(titulo, dica, corpo, acao) {
    return '<section class="ez-stack" style="gap:var(--spacing-m)"><div class="section-head"><div><h2>' + esc(titulo) + '</h2>' + (dica ? '<p>' + esc(dica) + '</p>' : '') + '</div>' + (acao || '') + '</div>' + corpo + '</section>';
  }
  /* cabeça das telas de dentro: volta para Configurações, título e uma linha de apoio */
  function cabeca(titulo, dica, acoes) {
    return '<header class="eaz-tela-head"><button class="ez-button ez-button--quiet ez-button--compact eaz-voltar" type="button" data-go="#/config">' + icon('caret-left') + 'Configurações</button>' +
      '<div class="eaz-tela-titulo"><div class="eaz-linhas"><h1 class="ez-title">' + esc(titulo) + '</h1>' + (dica ? '<p class="ez-footnote ez-secondary">' + esc(dica) + '</p>' : '') + '</div>' + (acoes || '') + '</div></header>';
  }
  function salvar() { return '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-salvar>Salvar</button>'; }
  function mono(t) { return '<span class="eaz-codigo-mono">' + esc(t) + '</span>'; }
  function medidor(rotulo, a, b, nota, tag) {
    var pc = Math.min(100, Math.round(a / b * 100)), perto = pc >= 90;
    return '<div class="usage"><div class="ez-cluster"><span class="ez-dense"' + (perto ? ' style="font-weight:500"' : '') + '>' + esc(rotulo) + (perto ? ' <span class="ez-tag ez-tag--attention">' + (pc >= 100 ? 'no teto' : 'quase no teto') + '</span>' : (tag ? ' ' + tag : '')) + '</span><span class="ez-mechanical ez-tnum"' + (perto ? ' style="color:var(--text-primary);font-weight:500"' : '') + '>' + A.num(a) + ' de ' + A.num(b) + '</span></div><div class="ez-progress' + (perto ? ' ez-progress--near' : '') + '"><span style="width:' + pc + '%"></span></div>' + (nota ? '<span class="ez-field-hint">' + esc(nota) + '</span>' : '') + '</div>';
  }
  function tela(html) {
    A.main().innerHTML = '<div class="ez-screen">' + html + '</div>' + A.eazyField({ placeholder: 'Pergunte ao Eazy: "como convido o cliente para aprovar?"' });
    A.bindEazy(A.main(), function (q) {
      if (/convid|cliente|aprov/i.test(q)) return { texto: 'Gere um código com o papel Aprovador e mande pelo WhatsApp. A pessoa vê os posts e aprova, sem editar. Quem entra ocupa um lugar do plano.', propostas: [{ nome: 'Convidar um aprovador', icone: 'user-circle-plus', run: function () { convidar('aprovador'); } }] };
      if (/instagram|publica|meta/i.test(q)) return { texto: 'Para publicar direto, conecte o Instagram pela Meta em Canais. Sem isso, você baixa a arte e publica à mão.', propostas: [{ nome: 'Abrir Conexões', icone: 'share-network', run: function () { location.hash = '#/config/conexoes'; } }] };
      return { texto: 'As Configurações seguem a mesma ordem dos outros produtos Eazy: você à esquerda, a empresa à direita. Diga o que quer mudar.', propostas: [] };
    });
    $$('[data-salvar]').forEach(function (b) { b.onclick = function () { A.toast('Configurações salvas.'); }; });
    $$('[data-sw]').forEach(function (b) { if (!b.onclick) b.onclick = function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); }; });
  }

  /* ---------- índice: à esquerda as pessoas, à direita a empresa ---------- */
  function indice() {
    var eu = TIME[0];
    var esquerda =
      secao('Sua conta',
        '<button class="ez-card eaz-cartao-perfil" type="button" data-go="#/config/perfil" style="width:100%;text-align:left"><span class="ez-avatar ez-avatar--hero">' + esc(eu.iniciais) + '</span>' +
          '<span class="eaz-linhas eaz-min0 ez-grow"><span class="ez-title eaz-truncar">' + esc(eu.nome) + '</span><span class="ez-callout ez-secondary eaz-truncar">' + esc(eu.email) + ' · ' + esc(PAPEIS[eu.papel]) + '</span></span>' +
          '<span class="ez-row-caret">' + icon('caret-right') + '</span></button>' +
        linhas([
          ['#/config/perfil', 'user-circle', 'Perfil', 'Sua foto, nome, telefone e fuso horário.'],
          ['#/config/seguranca', 'shield-check', 'Segurança', 'Senha, verificação em duas etapas e os aparelhos conectados.'],
          ['#/config/alertas', 'bell', 'Alertas', 'Como os avisos chegam: neste aparelho, no celular e no WhatsApp da equipe.']
        ]) +
        '<form class="ez-card eaz-convite-linha" novalidate data-entrar><div class="eaz-convite-texto"><span class="eaz-linha-titulo">Entrar com um convite</span><span class="eaz-linha-dica">O código que você recebeu. Você continua nesta empresa.</span></div>' +
          '<div class="eaz-convite-acao"><input class="ez-input eaz-codigo-input" placeholder="XXXX-XXXX" aria-label="Código do convite" maxlength="9" autocomplete="off">' +
          '<button type="submit" class="ez-icon-button eaz-botao-redondo" aria-label="Entrar" title="Entrar" disabled>' + icon('arrow-right', 'medium') + '</button></div></form>') +
      secao('Time', timeBloco()) +
      secao('IA', linhas([
        ['#/config/eazy', 'robot', 'Eazy, o assistente', 'Pede posts, ajusta artes e confere a marca. A cota de pedidos do mês.', PREF.eazy ? 'Ligado' : 'Desligado'],
        ['#/config/imagem', 'sparkle', 'Geração de imagem', 'O modelo, a qualidade e o custo de cada foto.'],
        ['#/config/escrita', 'magic-wand', 'Escrita', 'Como o Eazy escreve títulos, apoio e legendas.']
      ])) +
      secao('Preferências', '<div class="ez-card ez-card--grouped">' +
        '<div class="ez-setting eaz-pref"><div class="ez-setting-text"><span class="ez-setting-label">Avisos neste navegador</span><span class="ez-field-hint" data-avisos-dica>' + (PREF.avisos ? 'Ligados neste navegador.' : 'Desligados neste navegador.') + '</span></div>' +
          '<div class="ez-cluster eaz-gap-xs">' + (PREF.avisos ? '' : '<button class="ez-button ez-button--outline ez-button--small" type="button" data-act-cfg="avisos">Ligar</button>') + '<button class="ez-button ez-button--quiet ez-button--small" type="button" data-go="#/config/alertas">Alertas</button></div></div>' +
        '<div class="ez-setting eaz-pref"><div class="ez-setting-text"><span class="ez-setting-label">Tema</span><span class="ez-field-hint">Vale só para este aparelho. Auto segue o tema do computador.</span></div>' + A.segmented('tema', [['auto', 'Auto'], ['light', 'Claro'], ['dark', 'Escuro']], tema()) + '</div></div>');

    var artes = A.USO.artes, pc = Math.round(artes.usados / artes.teto * 100);
    var direita =
      secao('Plano e uso', '<div class="ez-card ez-card--grouped">' +
        '<div class="eaz-plano-topo"><span class="eaz-linha-titulo">Agência</span><span class="eaz-linha-dica">Os limites valem para a empresa inteira e zeram no dia 1º.</span></div>' +
        '<div class="eaz-plano-metricas">' +
          '<div class="eaz-metrica"><span class="eaz-metrica-rotulo">Usuários</span><span class="eaz-metrica-valor ez-tnum">' + TIME.length + ' de ' + LUGARES + '</span><span class="eaz-metrica-dica">Quem entra com convite ocupa um lugar do plano.</span></div>' +
          '<div class="eaz-metrica"><span class="eaz-metrica-rotulo">Artes no mês</span><span class="eaz-metrica-valor ez-tnum">' + artes.usados + ' de ' + artes.teto + '</span>' +
            '<div class="ez-progress' + (pc >= 90 ? ' ez-progress--near' : '') + '" role="progressbar" aria-label="Uso do plano" aria-valuenow="' + pc + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pc + '%"></span></div>' +
            '<span class="eaz-metrica-dica">' + (artes.teto - artes.usados) + ' disponíveis.</span></div></div>' +
        '<button class="ez-row eaz-linha eaz-plano-rodape" type="button" data-go="#/config/plano" style="width:100%;text-align:left"><span class="ez-row-body"><span class="eaz-linha-titulo">Detalhes do plano</span><span class="eaz-linha-dica">Os planos, o uso do mês e como mudar de plano.</span></span><span class="ez-row-caret">' + icon('arrow-right') + '</span></button></div>') +
      secao('Sua empresa', linhas([
        ['#/config/empresa', 'buildings', 'Empresa', 'O nome com que a empresa aparece para o time.'],
        ['#/config/historico', 'clock', 'Histórico de ações', 'Quem fez o quê, quando: o histórico que não se apaga.']
      ])) +
      secao('Criação', linhas([
        ['#/marcas', 'palette', 'Marcas', 'O design system de cada cliente: cores, fontes, layouts e regras.'],
        ['#/config/formatos', 'squares-four', 'Formatos', 'Os formatos que nascem junto em cada post novo.'],
        ['#/config/aprovacao', 'check-circle', 'Aprovação', 'Quem aprova e se o cliente aprova por um link.'],
        ['#/config/legendas', 'tag', 'Legendas', 'Hashtags fixas, assinatura e limite de caracteres.']
      ])) +
      secao('Canais', linhas([['#/config/conexoes', 'share-network', 'Conexões', 'O gerador de imagens, as redes onde os posts saem e a pasta dos arquivos.', conectadas() + ' de 4 ligadas']])) +
      '<details class="eaz-avancado"><summary class="eaz-avancado-resumo"><span class="eaz-avancado-titulo">Avançado ' + icon('caret-right').replace('"ez-icon ', '"ez-icon eaz-avancado-seta ') + '</span>' +
        '<span class="eaz-linha-dica eaz-avancado-aviso">' + icon('warning') + 'Integrações e ajustes técnicos. Abra só se você sabe o que cada um faz.</span></summary>' +
        linhas([
          ['#/config/api', 'key', 'Acesso por API', 'Chaves para integrações e para usar o eazymidia pelo Claude (MCP).'],
          ['#/config/webhooks', 'link-simple', 'Webhooks', 'Avisar outro sistema quando um post é aprovado ou publicado.']
        ]) + '</details>';

    tela('<div class="eaz-cfg"><header class="eaz-linhas"><h1 class="ez-title">Configurações</h1><p class="ez-footnote ez-secondary">' + EMPRESA + '</p></header>' +
      '<div class="eaz-conta-grid"><div class="eaz-conta-col">' + esquerda + '</div><div class="eaz-conta-col">' + direita + '</div></div></div>');

    A.bindSegmented(A.main(), function (k, v) { if (k === 'tema') { aplicarTema(v); A.toast(v === 'auto' ? 'Tema automático.' : v === 'light' ? 'Tema claro.' : 'Tema escuro.', v === 'light' ? 'sun' : v === 'dark' ? 'moon' : 'monitor'); } });
    bindTime(); bindEntrar();
    $$('[data-act-cfg="avisos"]').forEach(function (b) { b.onclick = function () { PREF.avisos = true; indice(); A.toast('Avisos ligados neste navegador.', 'bell'); }; });
  }
  function conectadas() { return Object.keys(CONEXOES).filter(function (k) { return CONEXOES[k].estado === 'conectado'; }).length; }

  /* "Entrar com um convite": o código digitado no próprio cartão */
  function bindEntrar() {
    var f = $('[data-entrar]'); if (!f) return;
    var inp = $('input', f), btn = $('button[type=submit]', f), texto = $('.eaz-convite-texto', f);
    inp.addEventListener('input', function () {
      var v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      inp.value = v.length > 4 ? v.slice(0, 4) + '-' + v.slice(4) : v;
      btn.disabled = !v; var er = $('.ez-field-error', texto); if (er) er.remove();
    });
    f.onsubmit = function (e) {
      e.preventDefault();
      var er = $('.ez-field-error', texto); if (er) er.remove();
      if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(inp.value)) { texto.insertAdjacentHTML('beforeend', '<span class="ez-field-error" role="alert">O código tem oito letras e números, como K7QM-4RTX.</span>'); inp.focus(); return; }
      inp.value = ''; btn.disabled = true;
      A.toast('Código aceito. A empresa nova aparece na troca de empresa.', 'buildings');
    };
  }

  /* ---------- time e convites ---------- */
  function timeBloco() {
    var cheio = TIME.length >= LUGARES;
    return '<div class="ez-card eaz-convite-linha"><div class="eaz-convite-texto"><span class="eaz-linha-titulo">Convidar alguém</span><span class="eaz-linha-dica">' +
        (cheio ? 'Todos os lugares estão ocupados. Aumente os lugares do plano ou tire alguém do time.' : 'Um código que vale por sete dias, para uma pessoa.') + '</span></div>' +
        '<button type="button" class="ez-icon-button eaz-botao-criar" data-time="convidar" aria-label="Convidar alguém" title="Convidar alguém"' + (cheio ? ' disabled' : '') + '>' + icon('plus', 'medium') + '</button></div>' +
      '<div class="eaz-time"><div class="eaz-time-head" aria-hidden="true"><span>Nome</span><span class="eaz-time-col-papel">Papel</span><span class="eaz-time-col-acesso">Último acesso</span><span></span></div>' +
      '<ul class="eaz-time-lista" aria-label="Pessoas da empresa">' + TIME.map(function (p) {
        return '<li class="eaz-time-linha"><div class="eaz-time-pessoa"><span class="ez-avatar ez-avatar--large eaz-time-avatar' + (p.voce ? '' : ' ez-avatar--ink') + '">' + esc(p.iniciais) + '</span>' +
          '<div class="eaz-linhas eaz-min0"><span class="eaz-time-nome">' + esc(p.nome) + (p.voce ? '<span class="ez-secondary"> · você</span>' : '') + '</span>' +
          (p.sem2fa ? '<span class="ez-tag ez-tag--attention eaz-tag-mini">Sem verificação em duas etapas</span>' : '') +
          '<span class="eaz-linha-dica eaz-truncar"><span class="eaz-so-estreito">' + esc(PAPEIS[p.papel]) + ' · </span>' + esc(p.email) + '</span></div></div>' +
          '<div class="eaz-time-col-papel">' + (p.voce ? '<span class="ez-footnote ez-secondary eaz-papel-fixo">' + esc(PAPEIS[p.papel]) + '</span>' :
            '<button type="button" class="ez-select ez-input--compact eaz-papel-select" data-papel="' + p.id + '" aria-haspopup="listbox" aria-label="Papel de ' + esc(p.nome) + '"><span class="ez-grow">' + esc(PAPEIS[p.papel]) + '</span>' + icon('caret-down') + '</button>') + '</div>' +
          '<div class="eaz-time-col-acesso"><span class="ez-footnote">' + esc(p.acesso) + '</span></div>' +
          '<div>' + (p.voce ? '' : '<button type="button" class="ez-icon-button ez-icon-button--compact" data-tirar="' + p.id + '" aria-label="Tirar ' + esc(p.nome) + ' da empresa" title="Tirar da empresa">' + icon('x', 'medium') + '</button>') + '</div></li>';
      }).join('') + '</ul></div>';
  }
  function bindTime() {
    $$('[data-time="convidar"]').forEach(function (b) { b.onclick = function () { convidar('editor'); }; });
    $$('[data-papel]').forEach(function (b) {
      b.onclick = function () {
        var p = TIME.filter(function (x) { return x.id === b.dataset.papel; })[0];
        A.openMenu(b, Object.keys(PAPEIS).map(function (k) { return { nome: PAPEIS[k], v: k, checked: p.papel === k }; }), function (it) { if (it.v === p.papel) return; p.papel = it.v; indice(); A.toast(p.nome + ' agora é ' + PAPEIS[it.v].toLowerCase() + '.'); });
      };
    });
    $$('[data-tirar]').forEach(function (b) {
      b.onclick = function () {
        var i = -1; TIME.forEach(function (x, j) { if (x.id === b.dataset.tirar) i = j; });
        var p = TIME[i];
        A.openSheet({ title: 'Tirar ' + p.nome + ' da empresa?', size: 'narrow', body: '<p class="ez-callout">A pessoa perde o acesso na hora. Os posts e as marcas continuam na empresa, e dá para trazê-la de volta com um convite.</p>',
          foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--danger" type="button" id="tr-ok">Tirar da empresa</button></div>',
          onOpen: function (ov) { $('#tr-ok', ov).onclick = function () { TIME.splice(i, 1); A.closeOverlay(); indice(); A.toast('Você tirou ' + p.nome + ' da empresa.', 'x-circle', { label: 'Desfazer', run: function () { TIME.splice(i, 0, p); indice(); } }); }; } });
      };
    });
  }
  function codigoNovo() { var c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 8; i++) { s += c[Math.floor(Math.random() * c.length)]; if (i === 3) s += '-'; } return s; }
  function mensagem(c) { return 'Entre na equipe da ' + EMPRESA + ' no eazymidia: abra o endereço do convite e digite o código ' + c.codigo + '. Vale por sete dias.'; }
  /* "Convidar alguém": papel, código de oito caracteres, Copiar e Mandar no WhatsApp, códigos em aberto */
  function convidar(papelInicial) {
    var papel = papelInicial || 'editor', gerado = null;
    function corpo() {
      var outros = CODIGOS.filter(function (c) { return c !== gerado; });
      return '<div class="ez-stack"><div class="ez-field"><span class="ez-field-label">Entra como</span>' + A.segmented('papel', [['editor', 'Editor'], ['aprovador', 'Aprovador'], ['admin', 'Administrador']], papel) + '<span class="ez-field-hint" data-papel-dica>' + esc(PAPEL_DICA[papel]) + '</span></div>' +
        (gerado ? '<div class="eaz-codigo-gerado"><span class="eaz-codigo-grande">' + esc(gerado.codigo) + '</span><span class="ez-footnote ez-secondary">Entra como ' + esc(PAPEIS[gerado.papel].toLowerCase()) + '. Vale até ' + gerado.ate + ', para uma pessoa.</span>' +
          '<div class="ez-cluster eaz-centro"><button class="ez-button ez-button--outline ez-button--compact" type="button" data-cv="copiar">' + icon('copy') + 'Copiar</button><a class="ez-button ez-button--outline ez-button--compact" target="_blank" rel="noreferrer" href="https://wa.me/?text=' + encodeURIComponent(mensagem(gerado)) + '">' + icon('whatsapp-logo') + 'Mandar no WhatsApp</a></div></div>' : '') +
        (outros.length ? '<div class="ez-field"><span class="ez-field-label">Códigos em aberto</span><div class="ez-rows">' + outros.map(function (c) { return '<div class="ez-row eaz-codigo-aberto"><span class="eaz-codigo-mono">' + esc(c.codigo) + '</span><span class="ez-row-context ez-grow">' + esc(PAPEIS[c.papel]) + ' · até ' + c.ate + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-cancelar="' + CODIGOS.indexOf(c) + '" aria-label="Cancelar código" title="Cancelar código">' + icon('x', 'medium') + '</button></div>'; }).join('') + '</div></div>' : '') + '</div>';
    }
    var ov = A.openSheet({
      title: 'Convidar alguém', mech: 'A pessoa abre o endereço, digita o código e entra na empresa.', size: 'narrow',
      body: corpo(),
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" id="cv-email">Convidar por e-mail</button><button class="ez-button ez-button--primary" type="button" id="cv-gerar">Gerar código</button></div>',
      onOpen: bind
    });
    function redesenhar(o) { $('.ez-sheet-body', o).innerHTML = corpo(); bindBody(o); $('#cv-gerar', o).textContent = gerado ? 'Gerar outro código' : 'Gerar código'; }
    function bind(o) {
      $('#cv-gerar', o).onclick = function () { gerado = { codigo: codigoNovo(), papel: papel, ate: '19/12/2026' }; CODIGOS.unshift(gerado); redesenhar(o); };
      $('#cv-email', o).onclick = function () { convidarEmail(papel); };
      bindBody(o);
    }
    function bindBody(o) {
      A.bindSegmented($('.ez-sheet-body', o), function (k, v) { papel = v; gerado = null; redesenhar(o); });
      $$('[data-cv="copiar"]', o).forEach(function (b) {
        b.onclick = function () {
          (navigator.clipboard ? navigator.clipboard.writeText(mensagem(gerado)) : Promise.reject()).then(function () {
            b.innerHTML = icon('check') + 'Copiado'; setTimeout(function () { b.innerHTML = icon('copy') + 'Copiar'; }, 1800);
          }, function () { A.toast('Não deu para copiar. Selecione o código e copie à mão.', 'warning'); });
        };
      });
      $$('[data-cancelar]', o).forEach(function (b) { b.onclick = function () { var c = CODIGOS.splice(+b.dataset.cancelar, 1)[0]; if (gerado === c) gerado = null; redesenhar(o); A.toast('Código cancelado.', 'x-circle'); }; });
    }
    return ov;
  }
  function convidarEmail(papelInicial) {
    var papel = papelInicial || 'editor';
    A.openSheet({
      title: 'Convidar por e-mail', mech: 'Se o e-mail não chegar, use o código: ele não depende do e-mail.', size: 'narrow',
      body: '<div class="ez-stack">' + A.field('E-mail', '<input class="ez-input" id="ce-mail" type="email" placeholder="pessoa@empresa.com">') +
        '<div class="ez-field"><span class="ez-field-label">Entra como</span>' + A.segmented('papel', [['editor', 'Editor'], ['aprovador', 'Aprovador'], ['admin', 'Administrador']], papel) + '</div></div>',
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Fechar</button><button class="ez-button ez-button--primary" type="button" id="ce-ok">Mandar convite</button></div>',
      onOpen: function (o) {
        A.bindSegmented(o, function (k, v) { papel = v; });
        $('#ce-ok', o).onclick = function () {
          var f = $('#ce-mail', o), v = f.value.trim();
          var old = o.querySelector('.ez-field-error'); if (old) old.remove();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { f.setAttribute('aria-invalid', 'true'); f.insertAdjacentHTML('afterend', '<span class="ez-field-error">' + (v.indexOf('@') < 0 ? 'Falta o @ no endereço.' : 'Falta o endereço depois do @.') + '</span>'); f.focus(); return; }
          A.closeOverlay(); A.toast('Convite mandado para ' + v + '.', 'envelope-simple');
        };
      }
    });
  }

  /* ---------- telas internas ---------- */
  var TELAS = {
    perfil: function () {
      var eu = TIME[0];
      tela(cabeca('Perfil', 'Sua foto, nome, telefone e fuso horário.', salvar()) +
        '<div class="settings-body" style="padding:0">' +
        bloco('Foto', 'Toque na foto para trocar. JPG, PNG ou WEBP, até 2 MB.', '<div class="ez-card ez-cluster" style="gap:var(--spacing)"><button type="button" class="ez-avatar ez-avatar--hero" data-foto-perfil aria-label="Trocar a foto">' + esc(eu.iniciais) + '</button><span class="ez-footnote ez-secondary">A foto aparece no time, no histórico e nos comentários dos posts.</span></div>') +
        bloco('Dados', null, '<div class="ez-card ez-stack" style="gap:var(--spacing-l)">' + A.field('Nome completo', '<input class="ez-input ez-input--compact" value="' + esc(eu.nome) + '">') + A.field('E-mail', '<input class="ez-input ez-input--compact" value="o seu e-mail de acesso" disabled>', 'Trocar o e-mail chega em breve.') + A.field('Telefone', '<input class="ez-input ez-input--compact" placeholder="(11) 90000-0000">', 'Usamos este número só para avisos.') + A.field('Fuso horário', '<button type="button" class="ez-select ez-input--compact"><span class="ez-grow">São Paulo · GMT-3</span>' + icon('caret-down') + '</button>') + '</div>') + '</div>');
      var b = $('[data-foto-perfil]'); if (b) b.onclick = function () { A.toast('A troca de foto funciona na versão real.', 'camera'); };
    },
    seguranca: function () {
      tela(cabeca('Segurança', 'Senha, verificação em duas etapas e os aparelhos conectados.') + '<div class="settings-body" style="padding:0">' +
        bloco('Verificação em duas etapas', 'Um código do celular, além da senha, na hora de entrar.', '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Pedir código ao entrar', 'Desligada nesta conta.', A.sw('2fa', false)) + A.setting('Exigir da equipe', 'Quem não ligar tem um prazo para ligar.', A.sw('exigir', false)) + '</div>') +
        bloco('Senha', null, '<div class="ez-card ez-stack" style="gap:var(--spacing-l)">' + A.field('Senha atual', '<input class="ez-input ez-input--compact" type="password">') + A.field('Senha nova', '<input class="ez-input ez-input--compact" type="password">', 'Pelo menos 10 letras e números.') + '<div><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-salvar>Salvar senha</button></div></div>') +
        bloco('Aparelhos conectados', '2 aparelhos', '<div class="ez-rows"><div class="ez-row"><span class="ez-row-icon">' + icon('monitor', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title">Chrome no Mac</span><span class="ez-row-context">Este aparelho · agora</span></span></div><div class="ez-row"><span class="ez-row-icon">' + icon('phone', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title">Safari no iPhone</span><span class="ez-row-context">ontem, 21h</span></span><button class="ez-button ez-button--quiet ez-button--small" type="button" data-salvar>Desconectar</button></div></div>') +
        '<div><button class="ez-button ez-button--danger ez-button--compact" type="button" data-act-sair>' + icon('sign-out') + 'Sair da conta</button></div></div>');
      $$('[data-act-sair]').forEach(function (b) { b.onclick = function () { A.toast('No protótipo você continua dentro.', 'sign-out'); }; });
    },
    alertas: function () {
      tela(cabeca('Alertas', 'Como os avisos chegam: neste aparelho, no celular e no WhatsApp da equipe.') + '<div class="settings-body" style="padding:0">' +
        bloco('O que avisa', null, '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Post aprovado', 'Quando o aprovador libera um post seu.', A.sw('a1', true)) + A.setting('Post voltou com ajuste', 'Com o comentário de quem pediu.', A.sw('a2', true)) + A.setting('Créditos de imagem acabando', 'Quando sobrar menos de 10% do mês.', A.sw('a3', true)) + A.setting('Relatório da semana', 'Toda segunda, o que saiu e o que espera.', A.sw('a4', false)) + '</div>') +
        bloco('Onde chega', null, '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Neste navegador', PREF.avisos ? 'Ligado.' : 'Desligado.', A.sw('n1', PREF.avisos)) + A.setting('Aviso no WhatsApp', 'Ainda não configurado.', '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-salvar>Configurar</button>') + '</div>') + '</div>');
    },
    eazy: function () {
      tela(cabeca('Eazy, o assistente', 'Pede posts, ajusta artes e confere a marca.') + '<div class="settings-body" style="padding:0">' +
        bloco('O Eazy nesta empresa', null, '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Ligar o Eazy', 'O campo verde no pé de cada tela. Ele propõe; você decide.', '<button class="ez-switch" type="button" role="switch" data-eazy-sw aria-checked="' + PREF.eazy + '"></button>') + A.setting('Conferir a marca antes de aprovar', 'O Eazy roda a conferência e avisa o que pede atenção.', A.sw('c1', true)) + '</div>') +
        bloco('Cota do mês', null, '<div class="ez-card">' + medidor('Pedidos ao Eazy', A.USO.eazy.usados, A.USO.eazy.teto, 'A cota volta a zero no dia 5.') + '</div>') +
        bloco('O que ele sabe fazer aqui', 'O Eazy só propõe o que o eazymidia sabe executar.', '<div class="ez-rows">' + ['Criar um post a partir de um assunto', 'Encurtar o título e trocar o destaque', 'Trocar ou gerar a foto', 'Criar a versão em story e nos outros formatos', 'Reescrever a legenda na voz da marca', 'Montar a pauta do mês'].map(function (t) { return '<div class="ez-row"><span class="ez-row-icon ez-row-icon--brand">' + icon('check-circle', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title">' + esc(t) + '</span></span></div>'; }).join('') + '</div>') + '</div>');
      var s = $('[data-eazy-sw]'); if (s) s.onclick = function () { PREF.eazy = !PREF.eazy; s.setAttribute('aria-checked', PREF.eazy); A.toast(PREF.eazy ? 'Eazy ligado.' : 'Eazy desligado.', 'robot'); };
    },
    imagem: function () {
      tela(cabeca('Geração de imagem', 'O modelo, a qualidade e o custo de cada foto.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Modelo', 'O kit de cada marca só funciona com o Magnific One.', '<div class="ez-card ez-stack" style="gap:var(--spacing-l)">' + A.field('Modelo padrão', '<button type="button" class="ez-select ez-input--compact"><span class="ez-grow">Magnific One · usa o kit da marca</span>' + icon('caret-down') + '</button>') +
          '<div class="ez-field"><span class="ez-field-label">Variações por pedido</span>' + A.segmented('var', [['1', '1'], ['2', '2'], ['4', '4']], '2') + '<span class="ez-field-hint">Duas variações custam menos do que gerar, reprovar e gerar de novo.</span></div></div>') +
        bloco('Regras de toda foto', 'Valem para todas as marcas. As regras de cada marca somam a estas.', '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Sem texto, letras ou logo na imagem', 'O texto da arte é sempre bloco editável.', A.sw('r1', true)) + A.setting('Recortar a pessoa automaticamente', 'Para o laço passar por trás. Custa 3 créditos.', A.sw('r2', true)) + A.setting('Pedir aprovação acima de 1.000 créditos', 'Para lotes grandes, o administrador confirma o gasto.', A.sw('r3', true)) + '</div>') +
        bloco('Custo', null, '<div class="ez-card ez-stack"><div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense">Foto</span><span class="ez-mechanical ez-tnum">180 créditos</span></div><div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense">Recorte de fundo</span><span class="ez-mechanical ez-tnum">3 créditos</span></div><div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense">Arte só de texto</span><span class="ez-mechanical ez-tnum">0</span></div></div>') + '</div>');
      A.bindSegmented(A.main(), function () {});
    },
    escrita: function () {
      tela(cabeca('Escrita', 'Como o Eazy escreve títulos, apoio e legendas.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Limites', 'A voz vem de cada marca. Estes limites valem para todas.', '<div class="ez-card ez-stack" style="gap:var(--spacing-l)">' + A.field('Título', '<input class="ez-input ez-input--compact" value="Até 6 palavras">') + A.field('Apoio', '<input class="ez-input ez-input--compact" value="Até 90 caracteres">') + A.field('Primeira linha da legenda', '<input class="ez-input ez-input--compact" value="Até 125 caracteres">') + '</div>') +
        bloco('Fatos', null, '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Nunca inventar preço, data ou número', 'O que falta vira pergunta ou fica marcado para confirmar.', A.sw('f1', true)) + A.setting('Avisar em segmento regulado', 'Saúde, estética, advocacia e finanças têm regras de publicidade.', A.sw('f2', true)) + '</div>') + '</div>');
    },
    plano: function () {
      tela(cabeca('Plano e uso', 'Os planos, o uso do mês e como mudar de plano.') + '<div class="settings-body" style="padding:0">' +
        bloco('Seu plano', null, '<div class="ez-card ez-stack"><div class="ez-cluster" style="justify-content:space-between"><span class="ez-headline">Agência</span><span class="ez-tag ez-tag--strong">Assinatura ativa</span></div><span class="ez-footnote ez-secondary">Renova em 5 de jan. · cobrança mensal</span>' +
          medidor('Usuários', TIME.length, LUGARES, 'Quem entra com convite ocupa um lugar do plano.') + medidor('Artes no mês', A.USO.artes.usados, A.USO.artes.teto) + medidor('Pedidos ao Eazy', A.USO.eazy.usados, A.USO.eazy.teto) + medidor('Marcas', 1, 10) + '</div>') +
        bloco('Créditos de imagem', 'Vêm da sua conta no Magnific, conectada em Canais.', '<div class="ez-card ez-cluster" style="justify-content:space-between"><span class="ez-stack" style="gap:2px"><span class="ez-stat-value ez-tnum">' + A.num(A.USO.creditos.saldo) + '</span><span class="ez-mechanical">disponíveis no Magnific</span></span><button class="ez-button ez-button--secondary ez-button--small" type="button" data-go="#/config/conexoes">Ver conexão</button></div>') +
        bloco('Usuários a mais', 'Cada lugar extra entra na próxima fatura.', '<div class="ez-card ez-cluster" style="justify-content:space-between"><span class="ez-dense">' + LUGARES + ' lugares no plano</span><span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-lug="-1" aria-label="Menos um lugar">' + icon('minus') + '</button><span class="stepper-value" data-lug-v>' + LUGARES + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-lug="1" aria-label="Mais um lugar">' + icon('plus') + '</button></span></div>') +
        '<div class="ez-cluster"><button class="ez-button ez-button--brand ez-button--compact" type="button" data-salvar>Trocar de plano</button><button class="ez-button ez-button--quiet ez-button--compact" type="button" data-salvar>Ver faturas</button></div></div>');
      $$('[data-lug]').forEach(function (b) { b.onclick = function () { LUGARES = Math.max(TIME.length, LUGARES + +b.dataset.lug); TELAS.plano(); }; });
    },
    empresa: function () {
      tela(cabeca('Empresa', 'O nome, exportar os dados, sair da empresa e apagá-la.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Nome', 'O nome com que a empresa aparece para o time e na lateral.', '<div class="ez-card">' + A.field('Nome da empresa', '<input class="ez-input ez-input--compact" value="' + EMPRESA + '">') + '</div>') +
        bloco('Exportar os dados', 'Posts, artes, legendas e o design system de cada marca, numa pasta.', '<div class="ez-card ez-cluster" style="justify-content:space-between"><span class="ez-dense ez-secondary">Leva alguns minutos. O link chega por e-mail.</span><button class="ez-button ez-button--secondary ez-button--small" type="button" data-salvar>' + icon('download-simple') + 'Exportar</button></div>') +
        '<div class="ez-rows"><button class="ez-row" type="button" aria-expanded="false" data-perigo><span class="ez-row-icon">' + icon('warning', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title">Sair ou apagar a empresa</span><span class="ez-row-context">Ações que não dá para desfazer.</span></span>' + icon('caret-down').replace('"ez-icon ', '"ez-icon ez-row-caret ') + '</button>' +
        '<div class="ez-row-panel" hidden data-perigo-painel><div class="ez-stack"><div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense">Sair desta empresa. Você perde o acesso; o resto fica.</span><button class="ez-button ez-button--danger ez-button--small" type="button" data-salvar>Sair da empresa</button></div>' +
        '<div class="ez-stack" style="gap:var(--spacing-s)"><span class="ez-dense">Apagar a empresa, com todos os posts e marcas. Digite <strong>' + EMPRESA + '</strong> para confirmar.</span><div class="ez-cluster"><input class="ez-input ez-input--compact" id="ap-nome" style="max-width:220px" placeholder="' + EMPRESA + '"><button class="ez-button ez-button--danger ez-button--small" type="button" id="ap-emp" disabled>Apagar para sempre</button></div></div></div></div></div></div>');
      var b = $('[data-perigo]'), p = $('[data-perigo-painel]');
      b.onclick = function () { var o = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', !o); p.hidden = o; };
      $('#ap-nome').oninput = function () { $('#ap-emp').disabled = this.value.trim() !== EMPRESA; };
      $('#ap-emp').onclick = function () { A.toast('No protótipo nada é apagado.', 'trash'); };
    },
    historico: function () {
      var h = [['T', 'Turra aprovou "Pensou? Fale."', 'ontem, 16h'], ['AR', 'Anna Ribeiro criou 10 posts da prova da meew', 'ontem, 16h'], ['T', 'Turra escolheu a fonte Rubik para a meew', 'ontem, 15h'], ['AR', 'Anna Ribeiro cadastrou a marca meew', 'ontem, 15h'], ['BM', 'Bruno Matos entrou como Aprovador', 'quinta']];
      tela(cabeca('Histórico de ações', 'Quem criou, mudou, aprovou e apagou cada post.') + '<div class="ez-rows">' + h.map(function (x) { return '<div class="ez-row"><span class="ez-avatar ez-avatar--small">' + x[0] + '</span><span class="ez-row-body"><span class="ez-row-title">' + esc(x[1]) + '</span></span><span class="ez-row-meta">' + x[2] + '</span></div>'; }).join('') + '</div>');
    },
    formatos: function () {
      var nomes = { '4:5': 'Feed 4:5', '3:4': 'Feed 3:4', '1:1': 'Quadrado', '9:16': 'Story' };
      tela(cabeca('Formatos', 'Os formatos que nascem junto em cada post novo.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Em cada post novo', 'A arte nasce num formato e as cópias saem prontas para revisar, sem gerar a foto de novo.', '<div class="ez-card ez-card--grouped" style="padding:0">' + Object.keys(nomes).map(function (k) { return A.setting(nomes[k], k === '9:16' ? '14% livres em cima e embaixo.' : '1080 de largura.', A.sw('f' + k, PREF.formatos[k])); }).join('') + '</div>') +
        bloco('Arquivo', null, '<div class="ez-card"><div class="ez-field"><span class="ez-field-label">Ao baixar</span>' + A.segmented('arq', [['png', 'PNG'], ['jpg', 'JPG']], 'png') + '</div></div>') + '</div>');
      A.bindSegmented(A.main(), function () {});
    },
    aprovacao: function () {
      tela(cabeca('Aprovação', 'Quem aprova e se o cliente aprova por um link.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Como um post é aprovado', null, '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Aprovação por link', 'O cliente abre o link, vê a arte e a legenda, aprova ou pede ajuste. Sem conta.', A.sw('ap1', PREF.aprovacaoLink)) + A.setting('Duas aprovações', 'Alguém do time e depois o cliente.', A.sw('ap2', PREF.aprovacaoDupla)) + A.setting('Editar depois de aprovado volta para rascunho', 'Para nada sair diferente do que foi aprovado.', A.sw('ap3', true)) + '</div>' +
          '<div><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-go="#/aprovar/meew">' + icon('eye') + 'Ver a página que o cliente abre</button></div>') +
        bloco('Quem aprova', 'Pessoas com o papel Aprovador ou Administrador.', '<div class="ez-rows">' + TIME.filter(function (p) { return p.papel !== 'editor'; }).map(function (p) { return '<div class="ez-row"><span class="ez-avatar ez-avatar--small' + (p.voce ? '' : ' ez-avatar--ink') + '">' + esc(p.iniciais) + '</span><span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span><span class="ez-row-context">' + esc(PAPEIS[p.papel]) + '</span></span></div>'; }).join('') + '</div><div><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-cfg-conv>' + icon('user-circle-plus') + 'Convidar um aprovador</button></div>') + '</div>');
      var b = $('[data-cfg-conv]'); if (b) b.onclick = function () { convidar('aprovador'); };
    },
    legendas: function () {
      tela(cabeca('Legendas', 'Hashtags fixas, assinatura e limite de caracteres.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Em toda legenda', 'Cada marca pode ter as suas, em Marcas.', '<div class="ez-card ez-stack" style="gap:var(--spacing-l)">' + A.field('Hashtags fixas', '<input class="ez-input ez-input--compact" value="' + esc(PREF.hashFixas) + '">', 'Entram no fim de toda legenda da marca.') + A.field('Assinatura', '<input class="ez-input ez-input--compact" placeholder="Baixe o meew na App Store.">', 'A chamada que fecha a legenda.') + '</div>') +
        bloco('Limites', null, '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Avisar acima de 2.200 caracteres', 'O limite do Instagram.', A.sw('l1', true)) + A.setting('No máximo 8 hashtags', 'Mais do que isso não ajuda.', A.sw('l2', true)) + '</div>') + '</div>');
    },
    conexoes: function () { conexoes(); },
    api: function () {
      tela(cabeca('Acesso por API', 'Chaves para integrações e para usar o eazymidia pelo Claude (MCP).') + '<div class="settings-body" style="padding:0">' +
        bloco('Chaves', null, '<div class="ez-card"><div class="ez-empty">' + icon('key', 'display') + '<p class="ez-empty-title">Nenhuma chave criada</p><p class="ez-empty-text">Uma chave deixa outro sistema criar e ler posts desta empresa.</p><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-nova-chave>Criar chave</button></div></div>') + '</div>');
      var b = $('[data-nova-chave]'); if (b) b.onclick = function () { A.openSheet({ title: 'Chave criada', size: 'narrow', body: '<p class="ez-callout">Copie e guarde agora: não conseguimos mostrar de novo.</p><div class="ez-card ez-card--raised">' + mono('ezm_' + Math.random().toString(36).slice(2, 14) + '_exemplo') + '</div>', foot: '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-close style="flex:1">Guardei a chave</button>' }); };
    },
    webhooks: function () {
      tela(cabeca('Webhooks', 'Avisar outro sistema quando um post é aprovado ou publicado.', salvar()) + '<div class="settings-body" style="padding:0">' +
        bloco('Endereço', null, '<div class="ez-card ez-stack" style="gap:var(--spacing-l)">' + A.field('URL', '<input class="ez-input ez-input--compact" placeholder="https://seusistema.com/eazymidia">') + '<div class="ez-card ez-card--grouped" style="padding:0">' + A.setting('Post aprovado', null, A.sw('w1', true)) + A.setting('Post publicado', null, A.sw('w2', false)) + '</div></div>') + '</div>');
    }
  };

  /* ---------- Conexões (modelo do Eazy Prospect: blocos em linha, conexão no lugar) ---------- */
  var CONN = [
    { id: 'magnific', titulo: 'Magnific', dica: 'Gera e trata as fotos no estilo de cada marca. Os créditos de imagem vêm daqui.', icone: 'sparkle', nome: 'Magnific', ok: 'Plano Premium · ' + '159.009 créditos', efeito: 'As artes novas param de ganhar foto até você conectar de novo. As artes só de texto continuam.' },
    { id: 'meta', titulo: 'Instagram e Facebook', dica: 'Para publicar e agendar direto. Sem conexão, você baixa a arte e publica à mão.', icone: 'share-network', nome: 'Meta', ok: '1 conta do Instagram · 1 página', efeito: 'Os posts agendados param de sair. Eles continuam no calendário.', passos: ['Abra a janela da Meta que vai aparecer.', 'Entre com a conta que administra a página.', 'Escolha o Instagram e a página da marca.'] },
    { id: 'linkedin', titulo: 'LinkedIn', dica: 'Para publicar na página da empresa do cliente.', icone: 'briefcase', nome: 'LinkedIn', ok: '1 página da empresa', efeito: 'Os posts agendados no LinkedIn param de sair.', passos: ['Abra a janela do LinkedIn que vai aparecer.', 'Entre com quem administra a página.', 'Escolha a página da empresa.'] },
    { id: 'drive', titulo: 'Google Drive', dica: 'Para buscar fotos do cliente e entregar as artes aprovadas numa pasta dele.', icone: 'folders', nome: 'Google Drive', ok: 'Pasta "eazymidia" · entrega automática', efeito: 'As artes aprovadas param de ir para a pasta.', passos: ['Abra a janela do Google que vai aparecer.', 'Entre com a conta que guarda os arquivos.', 'Escolha a pasta da entrega.'] }
  ];
  function conexoes() {
    tela(cabeca('Conexões', 'O que o eazymidia conecta para trabalhar: o gerador de imagens, as redes onde os posts saem e a pasta dos arquivos.') +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:var(--page-gap);align-items:start">' + CONN.map(blocoConexao).join('') + '</div>');
    bindConexoes();
  }
  function blocoConexao(c) {
    var st = CONEXOES[c.id].estado, corpo;
    if (st === 'conectado') {
      corpo = '<div class="ez-card ez-stack"><div class="ez-cluster" style="flex-wrap:nowrap;gap:var(--spacing-m)"><span class="ez-row-icon ez-row-icon--brand">' + icon(c.icone, 'large') + '</span><span class="ez-stack ez-grow" style="gap:2px;white-space:normal"><span class="ez-dense" style="font-weight:500">' + esc(c.nome) + ' conectado</span><span class="ez-footnote ez-secondary">' + esc(c.ok) + '</span></span>' +
        '<span data-cx-acoes="' + c.id + '"><button class="ez-button ez-button--quiet ez-button--small" type="button" data-cx-desc="' + c.id + '">Desconectar</button></span></div>' +
        (c.id === 'magnific' ? '<div class="ez-rows ez-rows--flush"><div class="ez-row"><span class="ez-row-body"><span class="ez-row-title">Modelo</span><span class="ez-row-context">Magnific One, o único que usa o kit da marca</span></span></div><div class="ez-row"><span class="ez-row-body"><span class="ez-row-title">Kits de marca</span><span class="ez-row-context">meew</span></span><span class="ez-row-meta">1 kit</span></div></div>' : '') + '</div>';
    } else if (st === 'conectando') {
      corpo = '<div class="ez-card ez-card--raised ez-stack"><div class="ez-cluster"><i class="ez-icon ez-icon--circle-notch ez-spin" aria-hidden="true"></i><span class="ez-dense" style="font-weight:500">Aguardando a ' + esc(c.nome) + '</span></div>' +
        '<ol class="ez-dense ez-secondary" style="margin:0;padding-left:var(--spacing-l);display:flex;flex-direction:column;gap:var(--spacing-xs)">' + (c.passos || []).map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' +
        '<div><button class="ez-button ez-button--quiet ez-button--small" type="button" data-cx-cancelar="' + c.id + '">Cancelar</button></div></div>';
    } else {
      corpo = '<div class="ez-card ez-stack"><div class="ez-cluster" style="flex-wrap:nowrap;gap:var(--spacing-m)"><span class="ez-row-icon">' + icon(c.icone, 'large') + '</span><span class="ez-stack ez-grow" style="gap:2px;white-space:normal"><span class="ez-dense" style="font-weight:500">' + esc(c.nome) + ' desconectado</span><span class="ez-footnote ez-secondary">' + (st === 'caiu' ? 'A conexão caiu. ' + esc(c.efeito) : 'Ainda não conectado.') + '</span></span></div>' +
        '<div><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-cx-conectar="' + c.id + '">' + icon(c.icone) + (st === 'caiu' ? 'Reconectar' : 'Conectar ' + esc(c.nome)) + '</button></div></div>';
    }
    return bloco(c.titulo, c.dica, corpo, st === 'conectado' ? '<span class="ez-tag ez-tag--strong">Conectado</span>' : st === 'conectando' ? '<span class="ez-tag">Conectando</span>' : '<span class="ez-tag">Desconectado</span>');
  }
  function bindConexoes() {
    $$('[data-cx-conectar]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.cxConectar; CONEXOES[id].estado = 'conectando'; conexoes();
        CONEXOES[id].t = setTimeout(function () { if (CONEXOES[id].estado !== 'conectando') return; CONEXOES[id].estado = 'conectado'; if (location.hash === '#/config/conexoes') conexoes(); var c = CONN.filter(function (x) { return x.id === id; })[0]; A.toast(c.nome + ' conectado. Simulado no protótipo.', 'check-circle'); }, 2200);
      };
    });
    $$('[data-cx-cancelar]').forEach(function (b) { b.onclick = function () { var id = b.dataset.cxCancelar; clearTimeout(CONEXOES[id].t); CONEXOES[id].estado = 'desligado'; conexoes(); }; });
    $$('[data-cx-desc]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.cxDesc, c = CONN.filter(function (x) { return x.id === id; })[0], box = $('[data-cx-acoes="' + id + '"]');
        box.innerHTML = '<span class="ez-cluster"><button class="ez-button ez-button--quiet ez-button--small" type="button" data-cx-nao>Cancelar</button><button class="ez-button ez-button--danger ez-button--small" type="button" data-cx-sim>Desconectar</button></span>';
        var card = box.closest('.ez-card'); var aviso = document.createElement('p'); aviso.className = 'ez-footnote'; aviso.style.fontWeight = '500'; aviso.textContent = c.efeito; card.appendChild(aviso);
        $('[data-cx-nao]', box).onclick = conexoes;
        $('[data-cx-sim]', box).onclick = function () { CONEXOES[id].estado = 'desligado'; conexoes(); A.toast(c.nome + ' desconectado.', 'x-circle'); };
      };
    });
  }

  A.registerSettings({
    render: function (secao) {
      if (secao && TELAS[secao]) TELAS[secao]();
      else indice();
      A.main().querySelector('.ez-screen').scrollTop = 0;
    }
  });
})();
