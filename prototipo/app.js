/* eazymidia · protótipo navegável
   Interface: Eazy Design System (classes ez- e tokens). Arte do post: design system da marca.
   Tudo roda no navegador, sem servidor. O que no produto chamaria o Magnific ou o Eazy
   aqui é simulado e diz isso. */
(function () {
  'use strict';

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(name, size) { return '<i class="ez-icon ez-icon--' + name + (size ? ' ez-icon--' + size : '') + '" aria-hidden="true"></i>'; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  function lum(hex) {
    var c = hex.replace('#', ''); var v = [0, 2, 4].map(function (i) { var x = parseInt(c.substr(i, 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); if (x < y) { var t = x; x = y; y = t; } return (x + 0.05) / (y + 0.05); }
  function ratio(a, b) { return contrast(a, b).toFixed(1).replace('.', ','); }
  function hexA(hex, a) { var c = hex.replace('#', ''); return 'rgba(' + parseInt(c.substr(0, 2), 16) + ',' + parseInt(c.substr(2, 2), 16) + ',' + parseInt(c.substr(4, 2), 16) + ',' + a + ')'; }

  /* ---------- dados: a marca (espelho de marcas/meew/design-system.md, v1) ---------- */
  var BASE = 'assets/marcas/meew/';
  var MARCAS = {
    meew: {
      id: 'meew', nome: 'meew', segmento: 'App para iPhone de captura de pensamentos por voz',
      versao: 'v1', aprovadoEm: '11 de dez.', site: 'meewapp.com', kit: 'meew',
      icone: BASE + 'logo/ICONE_MEEW.svg',
      logos: { coral: BASE + 'logo/LO_MEEW.svg', branca: BASE + 'logo/LO_MEEW_branca.svg' },
      cores: {
        coral: { hex: '#FF4B45', nome: 'Coral', papel: 'Primária e destaque', origem: 'Medido' },
        caqui: { hex: '#A69363', nome: 'Cáqui', papel: 'Secundária', origem: 'Medido' },
        areia: { hex: '#E7E2D5', nome: 'Areia', papel: 'Fundo claro', origem: 'Medido' },
        preto: { hex: '#151515', nome: 'Preto', papel: 'Fundo escuro e texto', origem: 'Medido' },
        branco: { hex: '#FFFFFF', nome: 'Branco', papel: 'Neutro', origem: 'Informado' }
      },
      fonte: 'Rubik',
      fontesAlternativas: ['Plus Jakarta Sans', 'Inter'],
      layouts: [
        { id: 'L1', nome: 'Foto com laço', uso: 'Recurso, benefício, chamada', thumb: BASE + 'posts/00-pensou-fale.jpg' },
        { id: 'L2', nome: 'Pessoa no laço', uso: 'Benefício, dica, institucional', thumb: BASE + 'posts/04-voce-fala.jpg' },
        { id: 'L3', nome: 'Texto com laço', uso: 'Frase de marca, privacidade', thumb: BASE + 'posts/06-tire-da-cabeca.jpg' },
        { id: 'L4', nome: 'Título e cartões', uso: 'Recurso com tela do app', falta: 'Precisa de capturas reais do app' },
        { id: 'L5', nome: 'Avaliação em cartão', uso: 'Avaliação de usuário', falta: 'Precisa de avaliações reais' }
      ],
      voz: {
        tom: 'Informal e direto. Trata por "você", imperativo curto.',
        frases: ['Uma extensão invisível do seu cérebro.', 'O meew está onde o pensamento nasce.', 'Seus pensamentos nunca saem do seu iPhone.', 'Tire da cabeça. Deixe com o meew.', 'A privacidade não é uma configuração, é a arquitetura.']
      },
      imagem: 'Uma pessoa em situação de rotina falando com o iPhone ou o Apple Watch. Luz suave, fundo neutro desfocado, roupa areia ou preta. Sem texto, letras, logos ou tela visível.',
      /* combinações abaixo de 3:1 que a marca aceita no título grande (design-system.md v1.1) */
      excecoes: [{ texto: 'coral', fundo: 'areia', min: 72, quando: '12 de dez' }, { texto: 'branco', fundo: 'coral', min: 72 }],
      regras: [
        'O nome é "meew", em minúsculas.',
        'Nenhuma cor, logo, texto ou rosto dos modelos de referência.',
        'Cáqui e coral nunca como texto pequeno sobre areia.',
        'Coral sobre areia só no destaque de título grande (72 px ou mais). Abaixo de 3:1 por decisão da marca.',
        'Branco sobre coral só em título grande (72 px ou mais) e na logo.',
        'Tela do app só em captura real. Nunca gerar interface.',
        'Selo da App Store só com a arte oficial da Apple.',
        'Roupa coral apaga o laço coral: prefira areia ou preto.'
      ],
      pendencias: [
        { t: 'Confirmar a logo branca derivada do SVG', feito: false },
        { t: 'Posição e tamanho da logo nas artes', feito: false },
        { t: 'Capturas reais do app para o layout de cartões', feito: false },
        { t: 'Perfis sociais e arroba do rodapé', feito: false },
        { t: 'Fonte da marca', feito: true, nota: 'Rubik, em 11 de dez.' }
      ],
      exemplos: 19
    }
  };

  /* ---------- clientes: cada marca é um cliente, com a sua trilha de cor ----------
     A cor do cliente vem das oito trilhas da Agenda do design system (--agenda-pessoa-1..8):
     "a pessoa como cor" vira "o cliente como cor". A inicial vai junto: cor nunca é a única informação. */
  function wordmark(txt, cor, w) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' 140"><text x="0" y="108" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700" font-size="118" letter-spacing="-4" fill="' + cor + '">' + txt + '</text></svg>');
  }
  function selo(letra, fundo, cor) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="' + fundo + '"/><text x="60" y="84" text-anchor="middle" font-family="Helvetica Neue,Arial,sans-serif" font-weight="700" font-size="72" fill="' + cor + '">' + letra + '</text></svg>');
  }
  MARCAS.meew.trilha = 1; MARCAS.meew.iniciais = 'ME'; MARCAS.meew.metaMes = 12;
  MARCAS.meew.canais = ['instagram', 'facebook']; MARCAS.meew.hashtags = '#meew #iphone #notasdevoz';
  MARCAS.meew.apoioPadrao = 'Toque uma vez, fale e solte. O meew organiza no seu iPhone.'; MARCAS.meew.assinatura = 'Baixe o meew na App Store.';
  MARCAS.meew.chamada = 'Baixar na App Store'; MARCAS.meew.aprovador = 'Bruno Matos';
  var EMPRESA_NOME = 'V12X';
  /* dois clientes de exemplo, para o protótipo mostrar a rotina de quem atende vários */
  MARCAS.padaria = {
    id: 'padaria', nome: 'Padaria Central', exemplo: true, trilha: 2, iniciais: 'PC', metaMes: 8, segmento: 'Padaria e café de bairro',
    versao: 'v1', aprovadoEm: '2 de dez.', site: 'padariacentral.com.br', kit: 'padaria-central',
    icone: selo('c', '#C8501E', '#F3E9D8'), logoW: 238, logos: { coral: wordmark('central', '#C8501E', 440), branca: wordmark('central', '#FFFFFF', 440) },
    cores: {
      coral: { hex: '#C8501E', nome: 'Terracota', papel: 'Primária e destaque', origem: 'Exemplo' },
      caqui: { hex: '#B08A4F', nome: 'Trigo', papel: 'Secundária', origem: 'Exemplo' },
      areia: { hex: '#F3E9D8', nome: 'Creme', papel: 'Fundo claro', origem: 'Exemplo' },
      preto: { hex: '#2A1A12', nome: 'Café', papel: 'Fundo escuro e texto', origem: 'Exemplo' },
      branco: { hex: '#FFFFFF', nome: 'Branco', papel: 'Neutro', origem: 'Exemplo' }
    },
    fonte: 'Plus Jakarta Sans', fontesAlternativas: ['Rubik', 'Inter'], familia: 'bloco', formaNome: 'Bloco', acabamento: { foto: 'natural', textura: 'papel', enfeite: 'rabiscos' },
    layouts: [{ id: 'L2', nome: 'Pessoa no bloco', uso: 'Bastidor, equipe' }, { id: 'L3', nome: 'Texto com bloco', uso: 'Aviso, encomenda, horário' }],
    voz: { tom: 'Caloroso e de bairro. Frase curta, sem gíria.', frases: ['Pão quente, todo dia.', 'Feito aqui, de madrugada.'] },
    imagem: 'Pão e mesa de padaria com luz da manhã. Sem texto na imagem.',
    excecoes: [], regras: ['Nunca prometer horário de fornada sem confirmar com a loja.', 'Preço só com o valor enviado pelo cliente.'],
    pendencias: [{ t: 'Fotos reais da vitrine', feito: false }],
    exemplos: 8, canais: ['instagram', 'facebook'], hashtags: '#padariacentral #paoquente', apoioPadrao: 'Passe na loja ou peça pelo WhatsApp.', assinatura: 'Encomende pelo WhatsApp.', chamada: 'Encomendar', aprovador: 'Helena Prado'
  };
  MARCAS.lume = {
    id: 'lume', nome: 'Studio Lume', exemplo: true, trilha: 7, iniciais: 'SL', metaMes: 8, segmento: 'Estúdio de pilates',
    versao: 'v1', aprovadoEm: '4 de dez.', site: 'studiolume.com.br', kit: 'studio-lume',
    icone: selo('l', '#6B4EE6', '#EFEAF7'), logoW: 140, logos: { coral: wordmark('lume', '#6B4EE6', 258), branca: wordmark('lume', '#FFFFFF', 258) },
    cores: {
      coral: { hex: '#6B4EE6', nome: 'Violeta', papel: 'Primária e destaque', origem: 'Exemplo' },
      caqui: { hex: '#9C8FC4', nome: 'Lavanda', papel: 'Secundária', origem: 'Exemplo' },
      areia: { hex: '#EFEAF7', nome: 'Névoa', papel: 'Fundo claro', origem: 'Exemplo' },
      preto: { hex: '#1B1530', nome: 'Noite', papel: 'Fundo escuro e texto', origem: 'Exemplo' },
      branco: { hex: '#FFFFFF', nome: 'Branco', papel: 'Neutro', origem: 'Exemplo' }
    },
    fonte: 'Inter', fontesAlternativas: ['Rubik', 'Plus Jakarta Sans'], familia: 'arco', formaNome: 'Arco', acabamento: { foto: 'duotom', textura: 'nenhuma', enfeite: 'pontos' },
    layouts: [{ id: 'L2', nome: 'Pessoa no arco', uso: 'Aula, professora' }, { id: 'L3', nome: 'Texto com arco', uso: 'Aviso, turma, horário' }],
    voz: { tom: 'Calmo e direto. Convida, não cobra.', frases: ['Respire antes de começar.', 'Seu corpo, no seu tempo.'] },
    imagem: 'Pessoa em aula de pilates, luz natural, roupa neutra. Sem texto na imagem.',
    excecoes: [], regras: ['Nunca prometer resultado de saúde.', 'Valor de plano só com a tabela enviada pelo estúdio.'],
    pendencias: [{ t: 'Fotos reais das aulas', feito: false }],
    exemplos: 6, canais: ['instagram'], hashtags: '#studiolume #pilates', apoioPadrao: 'Fale com o estúdio e reserve o seu horário.', assinatura: 'Agende pelo WhatsApp.', chamada: 'Agendar aula', aprovador: 'Marina Lopes'
  };
  var CLIENTES = ['meew', 'padaria', 'lume'];
  MARCAS.meew.logoBrancaDerivada = true; MARCAS.meew.modelosOrigem = 'terceiros';
  MARCAS.meew.modelos = [1, 2, 3, 4].map(function (i) { return { nome: 'Modelo ' + i, src: BASE + 'modelos/modelo-' + i + '.jpg' }; });
  var CANAIS = { instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn' };

  var FOTOS = {
    coral: { nome: 'Mulher com suéter coral', foto: BASE + 'fotos/foto-coral.jpg', recorte: BASE + 'fotos/foto-coral-recorte.png' },
    relogio: { nome: 'Homem falando com o relógio', foto: BASE + 'fotos/foto-relogio.jpg', recorte: BASE + 'fotos/foto-relogio-recorte.png' },
    cozinha: { nome: 'Homem na cozinha', foto: BASE + 'fotos/foto-cozinha.jpg', recorte: BASE + 'fotos/foto-cozinha-recorte.png' },
    faceid: { nome: 'Mulher olhando o celular', foto: BASE + 'fotos/foto-faceid.jpg', recorte: BASE + 'fotos/foto-faceid-recorte.png' },
    estudio: { nome: 'Mulher em estúdio', foto: null, recorte: BASE + 'fotos/foto-estudio-recorte.png' },
    cafe: { nome: 'Homem com café', foto: null, recorte: BASE + 'fotos/foto-cafe-recorte.png' }
  };

  var FORMATOS = [
    { id: '4:5', nome: 'Feed 4:5', h: 1350 },
    { id: '3:4', nome: 'Feed 3:4', h: 1440 },
    { id: '1:1', nome: 'Quadrado', h: 1080 },
    { id: '9:16', nome: 'Story', h: 1920 }
  ];
  function formato(id) { return FORMATOS.filter(function (f) { return f.id === id; })[0] || FORMATOS[1]; }

  var ICONES = ['arrow-right', 'microphone', 'waveform', 'lock-simple', 'shield-check', 'sparkle', 'calendar-check', 'list-checks', 'bell', 'magnifying-glass', 'whatsapp-logo', 'check-circle'];
  var FONTES_PESOS = [400, 500, 600, 700];

  var BASE_POST = {
    formato: '3:4', layout: 'L1', fundo: 'preto', foto: 'coral', recorte: true, veu: 'leve', enquadramento: 'centro', zoom: 100,
    titulo: '', destaque: '', apoio: '', chamada: 'Baixar na App Store',
    fonte: 'Rubik', peso: 600, tamanho: 84, tamanhoApoio: null, alinhamento: 'esquerda', corTexto: 'auto', corDestaque: 'auto',
    laco: true, lacoCaminho: 'gancho', lacoCor: 'coral', lacoEspessura: 170, moldura: true,
    logoPos: 'esquerda', logoVersao: 'auto', cta: 'circulo', icone: 'arrow-right', pilulaTom: 'claro', rodape: false,
    legenda: '', hashtags: '#meew #iphone #notasdevoz', carrossel: false, paginas: null, pagina: 0,
    chapeu: '', texto: '', itens: [], listaEstilo: 'ponto', preco: { de: '', por: '', vezes: '', nota: '' }, quando: '', local: '', contato: '', hashtag: '', autor: '', selo: '', barra: '', caixaAlta: false, tarja: false, ofertas: [], programa: [], foto2: null, foto3: null, legendaA: '', legendaB: '', adesivo: '', adesivoPos: 'sd', adesivoTam: 260
  };
  function post(id, nome, status, data, img, s) { var p = clone(BASE_POST); Object.keys(s).forEach(function (k) { p[k] = s[k]; }); return { id: id, nome: nome, marca: 'meew', status: status, data: data, thumb: BASE + 'posts/' + img + '.jpg', s: p, editado: 'ontem' }; }

  var POSTS = [
    post('p00', 'Pensou? Fale.', 'aprovado', 14, '00-pensou-fale', { titulo: 'Pensou?\nFale.', destaque: 'Fale.', apoio: 'Toque uma vez, fale e solte. O meew transcreve e organiza no seu iPhone.', legenda: 'Pensou em alguma coisa? Fala pro meew.\n\nToque uma vez, fale o que pensou e solte. O meew transcreve no seu iPhone e guarda na gaveta certa: mercado, agenda, lembretes.\n\nSem conta, sem login, sem nuvem.\n\nBaixe o meew na App Store.' }),
    post('p01', 'Capture do pulso', 'aguardando', 15, '01-apple-watch', { foto: 'relogio', titulo: 'Capture\ndo pulso.', destaque: 'do pulso.', tamanho: 72, apoio: 'O meew também está no Apple Watch, com app e complicações no mostrador.', legenda: 'Pensou em algo no meio do caminho? Fala pro relógio.\n\nO meew também está no Apple Watch, com app e complicações no mostrador.\n\nBaixe o meew na App Store.', hashtags: '#meew #applewatch #notasdevoz #organização' }),
    post('p02', 'Captura na hora', 'aguardando', 17, '02-captura-na-hora', { foto: 'cozinha', titulo: 'Captura\nna hora.', destaque: 'na hora.', tamanho: 80, apoio: 'Chame o meew pela Siri, pelos Atalhos ou pelo Botão de Ação.', legenda: 'A ideia não espera você achar o app.\n\nChame o meew pela Siri, pelos Atalhos, pelo Botão de Ação ou pela Central de Controle. Fale e solte.\n\nBaixe o meew na App Store.', hashtags: '#meew #iphone #atalhos #notasdevoz' }),
    post('p03', 'Só você abre', 'aguardando', 21, '03-face-id-por-gaveta', { foto: 'faceid', titulo: 'Só você\nabre.', destaque: 'abre.', apoio: 'Proteja as gavetas sensíveis do meew com Face ID.', legenda: 'Tem pensamento que é só seu.\n\nNo meew, as gavetas sensíveis ficam protegidas por Face ID.\n\nBaixe o meew na App Store.', hashtags: '#meew #privacidade #faceid #iphone' }),
    post('p04', 'Você fala, o meew organiza', 'aguardando', 23, '04-voce-fala', { layout: 'L2', fundo: 'areia', foto: 'estudio', titulo: 'Você fala,\no meew organiza', destaque: 'o meew organiza', tamanho: 76, alinhamento: 'centro', apoio: 'Mercado, agenda, lembretes, links: cada pensamento na gaveta certa.', cta: 'pilula', icone: null, logoPos: 'centro', lacoCaminho: 'volta', moldura: false, legenda: 'Você fala. O meew organiza.\n\nMercado, agenda, lembretes, links: cada pensamento vai pra gaveta certa, sem você arrumar nada.\n\nBaixe o meew na App Store.' }),
    post('p05', 'Comece o dia com um resumo', 'aguardando', 29, '05-bom-dia', { layout: 'L2', fundo: 'areia', foto: 'cafe', titulo: 'Comece o dia\ncom um resumo', destaque: 'com um resumo', tamanho: 76, alinhamento: 'centro', apoio: 'O Bom dia do meew resume o seu dia com IA que roda no próprio iPhone.', cta: 'pilula', icone: null, logoPos: 'centro', lacoCaminho: 'volta', moldura: false, legenda: 'Bom dia. Aqui está o seu dia.\n\nO Bom dia do meew resume o que você tem pela frente, com IA que roda no próprio iPhone.\n\nBaixe o meew na App Store.', hashtags: '#meew #rotina #iphone #organização' }),
    post('p06', 'Tire da cabeça', 'aguardando', 16, '06-tire-da-cabeca', { layout: 'L3', fundo: 'coral', titulo: 'Tire da\ncabeça.\nDeixe com\no meew.', destaque: 'o meew.', peso: 700, tamanho: 124, apoio: 'Toque uma vez, fale o que pensou e solte.', lacoCor: 'areia', lacoEspessura: 260, cta: 'seta', icone: null, moldura: false, rodape: true, legenda: 'Tire da cabeça. Deixe com o meew.\n\nToque uma vez, fale o que pensou e solte. O resto é com ele.\n\nBaixe o meew na App Store.' }),
    post('p07', 'Nunca saem do seu iPhone', 'aguardando', 18, '07-nunca-saem-do-iphone', { layout: 'L3', fundo: 'preto', titulo: 'Seus pensamentos\nnunca saem do\nseu iPhone.', destaque: 'nunca saem', peso: 700, tamanho: 76, apoio: 'A transcrição e a organização acontecem no aparelho. Zero nuvem. Sem conta nem login.', lacoEspessura: 260, cta: 'seta', icone: null, moldura: false, rodape: true, legenda: 'Seus pensamentos nunca saem do seu iPhone.\n\nA transcrição e a organização acontecem no aparelho. Zero nuvem. Sem conta nem login. Sem anúncios ou rastreio.\n\nBaixe o meew na App Store.', hashtags: '#meew #privacidade #iphone #notasdevoz' }),
    post('p08', 'A privacidade é a arquitetura', 'aguardando', 22, '08-privacidade-arquitetura', { layout: 'L3', fundo: 'areia', titulo: 'A privacidade\nnão é uma\nconfiguração,\né a arquitetura.', destaque: 'é a arquitetura.', peso: 700, tamanho: 100, apoio: 'No meew, a IA roda no seu iPhone. Sem nuvem, sem conta, sem anúncios.', lacoCaminho: 'faixa', lacoEspessura: 240, cta: 'seta', icone: null, moldura: false, rodape: true, legenda: 'A privacidade não é uma configuração, é a arquitetura.\n\nNo meew, a IA roda no seu iPhone. Nada vai pra nuvem.\n\nBaixe o meew na App Store.', hashtags: '#meew #privacidade #iphone #ialocal' }),
    post('p09', 'Áudio do WhatsApp vira lista', 'aguardando', 28, '09-audio-do-whatsapp', { layout: 'L3', fundo: 'coral', titulo: 'Áudio do\nWhatsApp\nvira lista.', destaque: 'vira lista.', peso: 700, tamanho: 118, apoio: 'Encaminhe um áudio pro meew e ele vira lista, alarme ou compromisso.', lacoCaminho: 'faixa', lacoCor: 'areia', lacoEspessura: 240, cta: 'seta', icone: null, moldura: false, rodape: true, legenda: 'Recebeu um áudio cheio de coisa pra fazer?\n\nEncaminhe pro meew e ele vira lista, alarme ou compromisso.\n\nBaixe o meew na App Store.', hashtags: '#meew #whatsapp #organização #iphone' }),
    post('p10', 'Pergunte ao meew', 'aguardando', 30, '10-pergunte-ao-meew', { layout: 'L3', fundo: 'preto', titulo: 'Pergunte\nao meew.', destaque: 'ao meew.', peso: 700, tamanho: 128, apoio: 'A busca entende o que você quis dizer, não só a palavra exata.', lacoEspessura: 260, cta: 'seta', icone: null, moldura: false, rodape: true, legenda: 'Não lembra a palavra exata? Não precisa.\n\nA busca do meew entende o que você quis dizer.\n\nBaixe o meew na App Store.', hashtags: '#meew #busca #notasdevoz #iphone' })
  ];

  /* ---------- a agenda dos posts: dia, hora, canal e situação ---------- */
  var HOJE = 12, AGORA = '10:30';   /* o protótipo vive em sábado, 12 de dezembro de 2026, às 10h30 */
  var SEMANA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'], SEM3 = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  function dow(d) { return ((d % 7) + 7) % 7; }   /* 1 de dez. de 2026 é terça; segunda é 0 */
  function hmin(h) { var a = h.split(':'); return +a[0] * 60 + +a[1]; }
  function horaDe(min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  /* texto do post base de um cliente de exemplo: só texto, com a faixa */
  function sExemplo(m, o) {
    var s = { layout: 'L3', fundo: 'areia', fonte: m.fonte, peso: 700, tamanho: 104, lacoCaminho: 'faixa', lacoEspessura: 240, cta: 'seta', icone: null, moldura: false, rodape: true, hashtags: m.hashtags, chamada: m.chamada };
    Object.keys(o).forEach(function (k) { s[k] = o[k]; }); return s;
  }
  function postDe(marca, id, nome, status, dia, hora, s) {
    var m = MARCAS[marca], p = post(id, nome, status, dia, 'x', marca === 'meew' ? s : sExemplo(m, s));
    p.marca = marca; p.thumb = null; p.hora = hora; p.canais = m.canais.slice(); return p;
  }
  function ideiaDe(marca, id, tema, dia, hora) {
    var p = postDe(marca, id, tema, 'ideia', dia, hora, { titulo: tema, destaque: '', apoio: '' });
    escrever(p, tema); p.status = 'ideia'; return p;
  }
  /* situação, dia e hora dos posts da meew */
  (function () {
    var plano = {
      p01: ['publicado', 3, '09:00'], p02: ['publicado', 8, '12:00'], p03: ['publicado', 10, '18:00'],
      p04: ['aprovado', 11, '09:00'], p00: ['agendado', 12, '18:00'], p05: ['agendado', 14, '09:00'],
      p06: ['aguardando', 15, '12:00'], p07: ['rascunho', 16, '18:00'], p08: ['aguardando', 18, '09:00'],
      p09: ['aguardando', 22, '12:00'], p10: ['rascunho', 28, '09:00']
    };
    POSTS.forEach(function (p) { var x = plano[p.id]; p.status = x[0]; p.data = x[1]; p.hora = x[2]; p.canais = ['instagram', 'facebook']; });
    acharSeed('p07').ajuste = { de: 'Bruno Matos', texto: 'Trocar "Zero nuvem" por "Sem nuvem". Fica mais claro.', quando: 'ontem, 17h' };
    acharSeed('p06').pedidoEm = 'há 2 dias'; acharSeed('p08').pedidoEm = 'ontem'; acharSeed('p09').pedidoEm = 'ontem';
  })();
  function acharSeed(id) { return POSTS.filter(function (p) { return p.id === id; })[0]; }
  POSTS.push(
    ideiaDe('meew', 'i01', 'Widgets e Dynamic Island', 17, '12:00'),
    ideiaDe('meew', 'i02', 'Atalhos e Botão de Ação', 24, '09:00'),
    postDe('padaria', 'c01', 'Pão quente às 7h', 'publicado', 9, '07:00', { fundo: 'preto', titulo: 'Pão quente\nàs 7h.', destaque: 'às 7h.', apoio: 'A primeira fornada sai todo dia cedo.', legenda: 'Pão quente às 7h.\n\nA primeira fornada sai todo dia cedo.\n\nEncomende pelo WhatsApp.' }),
    postDe('padaria', 'c02', 'Fornada de sábado', 'publicado', 12, '07:30', { titulo: 'Sábado tem\nfornada extra.', destaque: 'fornada extra.', tamanho: 96, apoio: 'Pão doce e pão de queijo saem às 9h.', legenda: 'Sábado tem fornada extra.\n\nPão doce e pão de queijo saem às 9h.\n\nEncomende pelo WhatsApp.' }),
    postDe('padaria', 'c03', 'Encomendas de Natal', 'agendado', 13, '10:00', { fundo: 'preto', titulo: 'Encomendas\nde Natal\nabertas.', destaque: 'abertas.', apoio: 'Peça até o dia 20 e retire na loja.', legenda: 'As encomendas de Natal estão abertas.\n\nPeça até o dia 20 e retire na loja.\n\nEncomende pelo WhatsApp.' }),
    postDe('padaria', 'c04', 'Panetone da casa', 'aguardando', 15, '09:00', { titulo: 'Panetone\nda casa.', destaque: 'da casa.', apoio: 'Feito aqui, com fermentação lenta.', legenda: 'O panetone da casa chegou.\n\nFeito aqui, com fermentação lenta.\n\nEncomende pelo WhatsApp.' }),
    postDe('padaria', 'c05', 'Rabanada sob encomenda', 'rascunho', 17, '09:00', { fundo: 'preto', titulo: 'Rabanada sob\nencomenda.', destaque: 'encomenda.', tamanho: 92, apoio: 'Escreva aqui a frase de apoio.', legenda: '' }),
    ideiaDe('padaria', 'c06', 'Horário de fim de ano', 21, '09:00'),
    postDe('lume', 's01', 'Aula experimental', 'publicado', 10, '08:00', { fundo: 'preto', titulo: 'Sua primeira\naula é por\nnossa conta.', destaque: 'nossa conta.', tamanho: 92, apoio: 'Agende uma aula experimental e conheça o estúdio.', legenda: 'Sua primeira aula é por nossa conta.\n\nAgende uma aula experimental e conheça o estúdio.\n\nAgende pelo WhatsApp.' }),
    postDe('lume', 's02', 'Turmas de janeiro', 'aprovado', 12, '12:00', { titulo: 'Turmas de\njaneiro\nabertas.', destaque: 'abertas.', apoio: 'Manhã, almoço e noite. Vagas por turma.', legenda: 'As turmas de janeiro estão abertas.\n\nManhã, almoço e noite. Vagas por turma.\n\nAgende pelo WhatsApp.' }),
    postDe('lume', 's03', 'Respire antes de começar', 'aguardando', 14, '18:00', { fundo: 'preto', titulo: 'Respire\nantes de\ncomeçar.', destaque: 'começar.', apoio: 'Cinco minutos de respiração mudam a aula.', legenda: 'Respire antes de começar.\n\nCinco minutos de respiração mudam a aula.\n\nAgende pelo WhatsApp.' }),
    postDe('lume', 's04', 'Plano trimestral', 'rascunho', 16, '08:00', { titulo: 'Plano\ntrimestral.', destaque: 'trimestral.', apoio: 'Escreva aqui a frase de apoio.', legenda: '' }),
    ideiaDe('lume', 's05', 'Recesso de fim de ano', 18, '12:00')
  );
  acharSeed('c04').pedidoEm = 'há 3 dias'; acharSeed('s03').pedidoEm = 'hoje cedo';

  var STATUS = {
    ideia: { nome: 'Ideia', cls: 'ez-tag ez-tag--dashed', icone: 'lightbulb' },
    rascunho: { nome: 'Rascunho', cls: 'ez-tag', icone: 'pencil-simple' },
    aguardando: { nome: 'Aguardando aprovação', curto: 'Aguardando', cls: 'ez-status ez-status--aguardando', icone: 'hourglass' },
    aprovado: { nome: 'Aprovado', cls: 'ez-tag ez-tag--outline', icone: 'check' },
    agendado: { nome: 'Agendado', cls: 'ez-status st-agendado', icone: 'clock' },
    publicado: { nome: 'Publicado', cls: 'ez-tag ez-tag--strong', icone: 'check-circle' }
  };
  /* passou da hora e não saiu */
  function atrasado(p) { return p.status !== 'publicado' && (p.data < HOJE || (p.data === HOJE && hmin(p.hora) < hmin(AGORA))); }
  function ajustePedido(p) { return p.status === 'rascunho' && !!p.ajuste; }
  /* o selo da situação: tinta para o estado comum; matiz só onde a Agenda da Eazy usa (pendente, faltou, em curso) */
  function statusTag(p, curto) {
    if (atrasado(p)) return '<span class="ez-status ez-status--aberto">Atrasado</span>';
    if (ajustePedido(p)) return '<span class="ez-tag ez-tag--attention">Ajuste pedido</span>';
    var st = STATUS[p.status];
    return '<span class="' + st.cls + '">' + (curto && st.curto ? st.curto : st.nome) + (p.status === 'agendado' && !curto ? '' : '') + '</span>';
  }
  function trilha(m) { return 'var(--agenda-pessoa-' + m.trilha + ')'; }
  function cliDot(m) { return '<span class="cli-dot" style="background:' + trilha(m) + '" title="' + esc(m.nome) + '"></span>'; }
  function cliNome(m) { return '<span class="cli">' + cliDot(m) + '<span>' + esc(m.nome) + '</span></span>'; }
  function canaisTxt(p) { return (p.canais || []).map(function (c) { return CANAIS[c]; }).join(', ') || 'Sem canal'; }
  function quando(p) {
    var d = p.data === HOJE ? 'hoje' : p.data === HOJE + 1 ? 'amanhã' : p.data === HOJE - 1 ? 'ontem' : SEM3[dow(p.data)].toLowerCase() + ', ' + p.data;
    return d + ' · ' + p.hora;
  }
  function ordemTempo(a, b) { return a.data - b.data || hmin(a.hora) - hmin(b.hora); }
  /* o filtro de cliente vale para Hoje, Agenda e Posts */
  var clienteAtivo = 'todos';
  function doCliente(p) { return clienteAtivo === 'todos' || p.marca === clienteAtivo; }
  function clientesBar() {
    return '<div class="ez-pills" role="group" aria-label="Cliente"><button class="ez-pill ez-pill--compact" type="button" data-cliente="todos" aria-pressed="' + (clienteAtivo === 'todos') + '">Todos os clientes</button>' +
      CLIENTES.map(function (id) { var m = MARCAS[id]; return '<button class="ez-pill ez-pill--compact" type="button" data-cliente="' + id + '" aria-pressed="' + (clienteAtivo === id) + '">' + cliDot(m) + esc(m.nome) + '</button>'; }).join('') + '</div>';
  }
  function bindClientes(redesenhar) { $$('[data-cliente]').forEach(function (b) { b.onclick = function () { clienteAtivo = b.dataset.cliente; redesenhar(); }; }); }

  /* uso de exemplo, para as telas de Hoje e de Plano */
  var USO = { creditos: { usados: 2718, saldo: 159009 }, eazy: { usados: 12, teto: 300 }, artes: { usados: 12, teto: 120 } };

  /* ---------- casco: navegação ---------- */
  var NAV = [
    { id: 'hoje', nome: 'Hoje', icone: 'house', rota: '#/hoje' },
    { id: 'editor', nome: 'Editor', icone: 'pencil-simple', rota: '#/editor' },
    { id: 'posts', nome: 'Posts', icone: 'image-square', rota: '#/posts', contador: function () { return POSTS.filter(function (p) { return p.status === 'aguardando'; }).length; } },
    { id: 'agenda', nome: 'Agenda', icone: 'calendar-blank', rota: '#/agenda' },
    { id: 'marcas', nome: 'Marcas', icone: 'palette', rota: '#/marcas' },
    { id: 'biblioteca', nome: 'Biblioteca', icone: 'folders', rota: '#/biblioteca' }
  ];
  function renderNav(active) {
    $('#nav-main').innerHTML = NAV.map(function (n) {
      var c = n.contador ? n.contador() : 0;
      return '<a class="ez-nav-item" href="' + n.rota + '"' + (active === n.id ? ' aria-current="page"' : '') + '>' + icon(n.icone) + '<span class="ez-grow">' + n.nome + '</span>' + (c ? '<span class="ez-pip">' + c + '</span>' : '') + '</a>';
    }).join('');
    $('#nav-quiet').innerHTML =
      '<a class="ez-nav-item ez-nav-item--quiet" href="#/buscar" data-act="buscar">' + icon('magnifying-glass') + '<span class="ez-grow">Buscar</span><span class="ez-kbd">⌘K</span></a>' +
      '<a class="ez-nav-item ez-nav-item--quiet" href="#/config"' + (active === 'config' ? ' aria-current="page"' : '') + '>' + icon('gear-six') + '<span class="ez-grow">Configurações</span></a>';
  }

  /* ---------- sobrepostos ---------- */
  function toast(text, ic, action) {
    var el = document.createElement('div');
    el.className = 'ez-toast'; el.setAttribute('role', 'status');
    el.innerHTML = icon(ic || 'check-circle') + '<span class="ez-toast-text"><span class="ez-toast-title">' + esc(text) + '</span></span>' +
      (action ? '<button class="ez-toast-action" type="button">' + esc(action.label) + '</button>' : '') +
      '<button class="ez-toast-close" type="button" aria-label="Fechar">' + icon('x', 'caption') + '</button>';
    /* no editor, o aviso sobe para não cobrir o rodapé da etapa (Seguir, Enviar) */
    var foot = document.getElementById('rail-foot'), box = $('#toasts');
    box.style.bottom = foot ? Math.round(window.innerHeight - foot.getBoundingClientRect().top + 12) + 'px' : '';
    box.appendChild(el);
    var t = setTimeout(function () { el.remove(); }, action ? 10000 : 4000);
    el.querySelector('.ez-toast-close').onclick = function () { clearTimeout(t); el.remove(); };
    if (action) el.querySelector('.ez-toast-action').onclick = function () { clearTimeout(t); el.remove(); action.run(); };
    while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
  }

  var lastFocus = null;
  function openSheet(o) {
    closeOverlay();
    lastFocus = document.activeElement;
    var size = o.size === 'narrow' ? ' ez-sheet--narrow' : o.size === 'wide' ? ' ez-sheet--wide' : '';
    var root = $('#overlay-root');
    root.innerHTML = '<div class="ez-overlay ez-overlay--center" data-state="open"><div class="ez-sheet' + size + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-state="open">' +
      '<div class="ez-sheet-head"><div><h2 id="sheet-title">' + esc(o.title) + '</h2>' + (o.mech ? '<p class="ez-mechanical">' + esc(o.mech) + '</p>' : '') + '</div>' +
      '<button class="ez-icon-button" type="button" data-close aria-label="Fechar">' + icon('x', 'medium') + '</button></div>' +
      '<div class="ez-sheet-body">' + o.body + '</div>' +
      (o.foot ? '<div class="ez-sheet-foot">' + o.foot + '</div>' : '') + '</div></div>';
    var ov = root.firstChild;
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) closeOverlay(); });
    $$('[data-close]', ov).forEach(function (b) { b.onclick = closeOverlay; });
    var first = ov.querySelector('input, textarea, button:not([data-close])'); if (first) first.focus();
    if (o.onOpen) o.onOpen(ov);
    return ov;
  }
  function closeOverlay() {
    var root = $('#overlay-root'); if (!root.firstChild) return;
    root.innerHTML = ''; closeMenu();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var menuEl = null;
  function openMenu(anchor, items, onPick) {
    closeMenu();
    var r = anchor.getBoundingClientRect();
    menuEl = document.createElement('div');
    menuEl.className = 'ez-menu ez-menu--compact'; menuEl.setAttribute('role', 'menu'); menuEl.dataset.state = 'open';
    menuEl.style.position = 'fixed'; menuEl.style.zIndex = 'var(--z-dropdown)';
    menuEl.style.minWidth = Math.max(r.width, 220) + 'px';
    menuEl.innerHTML = items.map(function (it, i) {
      if (it === '-') return '<div class="ez-menu-separator"></div>';
      if (it.label) return '<div class="ez-menu-label">' + esc(it.label) + '</div>';
      return '<button class="ez-menu-item' + (it.danger ? ' ez-menu-item--danger' : '') + '" role="menuitem" type="button" data-i="' + i + '"' + (it.checked ? ' aria-checked="true"' : '') + '>' + (it.icone ? icon(it.icone) : '') + '<span class="ez-grow">' + esc(it.nome) + '</span>' + (it.checked ? icon('check') : '') + '</button>';
    }).join('');
    document.body.appendChild(menuEl);
    var mh = menuEl.offsetHeight, below = window.innerHeight - r.bottom;
    menuEl.style.top = (below > mh + 12 ? r.bottom + 6 : r.top - mh - 6) + 'px';
    menuEl.style.left = Math.min(r.left, window.innerWidth - menuEl.offsetWidth - 18) + 'px';
    $$('.ez-menu-item', menuEl).forEach(function (b) { b.onclick = function () { var it = items[+b.dataset.i]; closeMenu(); onPick(it); }; });
    setTimeout(function () { document.addEventListener('mousedown', outsideMenu); }, 0);
  }
  function outsideMenu(e) { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; document.removeEventListener('mousedown', outsideMenu); } }

  document.addEventListener('keydown', function (e) {
    var naGaleria = location.hash.indexOf('#/posts') === 0 && !$('#overlay-root').firstChild && !/input|textarea/i.test(document.activeElement.tagName);
    if (e.key === 'Escape') { if (menuEl) closeMenu(); else if ($('#overlay-root').firstChild) closeOverlay(); else if (naGaleria && sel.on) { limparSel(); telaPosts(); } }
    if (naGaleria && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); sel.on = true; sel.ids = listaPosts().map(function (p) { return p.id; }); telaPosts(); }
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.matches && document.activeElement.matches('.post-card')) { e.preventDefault(); document.activeElement.click(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openBusca(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && Editor.active() && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); if (e.shiftKey) Editor.redo(); else Editor.undo(); }
  });

  /* ---------- peças de formulário ---------- */
  function segmented(name, opts, value) {
    var idx = Math.max(0, opts.map(function (o) { return String(o[0]); }).indexOf(String(value)));
    return '<div class="ez-segmented" role="radiogroup" data-seg="' + name + '" style="--segments:' + opts.length + ';--index:' + idx + '"><span class="ez-segmented-thumb"></span>' +
      opts.map(function (o, i) { return '<button type="button" class="ez-segmented-item" role="radio" aria-checked="' + (i === idx) + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  }
  function bindSegmented(root, fn) {
    $$('[data-seg]', root).forEach(function (g) {
      $$('.ez-segmented-item', g).forEach(function (b, i) {
        b.onclick = function () {
          $$('.ez-segmented-item', g).forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
          b.setAttribute('aria-checked', 'true'); g.style.setProperty('--index', i);
          fn(g.dataset.seg, b.dataset.v);
        };
      });
    });
  }
  function sw(name, value) { return '<button class="ez-switch" type="button" role="switch" data-sw="' + name + '" aria-checked="' + !!value + '"></button>'; }
  function setting(label, hint, control) {
    return '<div class="ez-setting"><div class="ez-setting-text"><span class="ez-setting-label">' + esc(label) + '</span>' + (hint ? '<span class="ez-field-hint">' + esc(hint) + '</span>' : '') + '</div>' + control + '</div>';
  }
  function field(label, inner, hint) { return '<label class="ez-field"><span class="ez-field-label">' + esc(label) + '</span>' + inner + (hint ? '<span class="ez-field-hint">' + esc(hint) + '</span>' : '') + '</label>'; }
  function selectBtn(name, text) { return '<button type="button" class="ez-select ez-input--compact" data-select="' + name + '"><span class="ez-grow">' + esc(text) + '</span>' + icon('caret-down') + '</button>'; }

  /* ---------- a arte do post ---------- */
  var LACOS = {
    gancho: 'M 520 -120 C 900 -60 1160 300 1020 700 C 920 980 420 1010 -120 900',
    gancho3: 'M 500 -200 C 520 200 1150 150 1010 560 C 900 880 760 1050 900 1300 C 960 1420 1100 1480 1300 1500',
    volta: 'M -160 1120 C 120 560 980 480 980 900 C 980 1240 300 1300 240 1500',
    faixa: 'M -200 1330 C 250 1180 620 1480 860 1300 C 1000 1190 1010 1060 1300 1040'
  };
  function scalePath(d, sy) { var i = 0; return d.replace(/-?\d+(\.\d+)?/g, function (n) { var v = parseFloat(n); var out = (i % 2 === 1) ? Math.round(v * sy) : v; i++; return out; }); }

  function cor(m, key) { return (m.cores[key] || m.cores.preto).hex; }
  function textColors(m, s) {
    var fundo = sobreFoto(s) ? 'preto' : s.fundo;
    var texto, destaque, apoio;
    if (sobreFoto(s)) { texto = 'branco'; apoio = 'branco'; destaque = contrast(cor(m, 'coral'), cor(m, 'preto')) >= 3 ? 'coral' : 'areia'; }
    else if (fundo === 'preto' && contrast(cor(m, 'coral'), cor(m, 'preto')) < 3) { texto = 'branco'; apoio = 'areia'; destaque = 'areia'; }
    else if (fundo === 'coral') { texto = 'preto'; apoio = 'preto'; destaque = s.layout === 'L3' ? 'branco' : 'preto'; }
    else if (fundo === 'preto') { texto = 'branco'; apoio = 'areia'; destaque = 'coral'; }
    else { texto = 'preto'; apoio = 'preto'; destaque = 'coral'; }
    if (s.corTexto && s.corTexto !== 'auto') texto = s.corTexto;
    if (s.corDestaque && s.corDestaque !== 'auto') destaque = s.corDestaque;
    return { fundo: fundo, texto: texto, destaque: destaque, apoio: apoio };
  }
  function pageText(s) {
    if (s.carrossel && s.paginas && s.paginas[s.pagina]) { var p = s.paginas[s.pagina]; return { titulo: p.titulo, destaque: p.destaque, apoio: p.apoio }; }
    return { titulo: s.titulo, destaque: s.destaque, apoio: s.apoio };
  }
  function titleHTML(m, t, s, c) {
    var safe = esc(t.titulo), d = (t.destaque || '').trim();
    if (d && t.titulo.indexOf(d) >= 0) {
      var corD = cor(m, c.destaque), estilo = 'color:' + corD;
      if (s.tarja) {
        var claro = c.texto === 'branco', fundoT = claro ? corD : '#FFFFFF', letra = claro ? (contrast(corD, '#FFFFFF') >= contrast(corD, cor(m, 'preto')) ? '#FFFFFF' : cor(m, 'preto')) : corD;
        estilo = 'color:' + letra + ';background:' + fundoT + ';padding:0 .16em;border-radius:.08em;-webkit-box-decoration-break:clone;box-decoration-break:clone';
      }
      safe = esc(t.titulo).split(esc(d)).join('<span style="' + estilo + '">' + esc(d) + '</span>');
    }
    return safe;
  }
  function logoSrc(m, s, fundoKey) {
    var v = s.logoVersao;
    if (v === 'auto') v = (fundoKey === 'coral' || s.layout === 'L1') ? 'branca' : 'coral';
    return m.logos[v];
  }
  function ctaHTML(m, s, c, ctx) {
    var ic = s.icone ? icon(s.icone) : '';
    if (s.cta === 'circulo') return '<span class="art-btn" style="background:' + cor(m, 'coral') + ';color:' + cor(m, s.layout === 'L3' && s.fundo === 'coral' ? 'preto' : 'branco') + '">' + (ic || icon('arrow-right')) + '</span>';
    if (s.cta === 'pilula') {
      var claro = s.pilulaTom === 'claro';
      if (ctx === 'L3' || ctx === 'L1') claro = c.fundo !== 'areia';
      return '<span class="art-pill" style="background:' + cor(m, claro ? 'areia' : 'preto') + ';color:' + cor(m, claro ? 'preto' : 'areia') + '">' + ic + esc(s.chamada) + '</span>';
    }
    if (s.cta === 'seta') return s.icone && s.icone !== 'arrow-right' ? '<span class="art-icon-inline" style="color:' + cor(m, c.apoio) + '">' + icon(s.icone) + '</span>' :
      '<svg class="art-arrow" viewBox="0 0 120 40" style="position:static"><path d="M2 20 H116 M100 6 L116 20 L100 34" fill="none" stroke="' + cor(m, c.apoio) + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return '';
  }

  /* ---------- famílias de estrutura ----------
     A família é o desenho que acompanha a marca em todas as artes. Cada uma tem as três estruturas
     (texto, pessoa e foto). A cor da forma é a mesma `lacoCor` de sempre, e o interruptor `laco` a esconde. */
  var FAMILIAS = {
    faixa: { nome: 'Faixa', com: 'com faixa', na: 'na faixa', mostrar: 'Mostrar a faixa', dica: 'Uma faixa curva atravessa a arte.' },
    bloco: { nome: 'Bloco', com: 'com bloco', na: 'no bloco', mostrar: 'Mostrar o bloco', dica: 'Blocos de cor chapada organizam a arte.' },
    moldura: { nome: 'Moldura', com: 'com moldura', na: 'na moldura', mostrar: 'Mostrar a moldura', dica: 'Uma linha fina emoldura a arte, com respiro.' },
    arco: { nome: 'Arco', com: 'com arco', na: 'no arco', mostrar: 'Mostrar o arco', dica: 'Círculos e arcos recortam a foto e a pessoa.' }
  };
  function familiaDe(m, s) { return (s && s.familia) || m.familia || 'faixa'; }
  function nomeEstrutura(id, fam) { var f = FAMILIAS[fam] || FAMILIAS.faixa; return id === 'L3' ? 'Texto ' + f.com : id === 'L2' ? 'Pessoa ' + f.na : 'Foto ' + f.com; }

  /* ---------- tipos de post ----------
     Um tipo é uma receita: um esqueleto (onde ficam a foto e o painel) e uma lista de blocos de conteúdo
     (chapéu, título, lista, preço, data, local, contato, selo...). O desenho de cada bloco e o corte do
     painel vêm da família e das cores da marca. Os três layouts de marca (L1, L2, L3) continuam à parte. */
  var TIPOS = {
    oferta: { nome: 'Oferta', uso: 'Serviço ou combo com preço', esqueleto: 'lado', foto: 'foto', blocos: ['chapeu', 'titulo', 'lista', 'preco', 'contato'], campos: ['chapeu', 'itens', 'preco', 'contato'],
      exemplo: { chapeu: 'Combo', titulo: 'Nome da\noferta.', destaque: 'oferta.', itens: ['Primeiro item', 'Segundo item', 'Terceiro item'], preco: { de: '199,00', por: '149,90', vezes: '', nota: 'Condição de exemplo' }, contato: '(00) 00000-0000' } },
    produto: { nome: 'Produto com preço', uso: 'Um produto em destaque', esqueleto: 'objeto', foto: 'recorte', centro: true, blocos: ['chapeu', 'titulo', 'selo'], campos: ['chapeu', 'preco', 'selo', 'contato'], tamanho: 96,
      exemplo: { chapeu: 'Novidade', titulo: 'Nome do\nproduto', destaque: 'produto', preco: { de: '', por: '19,90', vezes: '', nota: '' }, selo: 'estrelas', contato: '(00) 00000-0000' } },
    ficha: { nome: 'Ficha com foto', uso: 'Imóvel, pacote, lançamento', esqueleto: 'base', foto: 'foto', escuro: true, centro: true, blocos: ['selo', 'titulo', 'apoio'], campos: ['selo', 'apoio', 'barra', 'itens', 'local'], tamanho: 72,
      exemplo: { selo: 'estrelas', titulo: 'Um título\nde lançamento.', destaque: 'lançamento.', apoio: '', barra: 'Informação em destaque', itens: ['Primeiro item', 'Segundo item', 'Terceiro item', 'Quarto item'], local: 'Bairro, cidade' } },
    noticia: { nome: 'Notícia', uso: 'Manchete com foto', esqueleto: 'topo', foto: 'foto', blocos: ['titulo', 'apoio'], campos: ['chapeu', 'apoio'], tamanho: 60,
      exemplo: { chapeu: 'Notícia', titulo: 'A manchete da notícia\nem duas ou três linhas', destaque: '', apoio: '' } },
    sabia: { nome: 'Você sabia?', uso: 'Curiosidade ou explicação', esqueleto: 'lado', foto: 'foto', blocos: ['chapeu', 'titulo', 'texto'], campos: ['chapeu', 'texto'], tamanho: 72,
      exemplo: { chapeu: 'Você sabia?', titulo: 'O assunto\nem destaque', destaque: 'em destaque', texto: 'Um parágrafo curto que explica a curiosidade em duas ou três frases, sem pressa.' } },
    dicas: { nome: 'Lista de dicas', uso: 'Passos, dicas, programação', esqueleto: 'cheio', foto: null, blocos: ['chapeu', 'titulo', 'lista'], campos: ['chapeu', 'itens', 'listaEstilo'], tamanho: 80,
      exemplo: { chapeu: 'Dicas', titulo: 'Três jeitos\nde fazer', destaque: 'de fazer', itens: ['A primeira dica', 'A segunda dica', 'A terceira dica'], listaEstilo: 'numero' } },
    frase: { nome: 'Frase', uso: 'Citação ou pensamento', esqueleto: 'cheio', foto: null, centro: true, blocos: ['aspas', 'titulo', 'autor'], campos: ['autor'], tamanho: 68,
      exemplo: { titulo: 'Uma frase curta\nque vale guardar.', destaque: '', autor: 'Nome de quem disse' } },
    pergunta: { nome: 'Pergunta e resposta', uso: 'A série de perguntas do público', esqueleto: 'cartao', foto: 'avatar', blocos: [], campos: ['hashtag'], tamanho: 44,
      exemplo: { hashtag: '#marcaresponde', titulo: 'A pergunta que o público mandou?', destaque: '' } },
    evento: { nome: 'Evento ou live', uso: 'Data, hora e quem apresenta', esqueleto: 'pessoa', foto: 'recorte', blocos: ['quando', 'titulo', 'apoio'], campos: ['quando', 'selo', 'apoio', 'local'], tamanho: 72,
      exemplo: { quando: '26 de dezembro|quinta, 21h', selo: 'live', titulo: 'O tema\nda conversa', destaque: 'da conversa', apoio: '', local: '' } },
    video: { nome: 'Capa de vídeo', uso: 'Abertura de reels e vídeos', esqueleto: 'foto', foto: 'foto', escuro: true, blocos: [], campos: [], tamanho: 52,
      exemplo: { titulo: 'O assunto do vídeo,\nnuma frase', destaque: '' } },
    ofertas: { nome: 'Tabela de ofertas', uso: 'Dois ou três preços na mesma arte', esqueleto: 'lado', foto: 'foto', blocos: ['chapeu', 'titulo', 'ofertas', 'contato'], campos: ['chapeu', 'ofertas', 'contato'], tamanho: 72,
      exemplo: { chapeu: 'Agenda aberta', titulo: 'Nome da\ncampanha', destaque: 'campanha', ofertas: [{ nome: 'Primeiro serviço', por: '229,00' }, { nome: 'Segundo serviço', por: '269,00' }], contato: '(00) 00000-0000' } },
    programacao: { nome: 'Programação', uso: 'A agenda da semana, dia a dia', esqueleto: 'cheio', foto: null, blocos: ['chapeu', 'titulo', 'programa'], campos: ['chapeu', 'programa'], tamanho: 72,
      exemplo: { chapeu: 'Esta semana', titulo: 'Programação', destaque: '', programa: [{ dia: 'Quinta 25', titulo: 'Primeira atração', detalhe: 'das 19h à 1h' }, { dia: 'Sexta 26', titulo: 'Segunda atração', detalhe: 'show às 22h' }, { dia: 'Sábado 27', titulo: 'Terceira atração', detalhe: 'show às 22h' }] } },
    antesdepois: { nome: 'Antes e depois', uso: 'Duas fotos, lado a lado', esqueleto: 'dupla', foto: 'foto', fotos: 2, escuro: true, blocos: [], campos: ['legendaA', 'legendaB'], tamanho: 48,
      exemplo: { titulo: '', destaque: '', legendaA: 'Antes', legendaB: 'Depois' } },
    comparacao: { nome: 'Comparação', uso: 'Duas opções, uma contra a outra', esqueleto: 'versus', foto: 'foto', fotos: 2, blocos: [], campos: ['apoio', 'legendaA', 'legendaB'], tamanho: 72,
      exemplo: { titulo: 'Um contra\no outro', destaque: 'o outro', apoio: '', legendaA: 'Primeiro', legendaB: 'Segundo' } },
    colagem: { nome: 'Colagem de fotos', uso: 'Três fotos e um título', esqueleto: 'colagem', foto: 'foto', fotos: 3, blocos: ['chapeu', 'titulo', 'apoio'], campos: ['chapeu', 'apoio'], tamanho: 72,
      exemplo: { chapeu: 'Novidade', titulo: 'Um título\npara a\ncolagem', destaque: 'colagem', apoio: '' } },
    balao: { nome: 'Balão de pergunta', uso: 'A pergunta num balão de fala', esqueleto: 'balao', foto: null, blocos: [], campos: ['hashtag'], tamanho: 52,
      exemplo: { hashtag: '#marcaresponde', titulo: 'A pergunta\nque o público\nmandou?', destaque: '' } },
    capa: { nome: 'Capa com a logo', uso: 'Abertura de perfil ou de série', esqueleto: 'capa', foto: 'foto', escuro: true, centro: true, blocos: [], campos: ['apoio'], tamanho: 48,
      exemplo: { titulo: '', destaque: '', apoio: 'A frase que apresenta a marca' } }
  };
  var ROTULO_CAMPO = { legendaA: 'Legenda da primeira foto', legendaB: 'Legenda da segunda foto', chapeu: 'Chapéu', texto: 'Texto', contato: 'Contato', quando: 'Data e hora', local: 'Local', hashtag: 'Hashtag da série', autor: 'Autor', barra: 'Barra de destaque' };
  var DICA_CAMPO = { chapeu: 'A linha pequena acima do título.', quando: 'Duas linhas, separadas por uma barra: 26 de dezembro|quinta, 21h', contato: 'Telefone ou WhatsApp.', hashtag: 'O nome da série, como #marcaresponde.', barra: 'A informação mais importante, numa linha.', texto: 'Um parágrafo de até três frases.' };
  function sobreFoto(s) { return s.layout === 'L1' || !!(TIPOS[s.layout] && TIPOS[s.layout].escuro); }
  function nomeLayout(m, id) { if (m.pacote) return (m.pacote.modelos.filter(function (x) { return x.id === id; })[0] || m.pacote.modelos[0]).nome; var l = m.layouts.filter(function (x) { return x.id === id; })[0]; return l ? l.nome : TIPOS[id] ? TIPOS[id].nome : id; }

  /* a arte de um tipo: devolve os pedaços que vão dentro do quadro */
  function tipoArte(q) {
    var m = q.m, s = q.s, H = q.H, W = 1080, safe = q.safe, c = q.c, t = q.t, fam = q.fam, tp = TIPOS[s.layout], out = [];
    var fundoHex = q.fundoHex, corForma = q.corForma, corTxt = cor(m, c.texto), corAp = cor(m, c.apoio), corDest = cor(m, c.destaque);
    var sobre = function (hex) { return contrast(hex, '#FFFFFF') >= contrast(hex, cor(m, 'preto')) ? '#FFFFFF' : cor(m, 'preto'); };
    var sobreForma = sobre(corForma), R = Math.round;
    var ic = function (nome, px) { return '<i class="ez-icon ez-icon--' + nome + '" style="width:' + px + 'px;height:' + px + 'px;flex:none"></i>'; };
    var pt = function (fx, fy) { return R(W * fx) + 'px ' + R(H * fy) + 'px'; };
    var svg = function (dentro) { return '<svg viewBox="0 0 1080 ' + H + '" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:100%;pointer-events:none">' + dentro + '</svg>'; };
    var logoDe = function (fundoKey) { return s.logoVersao === 'auto' ? (fundoKey === 'areia' || fundoKey === 'branco' ? m.logos.coral : m.logos.branca) : m.logos[s.logoVersao]; };
    var logoImg = function (fundoKey, larg, alt) { return '<img alt="" data-logo src="' + logoDe(fundoKey) + '" style="width:' + larg + 'px;height:' + (alt || 64) + 'px;object-fit:contain;object-position:left center">'; };
    var lw = Math.min(q.logoW, 220);
    /* blocos de conteúdo */
    var B = {
      chapeu: function () { return s.chapeu ? '<div style="font-size:36px;font-weight:600;letter-spacing:.04em;line-height:1.2;color:' + corDest + (s.caixaAlta ? ';text-transform:uppercase' : '') + '">' + esc(s.chapeu) + '</div>' : ''; },
      titulo: function (mais) { return '<div class="art-title" style="' + q.titleStyle + (mais || '') + '">' + titleHTML(m, t, s, c) + '</div>'; },
      apoio: function (tam) { return t.apoio ? '<div class="art-sub" style="font-size:' + (s.tamanhoApoio || tam || 34) + 'px;color:' + corAp + (tp.centro ? ';text-align:center' : '') + '">' + esc(t.apoio) + '</div>' : ''; },
      texto: function () { return s.texto ? '<div class="art-sub" style="font-size:' + (s.tamanhoApoio || 32) + 'px;color:' + corAp + '">' + esc(s.texto) + '</div>' : ''; },
      lista: function (cols, tam, corL) {
        var its = (s.itens || []).filter(Boolean).slice(0, 8); if (!its.length) return '';
        var marca = function (i) {
          return s.listaEstilo === 'numero' ? '<b style="flex:none;display:grid;place-items:center;width:1.55em;height:1.55em;border-radius:.3em;background:' + corForma + ';color:' + sobreForma + ';font-weight:700">' + (i + 1) + '</b>' :
            s.listaEstilo === 'letra' ? '<b style="flex:none;color:' + corDest + ';font-weight:700">' + 'ABCDEFGH'.charAt(i) + ')</b>' :
            '<i style="flex:none;width:.42em;height:.42em;border-radius:50%;background:' + corForma + ';transform:translateY(-.18em)"></i>';
        };
        return '<div style="display:grid;grid-template-columns:repeat(' + (cols || 1) + ',minmax(0,1fr));gap:.55em 1.3em;font-size:' + (tam || 34) + 'px;line-height:1.25;color:' + (corL || corAp) + '">' + its.map(function (x, i) { return '<div style="display:flex;gap:.55em;align-items:' + (s.listaEstilo === 'numero' ? 'center' : 'baseline') + '">' + marca(i) + '<span>' + esc(x) + '</span></div>'; }).join('') + '</div>';
      },
      preco: function (corV, e, corBase, outro) {
        var p = outro || s.preco || {}; if (!p.por) return ''; e = e || 1;
        var partes = String(p.por).split(',');
        return '<div style="display:flex;flex-direction:column;gap:6px;color:' + (corBase || corTxt) + '">' + (p.de ? '<div style="font-size:' + R(38 * e) + 'px;text-decoration:line-through;opacity:.6">De R$ ' + esc(p.de) + '</div>' : '') +
          '<div style="display:flex;align-items:flex-start;gap:' + R(8 * e) + 'px;font-weight:700;line-height:1;color:' + (corV || corDest) + '"><span style="font-size:' + R(40 * e) + 'px;font-weight:600;margin-top:.5em;white-space:nowrap">' + (p.vezes ? esc(p.vezes) + 'x de ' : p.de ? 'por ' : '') + 'R$</span><span style="font-size:' + R(124 * e) + 'px;letter-spacing:-.02em">' + esc(partes[0]) + '</span>' + (partes[1] ? '<span style="font-size:' + R(52 * e) + 'px;margin-top:.25em">,' + esc(partes[1]) + '</span>' : '') + '</div>' +
          (p.nota ? '<div style="font-size:' + R(28 * e) + 'px;opacity:.75;margin-top:8px">' + esc(p.nota) + '</div>' : '') + '</div>';
      },
      quando: function () { if (!s.quando) return ''; var l = String(s.quando).split('|'); return '<div style="display:flex;align-items:center;gap:18px;font-size:30px;font-weight:700;line-height:1.2;text-transform:uppercase;color:' + corTxt + '">' + ic('calendar-blank', 58) + '<span>' + esc(l[0]) + (l[1] ? '<br>' + esc(l[1]) : '') + '</span></div>'; },
      local: function (corL) { return s.local ? '<div style="display:flex;align-items:center;gap:14px;font-size:32px;font-weight:700;line-height:1.15;color:' + (corL || corTxt) + '">' + ic('map-pin', 46) + '<span>' + esc(s.local) + '</span></div>' : ''; },
      contato: function () { return s.contato ? '<div style="display:flex;align-items:center;gap:14px;font-size:30px;font-weight:600;color:' + corAp + '">' + ic('phone', 40) + '<span>' + esc(s.contato) + '</span></div>' : ''; },
      selo: function () {
        if (s.selo === 'estrelas') return '<div style="display:flex;gap:10px;color:' + corDest + '">' + [1, 2, 3, 4, 5].map(function () { return ic('star', 44); }).join('') + '</div>';
        if (s.selo === 'live' || s.selo === 'novo') return '<div style="display:inline-flex;align-items:center;gap:14px;padding:12px 34px;border-radius:999px;background:' + corForma + ';color:' + sobreForma + ';font-size:44px;font-weight:700;font-style:italic;letter-spacing:.04em">' + (s.selo === 'live' ? ic('play', 36) + 'LIVE' : 'NOVO') + '</div>';
        return '';
      },
      ofertas: function () {
        var os = (s.ofertas || []).filter(function (x) { return x && x.nome; }).slice(0, 3); if (!os.length) return '';
        return '<div style="display:grid;grid-template-columns:repeat(' + os.length + ',minmax(0,1fr))">' + os.map(function (x, i) {
          return '<div style="display:flex;flex-direction:column;gap:10px;padding:' + (i ? '0 0 0 26px' : '0 26px 0 0') + (i ? ';border-left:2px solid ' + hexA(corTxt, 0.25) : '') + '"><span style="font-size:27px;line-height:1.2;text-transform:uppercase;letter-spacing:.02em;color:' + corAp + '">' + esc(x.nome) + '</span>' + B.preco(corDest, os.length > 2 ? 0.4 : 0.52, corTxt, { por: x.por }) + '</div>';
        }).join('') + '</div>';
      },
      programa: function () {
        var ps = (s.programa || []).filter(function (x) { return x && x.titulo; }).slice(0, 4); if (!ps.length) return '';
        return '<div style="display:flex;flex-direction:column;align-self:stretch">' + ps.map(function (x) {
          var d = String(x.dia || '').trim().split(/\s+/), n = d.length > 1 ? d.pop() : '';
          return '<div style="display:grid;grid-template-columns:170px minmax(0,1fr);gap:28px;align-items:center;padding:24px 0;border-top:2px solid ' + hexA(corTxt, 0.2) + '">' +
            '<div style="display:flex;flex-direction:column;align-items:flex-end;line-height:1;color:' + corTxt + '"><span style="font-size:28px;font-weight:600;text-transform:uppercase;letter-spacing:.04em">' + esc(d.join(' ')) + '</span><span style="font-size:68px;font-weight:700">' + esc(n) + '</span></div>' +
            '<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:44px;font-weight:700;line-height:1.1;color:' + corDest + (s.caixaAlta ? ';text-transform:uppercase' : '') + '">' + esc(x.titulo) + '</span>' + (x.detalhe ? '<span style="font-size:28px;color:' + corAp + '">' + esc(x.detalhe) + '</span>' : '') + '</div></div>';
        }).join('') + '</div>';
      },
      aspas: function () { return '<div style="font-size:260px;line-height:.62;height:118px;font-weight:700;color:' + corForma + '">&ldquo;</div>'; },
      autor: function () { return s.autor ? '<div style="font-size:30px;font-weight:500;color:' + corAp + '">' + esc(s.autor) + '</div>' : ''; }
    };
    var blocos = function () { return tp.blocos.map(function (k) { return B[k](); }).join(''); };
    var rodape = function (fundoKey, esquerda) { return '<div style="left:96px;right:96px;bottom:' + (76 + safe) + 'px;display:flex;align-items:center;justify-content:space-between;gap:40px">' + '<span style="font-size:26px;font-weight:500;color:' + corAp + ';opacity:.85">' + (esquerda || (s.rodape ? esc(m.site) : '')) + '</span>' + logoImg(fundoKey, lw) + '</div>'; };
    var fotoObj = FOTOS[s.foto] || FOTOS.coral, fotoSrc = fotoObj.foto || fotoObj.recorte;
    var fotoBox = function (key, caixa) { var f = FOTOS[key] || fotoObj; return '<div style="' + caixa + ';overflow:hidden"><img alt="" src="' + (f.foto || f.recorte) + '" style="width:100%;height:100%;object-fit:cover;object-position:50% 28%' + (f.foto ? '' : ';background:' + cor(m, 'areia')) + '">' + (q.tom || '') + '</div>'; };
    /* a forma da família, no fundo de cor chapada */
    var formaCheia = function () {
      if (!s.laco) return '';
      if (fam === 'bloco') return '<div style="left:0;right:0;top:0;height:' + (R(H * 0.12) + safe) + 'px;background:' + corForma + '"></div>';
      if (fam === 'moldura') return '<div style="left:40px;right:40px;top:40px;bottom:40px;border:3px solid ' + corForma + '"></div>';
      if (fam === 'arco') { var r = R(H * 0.3); return '<div style="left:' + (1040 - r) + 'px;top:' + (H - 20 - r) + 'px;width:' + (r * 2) + 'px;height:' + (r * 2) + 'px;border-radius:50%;background:' + corForma + '"></div>'; }
      return svg('<path d="' + scalePath(LACOS.faixa, H / 1440) + '" fill="none" stroke="' + corForma + '" stroke-width="200" stroke-linecap="round"/>');
    };

    if (tp.esqueleto === 'lado') {
      var reto = fam === 'bloco' || fam === 'moldura';
      out.push(q.fotoEm('left:' + R(W * (reto ? 0.56 : 0.34)) + 'px;right:0;top:0;bottom:0'));
      out.push('<div style="left:0;top:0;right:0;bottom:0;background:' + hexA(fundoHex, 0.96) + ';clip-path:' + (reto ? 'polygon(0 0,' + pt(0.6, 0) + ',' + pt(0.6, 1) + ',0 100%)' : fam === 'arco' ? 'circle(' + R(H * 0.62) + 'px at 60px 50%)' : 'polygon(0 0,' + pt(0.36, 0) + ',' + pt(0.88, 0.5) + ',' + pt(0.36, 1) + ',0 100%)') + '"></div>');
      if (s.laco) out.push(fam === 'bloco' ? '<div style="left:' + (R(W * 0.6) - 8) + 'px;top:0;bottom:0;width:16px;background:' + corForma + '"></div>' :
        fam === 'moldura' ? '<div style="left:36px;right:36px;top:36px;bottom:36px;border:3px solid ' + corForma + '"></div>' :
        fam === 'arco' ? svg('<circle cx="60" cy="' + R(H / 2) + '" r="' + (R(H * 0.62) + 26) + '" fill="none" stroke="' + corForma + '" stroke-width="4"/>') :
        svg('<polyline points="' + R(W * 0.32) + ',0 ' + R(W * 0.84) + ',' + R(H * 0.5) + ' ' + R(W * 0.32) + ',' + H + '" fill="none" stroke="' + corForma + '" stroke-width="4"/>'));
      out.push('<div style="left:96px;width:' + (reto ? 490 : 520) + 'px;top:' + (R(H * 0.13) + safe) + 'px;bottom:' + (R(H * 0.13) + safe) + 'px;display:flex;flex-direction:column;justify-content:center;gap:38px">' + tp.blocos.map(function (k) { return k === 'lista' ? B.lista(1, 32) : B[k](); }).join('') + '</div>');
      out.push('<div style="right:0;bottom:0;width:300px;height:' + (190 + safe) + 'px;background:' + fundoHex + ';border-radius:64px 0 0 0;display:grid;place-items:start center;padding-top:62px">' + logoImg(s.fundo, Math.min(lw, 190), 70).replace('left center', 'center') + '</div>');
    } else if (tp.esqueleto === 'topo') {
      var corteT = R(H * 0.5);
      out.push(q.fotoEm('left:0;right:0;top:0;height:' + corteT + 'px'));
      if (s.laco) out.push('<div style="left:0;right:0;top:' + corteT + 'px;height:14px;background:' + corForma + '"></div>');
      if (s.chapeu) out.push('<div style="left:0;top:' + (corteT - 84) + 'px;height:84px;display:flex;align-items:center;padding:0 46px 0 96px;background:' + cor(m, 'preto') + ';color:#FFFFFF;font-size:34px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;border-radius:0 30px 0 0">' + esc(s.chapeu) + '</div>');
      out.push('<div style="left:96px;right:96px;top:' + (corteT + 78) + 'px;display:flex;flex-direction:column;gap:28px">' + blocos() + '</div>');
      out.push(rodape(s.fundo));
    } else if (tp.esqueleto === 'cheio') {
      out.push(formaCheia());
      out.push('<div style="left:96px;right:' + (fam === 'arco' && !tp.centro ? 260 : 96) + 'px;top:' + (R(H * (fam === 'bloco' ? 0.18 : 0.12)) + safe) + 'px;bottom:' + (R(H * 0.17) + safe) + 'px;display:flex;flex-direction:column;justify-content:center;gap:40px;align-items:' + (tp.centro ? 'center' : 'flex-start') + '">' + tp.blocos.map(function (k) { return k === 'lista' ? B.lista(1, 40) : B[k](); }).join('') + '</div>');
      out.push(rodape(s.fundo));
    } else if (tp.esqueleto === 'cartao') {
      out.push(formaCheia());
      out.push('<div style="left:150px;width:780px;top:' + R(H * 0.26) + 'px;display:flex;flex-direction:column;align-items:center">' +
        '<div style="position:relative;z-index:1;width:230px;height:230px;margin-bottom:-118px;border-radius:50%;overflow:hidden;border:10px solid ' + corForma + ';background:' + cor(m, 'areia') + '"><img alt="" src="' + (fotoObj.recorte || fotoObj.foto) + '" style="width:100%;height:100%;object-fit:cover;object-position:50% 10%"></div>' +
        '<div style="width:100%;padding:144px 40px 34px;border-radius:44px 44px 0 0;background:' + corForma + ';color:' + sobreForma + ';text-align:center;font-size:40px;font-weight:700">' + esc(s.hashtag || '') + '</div>' +
        '<div style="width:100%;padding:58px 60px 66px;border-radius:0 0 44px 44px;background:#FFFFFF;color:' + cor(m, 'preto') + ';text-align:center;font-family:var(--m-fonte);font-size:' + s.tamanho + 'px;line-height:1.3;font-weight:500;white-space:pre-line">&ldquo;' + esc(t.titulo) + '&rdquo;</div></div>');
      out.push(rodape(s.fundo, 'Curta, comente, compartilhe.'));
    } else if (tp.esqueleto === 'pessoa') {
      if (s.laco) out.push(fam === 'bloco' ? '<div style="left:420px;right:0;top:' + R(H * 0.5) + 'px;bottom:0;background:' + corForma + '"></div>' :
        fam === 'moldura' ? '<div style="left:40px;right:40px;top:40px;bottom:40px;border:3px solid ' + corForma + '"></div>' :
        fam === 'arco' ? '<div style="left:400px;width:660px;top:' + R(H * 0.42) + 'px;bottom:0;border-radius:330px 330px 0 0;background:' + corForma + '"></div>' :
        svg('<path d="' + scalePath(LACOS.volta, H / 1440) + '" fill="none" stroke="' + corForma + '" stroke-width="170" stroke-linecap="round" transform="translate(190 0)"/>'));
      out.push('<img alt="" src="' + (fotoObj.recorte || fotoObj.foto) + '" style="left:350px;width:756px;height:1008px;bottom:' + (-38 + R(safe * 0.5)) + 'px;object-fit:cover;object-position:50% 0;transform:scale(' + (s.zoom / 100) + ');transform-origin:50% 100%">');
      out.push('<div style="left:96px;right:96px;top:' + (100 + safe) + 'px;display:flex;flex-direction:column;gap:30px">' + blocos() + '</div>');
      out.push('<div style="left:96px;width:330px;bottom:' + (86 + safe) + 'px;display:flex;flex-direction:column;align-items:flex-start;gap:30px">' + B.selo() + B.local() + logoImg(s.fundo, lw) + '</div>');
    } else if (tp.esqueleto === 'objeto') {
      out.push('<div style="left:0;top:0;right:0;bottom:0;background:radial-gradient(circle at 50% 64%,' + hexA(corForma, 0.6) + ' 0%,' + hexA(corForma, 0) + ' 62%)"></div>');
      if (s.laco && fam === 'moldura') out.push('<div style="left:40px;right:40px;top:40px;bottom:40px;border:3px solid ' + corForma + '"></div>');
      out.push('<img alt="" src="' + (fotoObj.recorte || fotoObj.foto) + '" style="left:150px;width:780px;top:' + R(H * 0.36) + 'px;height:' + R(H * 0.52) + 'px;object-fit:contain;object-position:50% 100%;transform:scale(' + (s.zoom / 100) + ');transform-origin:50% 100%">');
      out.push('<div style="left:96px;top:' + (84 + safe) + 'px">' + logoImg(s.fundo, lw) + '</div>');
      out.push('<div style="left:96px;right:96px;top:' + (176 + safe) + 'px;display:flex;flex-direction:column;align-items:center;gap:22px;text-align:center">' + blocos() + '</div>');
      if (s.preco && s.preco.por) out.push('<div style="left:64px;bottom:' + (R(H * 0.07) + safe) + 'px;width:340px;height:340px;border-radius:50%;background:' + corForma + ';display:grid;place-items:center;box-shadow:0 0 0 12px ' + hexA(fundoHex, 0.9) + '">' + B.preco(sobreForma, 0.66, sobreForma) + '</div>');
      if (s.contato) out.push('<div style="right:64px;bottom:' + (R(H * 0.09) + safe) + 'px;display:flex;align-items:center;gap:14px;padding:20px 36px;border-radius:999px;background:' + corTxt + ';color:' + fundoHex + ';font-size:32px;font-weight:700">' + ic('phone', 38) + esc(s.contato) + '</div>');
    } else if (tp.esqueleto === 'base') {
      var temLista = (s.itens || []).filter(Boolean).length, cheia = temLista || s.local, baseH = cheia ? R(H * 0.27) : 190;
      out.push(q.fotoEm('left:0;right:0;top:0;bottom:0'));
      out.push('<div style="left:0;right:0;top:0;height:' + R(H * 0.52) + 'px;background:linear-gradient(180deg,' + hexA(fundoHex, 0.92) + ' 0%,' + hexA(fundoHex, 0.62) + ' 55%,' + hexA(fundoHex, 0) + ' 100%)"></div>');
      out.push('<div style="left:96px;right:96px;top:' + (104 + safe) + 'px;display:flex;flex-direction:column;gap:26px;align-items:' + (s.alinhamento === 'centro' ? 'center' : 'flex-start') + '">' + blocos() + '</div>');
      if (cheia) out.push('<div style="left:20px;right:20px;bottom:' + (20 + safe) + 'px;height:' + baseH + 'px;display:grid;grid-template-columns:62% 38%;grid-template-rows:' + (s.barra ? '100px 1fr' : '1fr') + '">' +
        (s.barra ? '<div style="display:flex;align-items:center;padding:0 40px;background:' + corForma + ';color:' + sobreForma + ';font-size:40px;font-weight:700">' + esc(s.barra) + '</div><div style="display:flex;align-items:center;padding:0 30px;background:' + cor(m, 'preto') + '">' + B.local('#FFFFFF') + '</div>' : '') +
        '<div style="display:flex;align-items:center;padding:24px 40px;background:' + cor(m, 'areia') + '">' + B.lista(2, 28, cor(m, 'preto')) + '</div>' +
        '<div style="display:grid;place-items:center;background:' + (s.barra ? corForma : cor(m, 'preto')) + '">' + logoImg(s.barra && sobreForma !== '#FFFFFF' ? 'areia' : 'preto', Math.min(lw, 230), 78).replace('left center', 'center') + '</div></div>');
      else out.push('<div style="left:0;right:0;bottom:' + safe + 'px;height:' + baseH + 'px;display:flex;align-items:center;justify-content:space-between;gap:40px;padding:0 96px;background:' + cor(m, 'areia') + ';border-top:16px solid ' + corForma + '"><span style="font-size:36px;font-weight:600;line-height:1.2;color:' + cor(m, 'preto') + '">' + esc(s.barra || m.site) + '</span>' + logoImg('areia', lw) + '</div>');
    } else if (tp.esqueleto === 'dupla') {
      /* antes e depois: as duas fotos dividem a arte ao meio, com as etiquetas no alto */
      out.push(fotoBox(s.foto, 'left:0;top:0;bottom:0;width:' + (W / 2 - 4) + 'px'));
      out.push(fotoBox(s.foto2 || s.foto, 'right:0;top:0;bottom:0;width:' + (W / 2 - 4) + 'px'));
      out.push('<div style="left:60px;right:60px;top:' + (60 + safe) + 'px;height:112px;display:grid;grid-template-columns:1fr 1fr;border-radius:28px;overflow:hidden;font-size:42px;font-weight:600;letter-spacing:.04em;text-transform:uppercase"><span style="display:grid;place-items:center;background:' + cor(m, 'areia') + ';color:' + cor(m, 'preto') + '">' + esc(s.legendaA || 'Antes') + '</span><span style="display:grid;place-items:center;background:' + corForma + ';color:' + sobreForma + '">' + esc(s.legendaB || 'Depois') + '</span></div>');
      out.push('<div style="left:0;right:0;bottom:0;height:' + R(H * 0.26) + 'px;background:linear-gradient(180deg,' + hexA(fundoHex, 0) + ' 0%,' + hexA(fundoHex, 0.82) + ' 100%)"></div>');
      if (t.titulo) out.push('<div style="left:96px;right:96px;bottom:' + (190 + safe) + 'px">' + B.titulo(';text-align:center') + '</div>');
      out.push('<div style="left:0;right:0;bottom:' + (80 + safe) + 'px;display:grid;place-items:center">' + logoImg('preto', lw).replace('left center', 'center') + '</div>');
    } else if (tp.esqueleto === 'versus') {
      out.push(formaCheia());
      out.push('<div style="left:96px;right:96px;top:' + (R(H * (fam === 'bloco' ? 0.16 : 0.09)) + safe) + 'px;display:flex;flex-direction:column;gap:22px">' + B.titulo() + B.apoio(32) + '</div>');
      var topoV = R(H * 0.4), ladoV = 400;
      [[s.foto, 96, s.legendaA], [s.foto2 || s.foto, W - 96 - ladoV, s.legendaB]].forEach(function (x) {
        out.push(fotoBox(x[0], 'left:' + x[1] + 'px;top:' + topoV + 'px;width:' + ladoV + 'px;height:' + ladoV + 'px;border-radius:32px;border:8px solid ' + corTxt));
        out.push('<div style="left:' + x[1] + 'px;width:' + ladoV + 'px;top:' + (topoV + ladoV + 26) + 'px;text-align:center;font-size:46px;font-weight:700;color:' + corTxt + '">' + esc(x[2] || '') + '</div>');
      });
      out.push('<div style="left:' + (W / 2 - 62) + 'px;top:' + (topoV + ladoV / 2 - 62) + 'px;width:124px;height:124px;border-radius:50%;display:grid;place-items:center;background:' + corForma + ';color:' + sobreForma + ';font-size:44px;font-weight:700;box-shadow:0 0 0 10px ' + fundoHex + '">VS</div>');
      out.push(rodape(s.fundo));
    } else if (tp.esqueleto === 'colagem') {
      /* três fotos empilhadas à direita, com o corte da família; o texto fica no painel da esquerda */
      var retoC = fam === 'bloco' || fam === 'moldura', xC = R(W * 0.52), vao = 12, hC = (H - 2 * vao) / 3;
      out.push('<div style="left:' + xC + 'px;right:0;top:0;bottom:0;' + (retoC ? '' : fam === 'arco' ? 'border-radius:' + R(H * 0.3) + 'px 0 0 ' + R(H * 0.3) + 'px;overflow:hidden' : 'clip-path:polygon(22% 0,100% 0,100% 100%,0 100%)') + '">' +
        [s.foto, s.foto2 || s.foto, s.foto3 || s.foto].map(function (k, i) { return fotoBox(k, 'position:absolute;left:0;right:0;top:' + R(i * (hC + vao)) + 'px;height:' + R(hC) + 'px'); }).join('') + '</div>');
      if (s.laco) out.push(retoC ? '<div style="left:' + (xC - 16) + 'px;top:0;bottom:0;width:16px;background:' + corForma + '"></div>' : fam === 'arco' ? '' : svg('<polyline points="' + (xC + R((W - xC) * 0.22) - 22) + ',0 ' + (xC - 22) + ',' + H + '" fill="none" stroke="' + corForma + '" stroke-width="8"/>'));
      out.push('<div style="left:96px;width:' + (xC - 96 - 40) + 'px;top:' + (R(H * 0.14) + safe) + 'px;bottom:' + (R(H * 0.2) + safe) + 'px;display:flex;flex-direction:column;justify-content:center;gap:32px">' + blocos() + '</div>');
      out.push('<div style="left:96px;bottom:' + (84 + safe) + 'px">' + logoImg(s.fundo, lw) + '</div>');
    } else if (tp.esqueleto === 'balao') {
      out.push(formaCheia());
      var corB = s.fundo === 'areia' ? '#FFFFFF' : cor(m, 'areia');
      out.push('<div style="left:110px;right:110px;top:' + (R(H * 0.2) + safe) + 'px"><div style="position:relative;padding:84px 70px;border-radius:52px;background:' + corB + ';color:' + cor(m, 'preto') + ';text-align:center;font-family:var(--m-fonte);font-size:' + s.tamanho + 'px;font-weight:' + s.peso + ';line-height:1.22;white-space:pre-line' + (s.caixaAlta ? ';text-transform:uppercase' : '') + '">' + esc(t.titulo) +
        '<span style="position:absolute;right:130px;bottom:-58px;width:0;height:0;border-left:70px solid transparent;border-top:62px solid ' + corB + '"></span></div></div>');
      out.push(rodape(s.fundo, '<b style="font-size:34px;color:' + corTxt + '">' + esc(s.hashtag || '') + '</b>'));
    } else if (tp.esqueleto === 'capa') {
      out.push(q.fotoEm('left:0;right:0;top:0;bottom:0'));
      out.push('<div style="left:0;top:0;right:0;bottom:0;background:' + hexA(fundoHex, 0.5) + '"></div>');
      if (s.laco && fam === 'moldura') out.push('<div style="left:40px;right:40px;top:40px;bottom:40px;border:3px solid ' + corForma + '"></div>');
      out.push('<div style="left:96px;right:96px;top:' + R(H * 0.36) + 'px;display:flex;flex-direction:column;align-items:center;gap:36px">' + '<img alt="" data-logo src="' + logoDe('preto') + '" style="width:680px;height:240px;object-fit:contain">' +
        (s.laco && fam !== 'moldura' ? '<div style="width:160px;height:12px;background:' + corForma + '"></div>' : '') + (t.apoio ? '<div style="font-size:' + (s.tamanhoApoio || 40) + 'px;font-weight:500;line-height:1.3;text-align:center;color:#FFFFFF;max-width:760px">' + esc(t.apoio) + '</div>' : '') + '</div>');
      if (s.rodape && m.site) out.push('<div style="left:0;right:0;bottom:' + (84 + safe) + 'px;text-align:center;font-size:28px;font-weight:500;color:#FFFFFF;opacity:.85">' + esc(m.site) + '</div>');
    } else {
      out.push(q.fotoEm('left:0;right:0;top:0;bottom:0'));
      out.push('<div style="left:0;right:0;bottom:0;height:' + R(H * 0.32) + 'px;background:linear-gradient(180deg,' + hexA(fundoHex, 0) + ' 0%,' + hexA(fundoHex, 0.8) + ' 100%)"></div>');
      out.push('<div style="left:40px;right:40px;top:' + (40 + safe) + 'px;padding:34px 48px;border-radius:28px;background:' + corForma + ';color:' + sobreForma + ';font-family:var(--m-fonte);font-size:' + s.tamanho + 'px;font-weight:' + s.peso + ';line-height:1.18;text-align:center;white-space:pre-line' + (s.caixaAlta ? ';text-transform:uppercase' : '') + '">' + esc(t.titulo) + '</div>');
      out.push('<div style="left:445px;top:' + R(H * 0.5) + 'px;width:190px;height:190px;border-radius:50%;background:' + corForma + ';color:' + sobreForma + ';display:grid;place-items:center;box-shadow:0 0 0 14px ' + hexA(corForma, 0.3) + '">' + ic('play', 84) + '</div>');
      out.push('<div style="right:80px;bottom:' + (76 + safe) + 'px">' + logoImg('preto', lw).replace('left center', 'right center') + '</div>');
    }
    return out;
  }

  /* ---------- acabamento ----------
     O que dá cara de feito à mão: o tratamento da foto, a textura por cima da arte, os enfeites nos
     cantos e os adesivos. Foto, textura e enfeite valem para a marca inteira (ficam no design system);
     o adesivo se escolhe em cada post. */
  var FOTO_TOM = { natural: 'Natural', pb: 'Preto e branco', duotom: 'Duas cores' };
  var TEXTURA_NOME = { nenhuma: 'Nenhuma', papel: 'Papel', grao: 'Grão', reticula: 'Retícula', linhas: 'Linhas' };
  var ENFEITE_NOME = { nenhum: 'Nenhum', rabiscos: 'Rabiscos', pontos: 'Pontos', ondas: 'Ondas' };
  function ruido(freq) {
    return 'url(&quot;data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='" + freq + "' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>") + '&quot;)';
  }
  function texturaArte(k) {
    var css = { papel: 'background-image:' + ruido(0.7) + ';opacity:.34;mix-blend-mode:multiply', grao: 'background-image:' + ruido(1.7) + ';opacity:.5;mix-blend-mode:overlay',
      reticula: 'background-image:radial-gradient(circle,rgba(0,0,0,.55) 2.6px,transparent 3.2px);background-size:18px 18px;opacity:.16',
      linhas: 'background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.1) 0 3px,transparent 3px 24px);mix-blend-mode:overlay' }[k];
    return css ? '<div data-textura style="left:0;top:0;right:0;bottom:0;pointer-events:none;' + css + '"></div>' : '';
  }
  function enfeiteArte(k, H, safe, corA, corB) {
    var d = '', y = 96 + safe;
    if (k === 'rabiscos') {
      var estrela = 'M0,-46 Q6,-6 46,0 Q6,6 0,46 Q-6,6 -46,0 Q-6,-6 0,-46 Z';
      d = '<path d="' + estrela + '" transform="translate(952 ' + (y + 40) + ')" fill="' + corA + '"/><path d="' + estrela + '" transform="translate(872 ' + (y + 116) + ') scale(.42)" fill="' + corB + '"/>' +
        '<path d="M800 ' + (y + 190) + ' q22 -34 44 0 t44 0 t44 0 t44 0" fill="none" stroke="' + corB + '" stroke-width="6" stroke-linecap="round"/><circle cx="1006" cy="' + (y + 150) + '" r="13" fill="none" stroke="' + corA + '" stroke-width="6"/>' +
        '<path d="M70 ' + (H - 300 - safe) + ' l34 -18 M70 ' + (H - 264 - safe) + ' l44 0 M70 ' + (H - 228 - safe) + ' l34 18" fill="none" stroke="' + corA + '" stroke-width="6" stroke-linecap="round"/>';
    } else if (k === 'pontos') {
      for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) d += '<circle cx="' + (868 + i * 34) + '" cy="' + (y + j * 34) + '" r="5" fill="' + corB + '"/>';
      d += '<path d="M36 ' + Math.round(H * 0.36) + ' h32 M52 ' + (Math.round(H * 0.36) - 16) + ' v32" stroke="' + corA + '" stroke-width="6" stroke-linecap="round"/><path d="M994 ' + Math.round(H * 0.5) + ' l30 18 l-30 18 z" fill="none" stroke="' + corA + '" stroke-width="5" stroke-linejoin="round"/>';
      for (var n = 0; n < 6; n++) d += '<circle cx="' + (64 + n * 28) + '" cy="' + (H - 250 - safe) + '" r="4" fill="' + corA + '"/>';
    } else if (k === 'ondas') {
      d = '<path d="M-40 ' + Math.round(H * 0.2) + ' C 300 ' + Math.round(H * 0.04) + ', 520 ' + Math.round(H * 0.38) + ', 1120 ' + Math.round(H * 0.16) + '" fill="none" stroke="' + corB + '" stroke-width="3"/>' +
        '<path d="M-40 ' + Math.round(H * 0.88) + ' C 260 ' + Math.round(H * 0.7) + ', 700 ' + Math.round(H * 1.02) + ', 1120 ' + Math.round(H * 0.8) + '" fill="none" stroke="' + corB + '" stroke-width="3"/>' +
        '<path d="M620 -40 C 760 ' + Math.round(H * 0.16) + ', 980 ' + Math.round(H * 0.1) + ', 1120 ' + Math.round(H * 0.3) + '" fill="none" stroke="' + corA + '" stroke-width="3"/>';
    }
    return d ? '<svg data-enfeite viewBox="0 0 1080 ' + H + '" preserveAspectRatio="none" style="left:0;top:0;width:100%;height:100%;pointer-events:none;opacity:.7">' + d + '</svg>' : '';
  }
  /* adesivos prontos, desenhados nas cores da marca; os enviados pelo cliente entram ao lado */
  function adesivoPronto(k, m) {
    var a = cor(m, 'coral'), b = cor(m, 'areia'), svg = '';
    if (k === 'explosao') { var pts = []; for (var i = 0; i < 32; i++) { var r = i % 2 ? 78 : 100, t = Math.PI * i / 16; pts.push((100 + r * Math.sin(t)).toFixed(1) + ',' + (100 - r * Math.cos(t)).toFixed(1)); } svg = "<polygon points='" + pts.join(' ') + "' fill='" + a + "'/><circle cx='100' cy='100' r='58' fill='none' stroke='" + b + "' stroke-width='4' stroke-dasharray='6 7'/>"; }
    if (k === 'coracao') svg = "<path d='M100 172 C 20 118 14 60 52 40 C 78 26 96 42 100 58 C 104 42 122 26 148 40 C 186 60 180 118 100 172 Z' fill='" + a + "'/><path d='M58 62 C 62 52 72 48 82 50' fill='none' stroke='" + b + "' stroke-width='8' stroke-linecap='round'/>";
    if (k === 'alerta') svg = "<path d='M100 22 L184 168 a10 10 0 0 1 -9 14 H25 a10 10 0 0 1 -9 -14 Z' fill='" + a + "' stroke='" + b + "' stroke-width='8' stroke-linejoin='round'/><rect x='92' y='76' width='16' height='52' rx='8' fill='" + b + "'/><circle cx='100' cy='148' r='10' fill='" + b + "'/>";
    return 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'>" + svg + '</svg>');
  }
  var ADESIVOS_PRONTOS = [['explosao', 'Selo de explosão'], ['coracao', 'Coração'], ['alerta', 'Alerta']];
  function adesivosDe(m) { return ADESIVOS_PRONTOS.map(function (x) { return { k: x[0], nome: x[1], src: adesivoPronto(x[0], m) }; }).concat((m.adesivos || []).map(function (x, i) { return { k: 'u' + i, nome: x.nome, src: x.src }; })); }

  /* os clientes de exemplo usam alguns tipos, para a galeria e a agenda mostrarem a variedade */
  function sTipo(k, mais) {
    var tp = TIPOS[k], o = { layout: k, tamanho: tp.tamanho || 76, peso: 700, alinhamento: tp.centro ? 'centro' : 'esquerda', cta: 'nenhum', icone: null, rodape: true, moldura: false };
    Object.keys(tp.exemplo).forEach(function (x) { o[x] = clone(tp.exemplo[x]); });
    Object.keys(mais || {}).forEach(function (x) { o[x] = mais[x]; });
    return o;
  }
  (function () {
    var tipoL = function (k) { return { id: k, nome: TIPOS[k].nome, uso: TIPOS[k].uso }; };
    MARCAS.padaria.layouts = MARCAS.padaria.layouts.concat(['oferta', 'produto', 'noticia', 'dicas'].map(tipoL));
    MARCAS.lume.layouts = MARCAS.lume.layouts.concat(['evento', 'pergunta', 'frase', 'dicas', 'video'].map(tipoL));
    POSTS.push(
      postDe('padaria', 'c07', 'Kit café da manhã', 'rascunho', 19, '10:00', sTipo('oferta', { fundo: 'preto', foto: 'cozinha', tamanho: 66, chapeu: 'Kit de sábado', titulo: 'Café da manhã\npara dois.', destaque: 'para dois.', itens: ['Pães do dia', 'Bolo caseiro', 'Café e suco', 'Frios e geleia'], preco: { de: '89,00', por: '69,90', vezes: '', nota: 'Encomende com um dia de antecedência.' }, contato: '(00) 00000-0000', legenda: 'Kit café da manhã para dois.\n\nEncomende pelo WhatsApp.' })),
      postDe('padaria', 'c08', 'Três jeitos de guardar o pão', 'ideia', 23, '09:00', sTipo('dicas', { fundo: 'areia', chapeu: 'Dica da casa', titulo: 'Três jeitos de\nguardar o pão', destaque: 'guardar o pão', itens: ['No saco de papel, por um dia', 'Fatiado no congelador', 'Nunca na geladeira'], listaEstilo: 'numero', legenda: '' })),
      postDe('lume', 's06', 'Lume responde: quantas aulas', 'rascunho', 20, '12:00', sTipo('pergunta', { fundo: 'areia', foto: 'estudio', hashtag: '#lumeresponde', titulo: 'Quantas aulas por semana\neu preciso fazer?', legenda: 'Você pergunta, o estúdio responde.' })),
      postDe('lume', 's07', 'Aula aberta de respiração', 'agendado', 19, '18:00', sTipo('evento', { fundo: 'preto', foto: 'estudio', quando: '19 de dezembro|sábado, 10h', selo: 'live', titulo: 'Aula aberta\nde respiração', destaque: 'de respiração', apoio: 'Ao vivo, no perfil do estúdio.', legenda: 'Aula aberta de respiração, ao vivo.\n\nAgende pelo WhatsApp.' })),
      postDe('lume', 's08', 'Seu corpo, no seu tempo', 'aguardando', 22, '09:00', sTipo('frase', { fundo: 'coral', lacoCor: 'areia', titulo: 'Seu corpo,\nno seu tempo.', autor: 'Studio Lume', legenda: 'Seu corpo, no seu tempo.' }))
    );
    acharSeed('s08').pedidoEm = 'hoje cedo';
  })();

  /* ---------- modelos gerados por cliente ----------
     O desenho de cada cliente é um dado, não código do motor: um pacote com o design system lido das
     referências e os modelos criados a partir delas (HTML e CSS livres, com campos). O motor só preenche
     os campos, troca a foto e encaixa o texto. Dois clientes nunca dividem um modelo.
     No protótipo o pacote é gerado na conversa e carregado por assets/marcas/<id>/pacote.js;
     no produto, é o que o serviço de leitura devolve ao fim do cadastro. */
  function modeloDe(m, s) { var ms = m.pacote.modelos; return ms.filter(function (x) { return x.id === s.modelo; })[0] || ms[0]; }
  function camposDe(mod) { return (mod.campos || []).concat(mod.opcoes || []); }
  function valorDe(mod, s, k) {
    var v = s.v && s.v[k];
    if (v !== undefined && v !== null) return v;
    var c = camposDe(mod).filter(function (x) { return x.k === k; })[0];
    return c ? (c.exemplo !== undefined ? c.exemplo : (c.padrao ? 'sim' : '')) : '';
  }
  function variacaoDe(mod, s) {
    var vs = mod.variacoes || [];
    return vs.some(function (x) { return x.k === s.variacao; }) ? s.variacao : (vs[0] ? vs[0].k : '');
  }
  function textoArte(t) { return esc(t).replace(/\{/g, '&#123;').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>'); }
  var FOTO_VAZIA = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice"><rect width="400" height="500" fill="#8E8E93"/><path d="M0 500L150 300l90 110 60-70 100 160z" fill="#75757A"/><circle cx="290" cy="170" r="34" fill="#A9A9AE"/></svg>');
  function fotoDe(m, mod, s, k) {
    var slot = (mod.fotos || []).filter(function (x) { return x.k === k; })[0] || {}, lib = m.pacote.fotos || [], tipo = slot.tipo || 'foto';
    var quer = (s.vf && s.vf[k]) || slot.exemplo;
    var f = lib.filter(function (x) { return x.k === quer; })[0] || lib.filter(function (x) { return (x.tipo || 'foto') === tipo; })[0];
    return f ? f.src : (tipo === 'recorte' ? '' : FOTO_VAZIA);
  }
  function montarModelo(tpl, ctx) {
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
  function renderModelo(m, s, opts) {
    opts = opts || {};
    var pk = m.pacote, mod = modeloDe(m, s), f = formato(s.formato), H = f.h, safe = s.formato === '9:16' ? Math.round(H * 0.14) : 0, vari = variacaoDe(mod, s);
    var ctx = {
      val: function (k) { return k === 'site' ? (m.site || '') : k === 'marca' ? m.nome : valorDe(mod, s, k); },
      foto: function (k) { return fotoDe(m, mod, s, k); },
      logo: function (k) { return (pk.logos && (pk.logos[k] || pk.logos.padrao)) || m.icone; },
      cor: function (k) { var c = pk.paleta.filter(function (x) { return x.k === k; })[0]; return c ? c.hex : '#000000'; }
    };
    var guias = opts.guias && safe ? '<div class="art-guide" style="top:' + safe + 'px"></div><div class="art-guide" style="top:' + (H - safe) + 'px"></div>' : '';
    return '<div class="art" data-pk="' + m.id + '" style="height:' + H + 'px;--H:' + H + 'px;--safe:' + safe + 'px;--m-fundo:#FFFFFF;--m-texto:#111111;--m-fonte:\'' + pk.fontes.texto + '\'">' +
      '<div class="pk pk-' + m.id + ' md-' + mod.id + (vari ? ' var-' + vari : '') + ' fmt-' + s.formato.replace(':', '') + '">' + montarModelo(mod.html, ctx) + '</div>' + guias + '</div>';
  }
  /* o texto encolhe até caber na caixa que o modelo reservou; se não couber nem no mínimo, a conferência avisa */
  function encaixar(art) {
    $$('[data-fit]', art).forEach(function (el) {
      el.style.fontSize = ''; el.removeAttribute('data-estourou');
      var cs = getComputedStyle(el), min = +el.dataset.fit || 24, fs = parseFloat(cs.fontSize) || min, n = 0;
      /* o limite é o max-height que o modelo deu ao bloco; a altura real é medida sem ele, pela soma das linhas */
      var lim = /%$/.test(cs.maxHeight) ? el.parentElement.clientHeight * parseFloat(cs.maxHeight) / 100 : parseFloat(cs.maxHeight);
      var passa = function () { var h = 0; if (!isNaN(lim)) { el.style.maxHeight = 'none'; h = el.offsetHeight; el.style.maxHeight = ''; } return (!isNaN(lim) && h > lim + 1) || el.scrollWidth > el.clientWidth + 2; };
      while (passa() && fs > min && n++ < 90) { fs = Math.max(min, fs - Math.max(1, Math.round(fs * 0.04))); el.style.fontSize = fs + 'px'; }
      if (passa()) el.setAttribute('data-estourou', '');
    });
    art.setAttribute('data-encaixado', '');
  }
  var obsArte = new MutationObserver(function (muts) {
    var novas = [];
    muts.forEach(function (mu) { for (var i = 0; i < mu.addedNodes.length; i++) { var n = mu.addedNodes[i]; if (n.nodeType !== 1) continue; if (n.matches('.art[data-pk]')) novas.push(n); else [].push.apply(novas, n.querySelectorAll('.art[data-pk]')); } });
    novas.forEach(function (a) { if (!a.hasAttribute('data-encaixado')) encaixar(a); });
  });
  obsArte.observe(document.documentElement, { childList: true, subtree: true });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { $$('.art[data-pk]').forEach(encaixar); });
  /* mede fora da tela se algum texto do post não coube */
  function estouros(m, s) {
    var caixa = document.createElement('div');
    caixa.style.cssText = 'position:fixed;left:-20000px;top:0;width:1080px;height:10px;overflow:hidden;visibility:hidden;--art-scale:1';
    caixa.innerHTML = renderModelo(m, s);
    document.body.appendChild(caixa);
    var art = caixa.firstChild; caixa.style.height = art.style.height; encaixar(art);
    var n = $$('[data-estourou]', art).map(function (el) { return el.dataset.campo || ''; });
    document.body.removeChild(caixa);
    return n;
  }
  function conferirPacote(m, s) {
    var mod = modeloDe(m, s), out = [], nomeCampo = {};
    mod.campos.forEach(function (c) {
      nomeCampo[c.k] = c.rotulo;
      var v = String(valorDe(mod, s, c.k) || ''), limpo = v.replace(/\*/g, '');
      if (c.obrigatorio && !limpo.trim()) out.push({ ok: false, aba: 'texto', t: c.rotulo + ' em branco', d: 'Este modelo precisa deste texto.' });
      if (c.tipo === 'lista') { var n = v.split('\n').filter(function (l) { return l.trim(); }).length; if (c.max) out.push({ ok: n <= c.max, aba: 'texto', t: c.rotulo, d: n + ' de ' + c.max + (n > c.max ? '. O modelo mostra só ' + c.max + '.' : ' linhas.') }); }
      else if (c.max && limpo.trim()) out.push({ ok: limpo.length <= c.max, aba: 'texto', t: c.rotulo + (limpo.length <= c.max ? ' no tamanho' : ' longo demais'), d: limpo.length + ' de ' + c.max + ' letras.' + (limpo.length > c.max ? ' Encurte para a letra não diminuir demais.' : '') });
    });
    var fora = estouros(m, s);
    out.push({ ok: !fora.length, aba: 'texto', t: 'Texto cabe no modelo', d: fora.length ? 'Não coube nem no menor tamanho: ' + fora.map(function (k) { return (nomeCampo[k] || 'um bloco').toLowerCase(); }).join(', ') + '. Encurte o texto.' : 'Todos os blocos couberam no espaço que o modelo reserva.' });
    (mod.fotos || []).forEach(function (f) {
      var lib = m.pacote.fotos || [], tem = lib.some(function (x) { return x.k === ((s.vf && s.vf[f.k]) || f.exemplo); }) || lib.some(function (x) { return (x.tipo || 'foto') === (f.tipo || 'foto'); });
      out.push({ ok: tem, aba: 'imagem', t: f.rotulo, d: tem ? 'Foto escolhida.' : f.tipo === 'recorte' ? 'Falta uma foto sem fundo. Suba um PNG transparente.' : 'Falta a foto. Suba uma ou gere no estilo do cliente.' });
    });
    out.push({ ok: true, aba: 'layout', t: 'Modelo do cliente', d: mod.nome + ', criado a partir das referências da ' + m.nome + '.' });
    return out;
  }
  function registrarPacote(p) {
    var achar = function (k) { return p.paleta.filter(function (x) { return x.k === k; })[0] || p.paleta[0]; };
    var c5 = function (k, papel) { var c = achar(k); return { hex: c.hex, nome: c.nome, papel: papel, origem: c.origem || 'Lido' }; };
    var pp = p.papeis || {};
    MARCAS[p.id] = {
      id: p.id, nome: p.nome, segmento: p.segmento || '', gerado: true, trilha: p.trilha || (CLIENTES.length % 8) + 1, iniciais: p.iniciais || p.nome.replace(/[^A-Za-zÀ-ú ]/g, '').split(/\s+/).map(function (x) { return x.charAt(0); }).join('').slice(0, 2).toUpperCase(),
      metaMes: p.metaMes || 8, versao: p.versao || 'v1', aprovadoEm: p.aprovadoEm || '12 de dez.', site: p.site || '', kit: p.id,
      icone: p.icone || selo(p.nome.charAt(0).toLowerCase(), achar(pp.primaria).hex, '#FFFFFF'), logoW: 238,
      logos: { coral: (p.logos && (p.logos.escura || p.logos.padrao)) || '', branca: (p.logos && (p.logos.clara || p.logos.padrao)) || '' },
      cores: { coral: c5(pp.primaria, 'Primária e destaque'), caqui: c5(pp.secundaria, 'Secundária'), areia: c5(pp.clara, 'Fundo claro'), preto: c5(pp.escura, 'Fundo escuro e texto'), branco: { hex: '#FFFFFF', nome: 'Branco', papel: 'Neutro', origem: 'Informado' } },
      fonte: p.fontes.titulo, fontesAlternativas: p.fontes.alternativas || [], layouts: [],
      modelos: p.referencias || [], modelosOrigem: p.origem || 'marca',
      voz: p.voz || { tom: '', frases: [] }, imagem: p.imagem || '', excecoes: [], regras: p.regras || [], pendencias: p.pendencias || [], exemplos: (p.referencias || []).length,
      canais: p.canais || ['instagram'], hashtags: p.hashtags || '', apoioPadrao: p.apoioPadrao || '', assinatura: p.assinatura || '', chamada: p.chamada || '', aprovador: p.aprovador || '',
      pacote: p
    };
    if (CLIENTES.indexOf(p.id) < 0) CLIENTES.push(p.id);
    var st = document.querySelector('style[data-pk="' + p.id + '"]') || document.createElement('style');
    st.setAttribute('data-pk', p.id); st.textContent = p.css || ''; document.head.appendChild(st);
    if (p.fontes.url && !document.querySelector('link[data-pk="' + p.id + '"]')) { var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = p.fontes.url; lk.setAttribute('data-pk', p.id); document.head.appendChild(lk); }
    (p.posts || []).forEach(function (x, i) {
      var q = postDe(p.id, p.id + '-' + i, x.nome, x.status || 'rascunho', x.dia || HOJE + 1 + i, x.hora || '09:00', { formato: x.formato || '4:5', modelo: x.modelo, variacao: x.variacao || '', v: x.v || {}, vf: x.vf || {}, legenda: x.legenda || '', hashtags: p.hashtags || '' });
      q.editado = 'hoje'; POSTS.push(q);
    });
  }
  /* um post novo de um cliente com modelos gerados parte do primeiro modelo, com o texto de exemplo dele */
  function prepararPacote(p) {
    var m = MARCAS[p.marca]; if (!m || !m.pacote) return;
    var s = p.s; if (!s.modelo || !m.pacote.modelos.some(function (x) { return x.id === s.modelo; })) { s.modelo = m.pacote.modelos[0].id; s.variacao = ''; }
    if (!s.v) s.v = {}; if (!s.vf) s.vf = {};
    if (s.formato === '3:4') s.formato = '4:5';
  }

  /* a página do cliente, quando o design system veio da leitura das referências */
  function marcaPacote(m, aba) {
    var pk = m.pacote, L = pk.leitura || {};
    var lista = function (titulo, itens) { return itens && itens.length ? '<div class="ez-card ez-card--roomy ez-stack"><p class="ez-section-label">' + titulo + '</p><div class="ez-rows">' + itens.map(function (t) { return '<div class="ez-row"><span class="ez-row-body"><span class="ez-row-title" style="white-space:normal">' + esc(t) + '</span></span></div>'; }).join('') + '</div></div>' : ''; };
    if (aba === 'cores') {
      return '<div class="grid grid--small">' + pk.paleta.map(function (c) { return '<div class="swatch-card"><div class="swatch-fill" style="background:' + c.hex + '"></div><span class="ez-dense" style="font-weight:500">' + esc(c.nome) + '</span><span class="ez-mechanical ez-tnum">' + c.hex + ' · ' + esc(c.papel || '') + '</span><span><span class="ez-tag">' + esc(c.origem || 'Lido') + '</span></span></div>'; }).join('') + '</div>' +
        '<div class="ez-card ez-card--roomy ez-stack"><p class="ez-section-label">Fontes</p><p style="font-family:\'' + pk.fontes.titulo + '\';font-size:var(--icon-object);line-height:1.1">' + esc((m.voz.frases || [])[0] || 'Seu título aqui.') + '</p><p class="ez-callout">Título: ' + esc(pk.fontes.titulo) + ' · Texto: <span style="font-family:\'' + pk.fontes.texto + '\'">' + esc(pk.fontes.texto) + '</span></p>' +
        (pk.fontes.nota ? '<p class="ez-footnote ez-secondary">' + esc(pk.fontes.nota) + '</p>' : '') + '</div>';
    }
    if (aba === 'layouts') {
      return '<div class="ez-banner" style="align-items:flex-start">' + icon('sparkle') + '<span>Estes ' + pk.modelos.length + ' modelos foram criados a partir das referências deste cliente. São só dele: nenhum outro cliente usa estes desenhos.</span></div>' +
        '<div class="grid grid--small">' + pk.modelos.map(function (x) { return '<div class="choice"><span class="choice-thumb choice-thumb--arte mini-art" aria-hidden="true" data-pk-mini="' + x.id + '"></span><span class="ez-dense" style="font-weight:500">' + esc(x.nome) + '</span><span class="ez-footnote ez-secondary">' + esc(x.uso || '') + '</span>' + (x.de ? '<span class="ez-footnote ez-secondary">A partir de: ' + esc(x.de) + '</span>' : '') + '</div>'; }).join('') + '</div>';
    }
    return lista('O que as referências têm em comum', L.comum) + lista('O que muda de uma para outra', L.varia) + lista('O que ficou de fora', L.fora) +
      '<div class="grid grid--small">' + (pk.referencias || []).map(function (x) { return '<div class="ez-stack" style="gap:var(--spacing-s)"><img class="modelo-grande" src="' + x.src + '" alt="' + esc(x.nome) + '" loading="lazy"><span class="ez-footnote ez-secondary">' + esc(x.nome) + (x.nota ? ' · ' + esc(x.nota) : '') + '</span></div>'; }).join('') + '</div>';
  }

  function renderArt(m, s, opts) {
    opts = opts || {};
    if (m.pacote) return renderModelo(m, s, opts);
    var f = formato(s.formato), W = 1080, H = f.h, sy = H / 1440;
    var safe = s.formato === '9:16' ? Math.round(H * 0.14) : 0;
    var c = textColors(m, s), t = pageText(s);
    var fonte = "'" + s.fonte + "'";
    var out = [];
    var fam = familiaDe(m, s), corForma = cor(m, s.lacoCor);
    var fundoHex = cor(m, sobreFoto(s) ? 'preto' : s.fundo);
    var foto = FOTOS[s.foto] || FOTOS.coral;
    var pos = { topo: '50% 15%', centro: '50% 40%', base: '50% 75%' }[s.enquadramento] || '50% 40%';
    var zoom = 'transform:scale(' + (s.zoom / 100) + ');transform-origin:' + pos + ';object-position:' + pos;
    var lacoKey = s.lacoCaminho === 'gancho' && s.layout === 'L3' ? 'gancho3' : s.lacoCaminho;
    var laco = s.laco ? '<svg class="art-laco" viewBox="0 0 1080 ' + H + '" preserveAspectRatio="none"><path d="' + scalePath(LACOS[lacoKey], sy) + '" fill="none" stroke="' + corForma + '" stroke-width="' + s.lacoEspessura + '" stroke-linecap="round"/></svg>' : '';
    var align = s.alinhamento === 'centro' ? 'center' : 'left';
    var titleStyle = 'font-weight:' + s.peso + ';font-size:' + s.tamanho + 'px;color:' + cor(m, c.texto) + ';text-align:' + align + (s.caixaAlta ? ';text-transform:uppercase' : '');
    var logoW = m.logoW || 238, logoTop = 100 + safe;
    var logo = function (fundoKey, left, top) { return '<img class="art-logo" alt="" src="' + logoSrc(m, s, fundoKey) + '" style="' + (s.logoPos === 'centro' ? 'left:' + ((W - logoW) / 2) + 'px' : 'left:' + left + 'px') + ';top:' + top + 'px;width:' + logoW + 'px">'; };
    var fotoSrc = foto.foto || foto.recorte, semFundo = foto.foto ? '' : ';background:' + cor(m, 'areia');
    var ac = m.acabamento || {};
    var tom = ac.foto === 'duotom' ? '<span data-tom style="position:absolute;left:0;top:0;right:0;bottom:0;background:' + cor(m, 'coral') + ';mix-blend-mode:multiply;opacity:.82"></span>' : '';
    var fotoEm = function (caixa) { return '<div style="' + caixa + ';overflow:hidden"><img alt="" src="' + fotoSrc + '" style="width:100%;height:100%;object-fit:cover;' + zoom + semFundo + '">' + tom + '</div>'; };
    var veu = function (lados) { if (s.veu === 'nenhum') return ''; var a = s.veu === 'forte' ? [0.92, 0.97] : [0.85, 0.92]; return '<div class="art-veil" style="' + lados + ';top:' + Math.round(H * 0.6) + 'px;background:linear-gradient(180deg,' + hexA(fundoHex, 0) + ' 0%,' + hexA(fundoHex, a[0]) + ' 55%,' + hexA(fundoHex, a[1]) + ' 100%)"></div>'; };

    if (TIPOS[s.layout]) {
      out = tipoArte({ m: m, s: s, H: H, safe: safe, c: c, t: t, fam: fam, fundoHex: fundoHex, corForma: corForma, titleStyle: titleStyle, logoW: logoW, fotoEm: fotoEm, tom: tom });
    } else if (s.layout === 'L1') {
      if (fam === 'bloco') {
        /* a foto em cima, um bloco chapado embaixo com o texto, e um filete na cor da marca entre os dois */
        var corte = Math.round(H * 0.66);
        out.push(fotoEm('left:0;right:0;top:0;height:' + corte + 'px'));
        if (s.laco) out.push('<div style="left:0;right:0;top:' + corte + 'px;height:16px;background:' + corForma + '"></div>');
      } else if (fam === 'moldura') {
        /* a foto dentro de uma margem, com a linha da marca por fora */
        out.push(fotoEm('left:54px;right:54px;top:54px;bottom:54px'));
        out.push(veu('left:54px;right:54px;bottom:54px'));
        if (s.laco) out.push('<div style="left:30px;right:30px;top:30px;bottom:30px;border:3px solid ' + corForma + '"></div>');
      } else if (fam === 'arco') {
        /* a foto recortada em arco, com um disco na cor da marca no pé do arco */
        var topoArco = 90 + safe, altArco = Math.round(H * 0.56);
        out.push(fotoEm('left:90px;right:90px;top:' + topoArco + 'px;height:' + altArco + 'px;border-radius:450px 450px 0 0'));
        if (s.laco) out.push('<div style="right:56px;top:' + (topoArco + altArco - 110) + 'px;width:180px;height:180px;border-radius:50%;background:' + corForma + '"></div>');
      } else {
        out.push(foto.foto ? '<img class="art-photo" alt="" src="' + foto.foto + '" style="' + zoom + '">' : '<img class="art-photo" alt="" src="' + foto.recorte + '" style="' + zoom + ';background:' + cor(m, 'areia') + '">');
        if (tom) out.push(tom.replace('<span', '<div').replace('</span>', '</div>').replace('position:absolute;', ''));
        out.push(laco);
        if (s.recorte && foto.foto) out.push('<img class="art-cutout" alt="" src="' + foto.recorte + '" style="' + zoom + '">');
        out.push(veu('left:0;right:0;bottom:0'));
        if (s.moldura) out.push('<div class="art-frame-line" style="left:54px;top:' + (54 + safe) + 'px;right:54px;bottom:' + (54 + safe) + 'px"></div>');
      }
      out.push(logo('preto', fam === 'moldura' ? 108 : 100, fam === 'moldura' ? logoTop + 8 : logoTop));
      out.push('<div style="left:' + (fam === 'moldura' ? 108 : 96) + 'px;right:' + (fam === 'moldura' ? 108 : 92) + 'px;bottom:' + (146 + safe) + 'px;display:flex;align-items:center;gap:36px">' +
        '<div class="art-title" style="' + titleStyle + ';flex:none;max-width:420px">' + titleHTML(m, t, s, c) + '</div>' +
        (s.cta !== 'nenhum' ? '<div style="flex:none">' + ctaHTML(m, s, c, 'L1') + '</div>' : '') +
        '<div class="art-sub" style="font-size:' + (s.tamanhoApoio || 33) + 'px;color:' + cor(m, c.apoio) + ';flex:1;min-width:0">' + esc(t.apoio) + '</div></div>');
    } else if (s.layout === 'L2') {
      if (!s.laco) out.push('');
      else if (fam === 'bloco') out.push('<div style="left:190px;width:700px;top:' + Math.round(H * 0.46) + 'px;bottom:0;background:' + corForma + '"></div>');
      else if (fam === 'moldura') out.push('<div style="left:40px;right:40px;top:40px;bottom:40px;border:3px solid ' + corForma + '"></div>');
      else if (fam === 'arco') out.push('<div style="left:210px;width:660px;top:' + Math.round(H * 0.42) + 'px;bottom:0;border-radius:330px 330px 0 0;background:' + corForma + '"></div>');
      else out.push(laco);
      out.push('<img class="art-cutout" alt="" src="' + foto.recorte + '" style="inset:auto;left:162px;width:756px;height:1008px;bottom:' + (-38 + Math.round(safe * 0.5)) + 'px;object-fit:cover;object-position:50% 0;transform:scale(' + (s.zoom / 100) + ');transform-origin:50% 100%">');
      out.push(logo(s.fundo, 96, 96 + safe));
      out.push('<div style="left:96px;right:96px;top:' + (196 + safe) + 'px;display:flex;flex-direction:column;gap:24px;align-items:' + (align === 'center' ? 'center' : 'flex-start') + '">' +
        '<div class="art-title" style="' + titleStyle + '">' + titleHTML(m, t, s, c) + '</div>' +
        '<div class="art-sub" style="font-size:' + (s.tamanhoApoio || 33) + 'px;max-width:700px;color:' + cor(m, c.apoio) + ';text-align:' + align + '">' + esc(t.apoio) + '</div></div>');
      if (s.cta !== 'nenhum') out.push('<div style="left:0;right:0;bottom:' + (100 + safe) + 'px;display:flex;justify-content:center">' + ctaHTML(m, s, c, 'L2') + '</div>');
    } else {
      var sobLogo = s.fundo, regua = '';
      if (!s.laco) out.push('');
      else if (fam === 'bloco') { out.push('<div style="left:0;right:0;top:0;height:' + (Math.round(H * 0.2) + safe) + 'px;background:' + corForma + '"></div>'); sobLogo = s.lacoCor; }
      else if (fam === 'moldura') { out.push('<div style="left:40px;right:40px;top:40px;bottom:40px;border:3px solid ' + corForma + '"></div>'); regua = '<div style="width:150px;height:14px;background:' + corForma + '"></div>'; }
      else if (fam === 'arco') { var raio = Math.round(H * 0.33); out.push('<div style="left:' + (1020 - raio) + 'px;top:' + (H - 40 - raio) + 'px;width:' + (raio * 2) + 'px;height:' + (raio * 2) + 'px;border-radius:50%;background:' + corForma + '"></div>'); }
      else out.push(laco);
      out.push(logo(sobLogo, 96, logoTop));
      out.push('<div style="left:96px;right:84px;top:' + Math.round(H * 0.36) + 'px;display:flex;flex-direction:column;gap:40px;align-items:' + (align === 'center' ? 'center' : 'flex-start') + '">' +
        '<div class="art-title" style="' + titleStyle + '">' + titleHTML(m, t, s, c) + '</div>' + regua +
        '<div class="art-sub" style="font-size:' + (s.tamanhoApoio || 36) + 'px;max-width:600px;color:' + cor(m, c.apoio) + ';text-align:' + align + '">' + esc(t.apoio) + '</div>' +
        (s.cta !== 'nenhum' ? '<div>' + ctaHTML(m, s, c, 'L3') + '</div>' : '') + '</div>');
      if (s.rodape) out.push('<div class="art-foot" style="left:96px;bottom:' + (96 + safe) + 'px;color:' + cor(m, c.apoio) + '">' + esc(m.site) + '</div>');
    }
    if (opts.guias && safe) { out.push('<div class="art-guide" style="top:' + safe + 'px"></div><div class="art-guide" style="top:' + (H - safe) + 'px"></div>'); }
    /* acabamento: os enfeites entram logo acima do fundo, o adesivo e a textura por cima de tudo */
    var enf = enfeiteArte(ac.enfeite, H, safe, corForma, cor(m, c.texto));
    if (enf) out.splice(1, 0, enf);
    if (s.adesivo) {
      var ad = adesivosDe(m).filter(function (x) { return x.k === s.adesivo; })[0], tamA = s.adesivoTam || 260, mg = 56, pa = s.adesivoPos || 'sd';
      if (ad) out.push('<img alt="" data-adesivo src="' + ad.src + '" style="' + (pa.charAt(1) === 'd' ? 'right:' + mg : 'left:' + mg) + 'px;' + (pa.charAt(0) === 's' ? 'top:' + (mg + safe) : 'bottom:' + (mg + safe)) + 'px;width:' + tamA + 'px;height:' + tamA + 'px;object-fit:contain;transform:rotate(' + (pa.charAt(1) === 'd' ? 8 : -8) + 'deg)">');
    }
    out.push(texturaArte(ac.textura));
    return '<div class="art"' + (ac.foto && ac.foto !== 'natural' ? ' data-tom="' + ac.foto + '"' : '') + ' style="height:' + H + 'px;--m-fundo:' + fundoHex + ';--m-texto:' + cor(m, c.texto) + ';--m-fonte:' + fonte + '">' + out.join('') + '</div>';
  }
  function fitArt(frameHost, s) {
    if (!frameHost || !frameHost.parentElement) return;
    var f = formato(s.formato), art = frameHost.querySelector('.art'); if (!art) return;
    var r = frameHost.parentElement.getBoundingClientRect();
    var pad = 32, scale = Math.min((r.width - pad * 2) / 1080, (r.height - pad * 2) / f.h);
    scale = Math.max(0.12, scale);
    frameHost.style.width = Math.round(1080 * scale) + 'px'; frameHost.style.height = Math.round(f.h * scale) + 'px';
    art.style.setProperty('--art-scale', scale);
  }

  /* ---------- conferência da arte (regras da marca) ---------- */
  function conferir(m, s) {
    if (m.pacote) return conferirPacote(m, s);
    var c = textColors(m, s), t = pageText(s), out = [];
    var bg = cor(m, c.fundo);
    var rt = contrast(cor(m, c.texto), bg), ra = contrast(cor(m, c.apoio), bg), rd = contrast(cor(m, c.destaque), bg);
    out.push({ ok: rt >= 3, aba: 'texto', t: 'Contraste do título', d: ratio(cor(m, c.texto), bg) + ':1 sobre ' + m.cores[c.fundo].nome.toLowerCase() + (s.layout === 'L1' ? ', pelo véu' : '') });
    var exc = (m.excecoes || []).filter(function (x) { return x.texto === c.destaque && x.fundo === c.fundo; })[0];
    var rdTxt = ratio(cor(m, c.destaque), bg) + ':1';
    if (rd >= 3) out.push({ ok: true, aba: 'texto', t: 'Contraste do destaque', d: rdTxt });
    else if (exc && s.tamanho >= exc.min) out.push({ ok: true, aba: 'texto', t: 'Contraste do destaque', d: rdTxt + '. Abaixo de 3:1, mas a marca aceita ' + m.cores[c.destaque].nome.toLowerCase() + ' sobre ' + m.cores[c.fundo].nome.toLowerCase() + ' em título de ' + exc.min + ' px ou mais.' });
    else if (exc) out.push({ ok: false, aba: 'texto', t: 'Contraste do destaque', d: rdTxt + '. ' + m.cores[c.destaque].nome + ' sobre ' + m.cores[c.fundo].nome.toLowerCase() + ' só vale em título de ' + exc.min + ' px ou mais. Aumente o título ou troque a cor.' });
    else out.push({ ok: false, aba: 'texto', t: 'Contraste do destaque', d: rdTxt + '. Abaixo de 3:1 o destaque some.' });
    out.push({ ok: ra >= 4.5, aba: 'texto', t: 'Contraste do apoio', d: ratio(cor(m, c.apoio), bg) + ':1' + (ra < 4.5 ? '. Texto pequeno pede 4,5:1.' : '') });
    if (s.layout === 'L1' && s.veu === 'nenhum') out.push({ ok: false, aba: 'imagem', t: 'Texto sobre a foto sem véu', d: 'O contraste depende da foto. Ligue o véu ou confira na prévia.' });
    var d = (t.destaque || '').trim();
    out.push({ ok: !d || t.titulo.indexOf(d) >= 0, aba: 'texto', t: 'Palavra em destaque', d: !d ? 'Sem destaque. A marca usa uma palavra em cor no título.' : t.titulo.indexOf(d) >= 0 ? '"' + d + '" está no título.' : '"' + d + '" não está no título.' });
    out.push({ ok: s.fonte === m.fonte, aba: 'texto', t: 'Fonte da marca', d: s.fonte === m.fonte ? s.fonte + ', a fonte da marca.' : s.fonte + ' está fora do padrão. A marca usa ' + m.fonte + '.' });
    var linhas = t.titulo.split('\n'), longest = Math.max.apply(null, linhas.map(function (l) { return l.length; }));
    var tpC = TIPOS[s.layout], maxW = s.layout === 'L1' ? 420 : tpC ? ({ lado: 520, pessoa: 888, cartao: 660 }[tpC.esqueleto] || 888) : 900, est = longest * s.tamanho * 0.56;
    out.push({ ok: est <= maxW, aba: 'texto', t: 'Título cabe no espaço', d: est <= maxW ? linhas.length + ' linhas, a maior com ' + longest + ' letras.' : 'A linha "' + linhas.filter(function (l) { return l.length === longest; })[0] + '" passa do espaço. Diminua a fonte ou quebre a linha.' });
    if (s.laco && s.lacoCor === s.fundo && s.layout !== 'L1') out.push({ ok: false, aba: 'elementos', t: (m.formaNome || 'Laço') + ' some no fundo', d: 'A forma da marca e o fundo têm a mesma cor.' });
    if (s.layout === 'L1' && s.foto === 'coral' && s.lacoCor === 'coral') out.push({ ok: false, aba: 'imagem', t: 'Roupa coral com laço coral', d: 'O laço se funde com a roupa. A marca prefere roupa areia ou preta.' });
    if (tpC) {
      var nIt = (s.itens || []).filter(Boolean).length;
      if (tpC.campos.indexOf('itens') >= 0) out.push({ ok: nIt > 0 && nIt <= 6, aba: 'texto', t: 'Lista de itens', d: !nIt ? 'A lista está vazia.' : nIt > 6 ? nIt + ' itens. Acima de 6 a arte fica apertada.' : nIt + (nIt === 1 ? ' item.' : ' itens.') });
      if (tpC.campos.indexOf('preco') >= 0) out.push({ ok: !!(s.preco && s.preco.por), aba: 'texto', t: 'Preço', d: s.preco && s.preco.por ? 'R$ ' + s.preco.por + (s.preco.de ? ', de R$ ' + s.preco.de : '') + '. Confirme o valor com o cliente.' : 'Falta o preço.' });
      if (tpC.campos.indexOf('ofertas') >= 0) { var ofs = (s.ofertas || []).filter(function (x) { return x && x.nome; }), semP = ofs.filter(function (x) { return !x.por; }).length; out.push({ ok: ofs.length > 0 && ofs.length <= 3 && !semP, aba: 'texto', t: 'Tabela de ofertas', d: !ofs.length ? 'Nenhuma oferta escrita.' : semP ? semP + (semP === 1 ? ' oferta está sem preço.' : ' ofertas estão sem preço.') : ofs.length > 3 ? 'Só cabem 3 ofertas.' : ofs.length + (ofs.length === 1 ? ' oferta. Confirme o valor com o cliente.' : ' ofertas. Confirme os valores com o cliente.') }); }
      if (tpC.campos.indexOf('programa') >= 0) { var prs = (s.programa || []).filter(function (x) { return x && x.titulo; }); out.push({ ok: prs.length > 0 && prs.length <= 4, aba: 'texto', t: 'Programação', d: !prs.length ? 'Nenhum dia escrito.' : prs.length > 4 ? 'Só cabem 4 dias numa arte. Faça um carrossel.' : prs.length + (prs.length === 1 ? ' dia.' : ' dias.') }); }
      if (tpC.fotos >= 2) out.push({ ok: !!s.foto2 && s.foto2 !== s.foto, aba: 'imagem', t: 'Fotos diferentes', d: s.foto2 && s.foto2 !== s.foto ? 'Cada espaço tem a sua foto.' : 'As fotos estão repetidas. Escolha a segunda foto.' });
      if (tpC.foto === 'recorte' || tpC.foto === 'avatar') out.push({ ok: true, aba: 'imagem', t: 'Foto recortada', d: 'Este tipo usa a pessoa ou o produto sem fundo.' });
    }
    if (s.formato === '9:16') out.push({ ok: true, t: 'Zona segura do story', d: '14% livres em cima e embaixo.' });
    out.push({ ok: true, t: 'Cores da paleta', d: 'Todas as cores vêm da paleta da marca.' });
    out.push({ ok: true, t: 'Imagem sem texto', d: 'A foto não tem letras nem logo. O texto é bloco editável.' });
    return out;
  }

  /* ---------- telas ---------- */
  var main = function () { return $('#main'); };
  function screen(head, body, eazy) {
    return '<div class="ez-screen">' + head + body + '</div>' + (eazy === false ? '' : eazyField(eazy || {}));
  }
  function header(title, mech, actions) {
    return '<header class="ez-screen-header"><div><h1>' + esc(title) + '</h1>' + (mech ? '<p class="ez-mechanical">' + mech + '</p>' : '') + '</div>' + (actions ? '<div class="ez-header-actions">' + actions + '</div>' : '') + '</header>';
  }
  function disc(act, ic, label, raised) { return '<button class="ez-icon-button' + (raised ? ' ez-icon-button--raised' : '') + '" type="button" data-act="' + act + '" aria-label="' + esc(label) + '">' + icon(ic, 'medium') + '</button>'; }

  /* o campo do Eazy, no pé de toda tela */
  function eazyField(o) {
    return '<div class="screen-foot"><form class="ez-composer" data-eazy onsubmit="return false">' +
      '<button class="ez-composer-eazy ez-composer-eazy--on" type="button" aria-label="Perguntar ao Eazy" aria-pressed="true"><img src="assets/eazy/eazy.png" alt=""></button>' +
      '<div class="ez-composer-field"><textarea rows="1" placeholder="' + esc(o.placeholder || 'Peça um post ao Eazy') + '" aria-label="Pergunta ao Eazy"></textarea></div>' +
      '<button class="ez-composer-send" type="button" aria-label="Gravar áudio">' + icon('microphone', 'navigation') + '</button></form>' +
      '<p class="ez-eazy-quota">' + USO.eazy.usados + ' de ' + USO.eazy.teto + ' pedidos ao Eazy no mês</p></div>';
  }
  function bindEazy(root, responder) {
    var form = $('[data-eazy]', root); if (!form) return;
    var ta = $('textarea', form), send = $('.ez-composer-send', form);
    function sync() { var has = ta.value.trim().length > 0; send.innerHTML = icon(has ? 'arrow-up' : 'microphone', 'navigation'); send.setAttribute('aria-label', has ? 'Enviar' : 'Gravar áudio'); }
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 96) + 'px'; sync(); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } });
    send.onclick = function () { if (ta.value.trim()) go(); else toast('Gravação de voz chega na versão real.', 'microphone'); };
    function go() {
      var q = ta.value.trim(); if (!q) return;
      ta.value = ''; ta.style.height = 'auto'; sync(); ta.disabled = true;
      form.classList.add('ez-composer--thinking');
      USO.eazy.usados++;
      setTimeout(function () {
        form.classList.remove('ez-composer--thinking'); ta.disabled = false;
        var r = responder(q);
        showEazyAnswer(form, q, r);
        var quota = form.parentElement.querySelector('.ez-eazy-quota'); if (quota) quota.textContent = USO.eazy.usados + ' de ' + USO.eazy.teto + ' pedidos ao Eazy no mês';
      }, 1100);
    }
  }
  function showEazyAnswer(form, q, r) {
    var old = $('.ez-eazy-panel', form); if (old) old.remove();
    form.classList.add('ez-composer--open');
    var p = document.createElement('div'); p.className = 'ez-eazy-panel';
    p.innerHTML = '<div class="ez-eazy-panel-head"><img class="ez-avatar ez-avatar--small ez-avatar--eazy" src="assets/eazy/eazy.png" alt=""><span class="ez-eazy-panel-question">' + esc(q) + '</span><button class="ez-icon-button ez-icon-button--small" type="button" aria-label="Fechar resposta">' + icon('x') + '</button></div>' +
      '<div class="ez-eazy-panel-body">' + esc(r.texto) + '</div>' +
      (r.propostas && r.propostas.length ? '<div class="ez-ai-actions">' + r.propostas.map(function (pr, i) { return '<button class="ez-ai-action" type="button" data-i="' + i + '">' + icon(pr.icone || 'sparkle') + esc(pr.nome) + '</button>'; }).join('') + '</div>' : '');
    form.insertBefore(p, form.firstChild);
    p.querySelector('.ez-eazy-panel-head button').onclick = function () { p.remove(); form.classList.remove('ez-composer--open'); };
    $$('.ez-ai-action', p).forEach(function (b) {
      b.onclick = function () {
        var pr = r.propostas[+b.dataset.i]; var undo = pr.run();
        b.classList.add('ez-ai-action--done'); b.disabled = true; b.innerHTML = icon('check') + esc(pr.feito || pr.nome);
        if (undo) { var u = document.createElement('button'); u.className = 'ez-ai-undo'; u.type = 'button'; u.textContent = 'Desfazer'; u.onclick = function () { undo(); u.remove(); b.disabled = false; b.classList.remove('ez-ai-action--done'); b.innerHTML = icon(pr.icone || 'sparkle') + esc(pr.nome); }; b.after(u); }
      };
    });
  }

  /* Hoje: a fila de trabalho de quem atende vários clientes */
  function oQueFazer() {
    var out = [];
    POSTS.filter(doCliente).sort(ordemTempo).forEach(function (p) {
      var falta = p.data - HOJE;
      if (p.status === 'publicado') return;
      if (atrasado(p)) out.push({ p: p, peso: 0, porque: (p.status === 'aprovado' || p.status === 'agendado' ? 'Devia ter saído ' : 'Era para ') + quando(p).replace(' · ', ' às ') + ' e não saiu.', acao: p.status === 'aprovado' || p.status === 'agendado' ? ['publicar', 'Já publiquei'] : ['editor', 'Abrir'] });
      else if (ajustePedido(p)) out.push({ p: p, peso: 1, porque: p.ajuste.de + ' pediu ajuste: "' + p.ajuste.texto + '"', acao: ['editor', 'Ajustar'] });
      else if (p.data === HOJE && p.status === 'aprovado') out.push({ p: p, peso: 2, porque: 'Sai hoje às ' + p.hora + ' e ainda não está agendado.', acao: ['agendar', 'Agendar'] });
      else if (p.status === 'rascunho' && falta <= 5) out.push({ p: p, peso: 4, porque: 'Sai ' + quando(p).replace(' · ', ' às ') + ' e ainda é rascunho.', acao: ['editor', 'Terminar'] });
      else if (p.status === 'ideia' && falta <= 6) out.push({ p: p, peso: 5, porque: 'Ideia para ' + quando(p).replace(' · ', ' às ') + ', ainda sem arte.', acao: ['editor', 'Criar a arte'] });
      else if (p.status === 'aprovado') out.push({ p: p, peso: 3, porque: 'Aprovado, falta agendar para ' + quando(p).replace(' · ', ' às ') + '.', acao: ['agendar', 'Agendar'] });
    });
    return out.sort(function (a, b) { return a.peso - b.peso || ordemTempo(a.p, b.p); });
  }
  function linhaFazer(x) {
    var p = x.p, m = MARCAS[p.marca];
    return '<div class="ez-row hoje-linha" role="button" tabindex="0" data-post="' + p.id + '"><span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span>' +
      '<span class="ez-row-context" style="white-space:normal">' + cliNome(m) + ' · ' + esc(x.porque) + '</span></span>' + statusTag(p, true) +
      '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-fazer="' + x.acao[0] + '" data-id="' + p.id + '">' + x.acao[1] + '</button></div>';
  }
  function telaHoje() {
    var vis = POSTS.filter(doCliente), fazer = oQueFazer();
    var hoje = vis.filter(function (p) { return p.data === HOJE; }).sort(ordemTempo);
    var aguard = vis.filter(function (p) { return p.status === 'aguardando'; }).sort(ordemTempo);
    var n = function (f) { return vis.filter(f).length; };
    var metrica = function (v, rotulo, alerta) { return '<div class="ez-metric-item"><span class="ez-metric-value' + (v ? '' : ' ez-metric-value--zero') + (alerta && v ? ' ag-alerta' : '') + '">' + v + '</span><span class="ez-metric-label">' + rotulo + '</span></div>'; };
    var html = header('Hoje', 'Sábado, 12 de dez. · ' + AGORA.replace(':', 'h'), disc('novo-post', 'plus', 'Novo post', true)) +
      '<div class="ez-control-row">' + clientesBar() + '</div>' +
      '<div class="ez-card"><div class="ez-metrics">' + metrica(n(atrasado), 'atrasados', true) + metrica(hoje.filter(function (p) { return p.status !== 'publicado'; }).length, 'saem hoje') +
        metrica(n(ajustePedido), 'ajustes pedidos') + metrica(aguard.length, 'esperam aprovação') + metrica(n(function (p) { return (p.status === 'ideia' || p.status === 'rascunho') && p.data >= HOJE && p.data <= HOJE + 6; }), 'para criar nesta semana') + '</div></div>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr));gap:var(--page-gap);align-items:start">' +
      '<div class="ez-stack" style="gap:var(--page-gap)">' +
        region('list-checks', 'Para fazer agora', fazer.length ? 'por urgência' : 'Nada pendente', '#/agenda', 'Abrir a agenda',
          fazer.length ? fazer.slice(0, 7).map(linhaFazer).join('') + (fazer.length > 7 ? '<p class="ez-footnote ez-secondary" style="padding:var(--spacing-s) var(--spacing)">e mais ' + (fazer.length - 7) + ' na agenda</p>' : '') : '<div class="ez-empty">' + icon('check-circle', 'display') + '<p class="ez-empty-title">Tudo em dia</p><p class="ez-empty-text">Nada atrasado, nada para ajustar e nada para criar nos próximos dias.</p></div>') +
      '</div><div class="ez-stack" style="gap:var(--page-gap)">' +
        region('clock', 'Saem hoje', hoje.length ? hoje.length + (hoje.length === 1 ? ' post' : ' posts') : 'Nenhum post hoje', '#/agenda', 'Ver a semana',
          hoje.length ? hoje.map(function (p) { return linhaAgenda(p); }).join('') : '<p class="ez-dense ez-tertiary" style="padding:var(--spacing)">Nenhum post marcado para hoje.</p>') +
        region('hourglass', 'Esperam aprovação', aguard.length ? aguard.length + (aguard.length === 1 ? ' post' : ' posts') : 'Nenhum', '#/posts', 'Ver todos',
          aguard.length ? aguard.slice(0, 5).map(function (p) {
            var m = MARCAS[p.marca];
            return '<div class="ez-row hoje-linha" role="button" tabindex="0" data-post="' + p.id + '"><span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span><span class="ez-row-context" style="white-space:normal">' + cliNome(m) + ' · pedido ' + esc(p.pedidoEm || 'hoje') + ' · sai ' + esc(quando(p)) + '</span></span>' +
              '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-fazer="cobrar" data-id="' + p.id + '">' + icon('link-simple') + 'Copiar link</button></div>';
          }).join('') : '<p class="ez-dense ez-tertiary" style="padding:var(--spacing)">Nenhum post esperando aprovação.</p>') +
      '</div></div>' +
      region('buildings', 'Clientes em dezembro', CLIENTES.length + ' clientes', '#/marcas', 'Ver marcas', CLIENTES.map(function (id) {
        var m = MARCAS[id], ps = POSTS.filter(function (p) { return p.marca === id; });
        var prontos = ps.filter(function (p) { return p.status === 'aprovado' || p.status === 'agendado' || p.status === 'publicado'; }).length;
        var prox = ps.filter(function (p) { return p.status !== 'publicado' && !atrasado(p); }).sort(ordemTempo)[0];
        var pend = ps.filter(function (p) { return atrasado(p) || ajustePedido(p); }).length, pc = Math.min(100, Math.round(prontos / m.metaMes * 100));
        return '<button class="ez-row hoje-cliente" type="button" data-ver-cliente="' + id + '"><img class="brand-mark" src="' + m.icone + '" alt=""><span class="ez-row-body"><span class="ez-row-title">' + cliNome(m) + '</span>' +
          '<span class="ez-row-context">' + (prox ? 'Próximo: ' + esc(prox.nome) + ', ' + esc(quando(prox)) : 'Nada marcado') + '</span></span>' +
          '<span class="hoje-meta"><span class="ez-mechanical ez-tnum">' + prontos + ' de ' + m.metaMes + ' prontos</span><span class="ez-progress"><span style="width:' + pc + '%"></span></span></span>' +
          (pend ? '<span class="ez-tag ez-tag--attention">' + pend + (pend === 1 ? ' pendência' : ' pendências') + '</span>' : '<span class="ez-tag">Em dia</span>') + icon('caret-right') + '</button>';
      }).join(''));
    main().innerHTML = screen(html, '', { placeholder: 'Peça um post ao Eazy: "post sobre o Apple Watch"' });
    fitMinis(main()); bindClientes(telaHoje);
    $$('[data-ver-cliente]').forEach(function (b) { b.onclick = function () { clienteAtivo = b.dataset.verCliente; agenda.visao = 'lista'; location.hash = '#/agenda'; }; });
    bindEazy(main(), responderGeral);
  }
  function region(ic, title, hint, rota, action, body) {
    return '<section class="ez-card ez-region"><div class="ez-region-head">' + icon(ic, 'large') + '<h2>' + esc(title) + '</h2><span class="ez-region-hint">' + esc(hint) + '</span><button class="ez-region-action" type="button" data-go="' + rota + '">' + esc(action) + icon('arrow-right', 'caption') + '</button></div><div class="ez-rows ez-rows--flush">' + body + '</div></section>';
  }
  function rowPost(p, meta) {
    var m = MARCAS[p.marca];
    return '<button class="ez-row" type="button" data-post="' + p.id + '"><span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span><span class="ez-row-context">' + cliNome(m) + ' · ' + esc(quando(p)) + '</span></span>' + (meta ? '<span class="ez-row-meta">' + esc(meta) + '</span>' : statusTag(p, true)) + '</button>';
  }
  function usageBlock() {
    function u(label, a, b, txt) { var pc = Math.min(100, Math.round(a / b * 100)); return '<div class="usage" style="padding:var(--spacing-s)"><div class="ez-cluster"><span class="ez-dense">' + label + '</span><span class="ez-mechanical ez-tnum">' + txt + '</span></div><div class="ez-progress' + (pc >= 80 ? ' ez-progress--near' : '') + '"><span style="width:' + pc + '%"></span></div></div>'; }
    return u('Artes criadas', USO.artes.usados, USO.artes.teto, USO.artes.usados + ' de ' + USO.artes.teto) +
      u('Pedidos ao Eazy', USO.eazy.usados, USO.eazy.teto, USO.eazy.usados + ' de ' + USO.eazy.teto) +
      '<div class="usage" style="padding:var(--spacing-s)"><div class="ez-cluster"><span class="ez-dense">Créditos de imagem no Magnific</span><span class="ez-mechanical ez-tnum">' + num(USO.creditos.saldo) + ' disponíveis</span></div></div>';
  }

  /* Posts: a galeria, de todos os clientes, com seleção para ações em lote */
  var filtroPosts = 'todos';
  var sel = { on: false, ids: [], ultimo: null };   /* ids na ordem em que foram marcados */
  function listaPosts() {
    var base = POSTS.filter(doCliente);
    return base.filter(function (p) { return filtroPosts === 'todos' || (filtroPosts === 'atrasado' ? atrasado(p) : p.status === filtroPosts); }).sort(function (a, b) { return (a.status === 'publicado') - (b.status === 'publicado') || ordemTempo(a, b); });
  }
  function limparSel() { sel.on = false; sel.ids = []; sel.ultimo = null; }
  function telaPosts() {
    var base = POSTS.filter(doCliente), lista = listaPosts();
    sel.ids = sel.ids.filter(function (id) { return lista.some(function (p) { return p.id === id; }); });
    var pills = [['todos', 'Todos'], ['atrasado', 'Atrasados'], ['ideia', 'Ideias'], ['rascunho', 'Rascunhos'], ['aguardando', 'Aguardando'], ['aprovado', 'Aprovados'], ['agendado', 'Agendados'], ['publicado', 'Publicados']];
    var conta = function (k) { return base.filter(function (p) { return k === 'todos' || (k === 'atrasado' ? atrasado(p) : p.status === k); }).length; };
    var html = header('Posts', lista.length + (lista.length === 1 ? ' post' : ' posts') + ' · ' + (clienteAtivo === 'todos' ? CLIENTES.length + ' clientes' : MARCAS[clienteAtivo].nome) + ' · os próximos primeiro',
      (sel.on ? '' : '<button class="ez-button ez-button--secondary ez-button--compact" type="button" data-act="lote-on"' + (lista.length ? '' : ' disabled') + '>' + icon('checks') + 'Selecionar</button>') +
      disc('buscar', 'magnifying-glass', 'Buscar') + disc('novo-post', 'plus', 'Novo post', true)) +
      '<div class="ez-stack" style="gap:var(--spacing-m)"><div class="ez-control-row">' + clientesBar() + '</div>' +
      '<div class="ez-control-row"><div class="ez-pills" role="group" aria-label="Situação">' + pills.map(function (p) { var c = conta(p[0]); return '<button class="ez-pill ez-pill--compact" type="button" data-filtro="' + p[0] + '" aria-pressed="' + (filtroPosts === p[0]) + '"' + (c ? '' : ' disabled') + '>' + p[1] + (p[0] !== 'todos' && c ? ' <span class="ez-tnum ez-secondary">' + c + '</span>' : '') + '</button>'; }).join('') + '</div></div></div>' +
      (sel.on ? '<div class="lote-bar ez-card ez-card--floating" id="lote-bar" role="region" aria-label="Ações em lote"></div>' : '') +
      (lista.length ? '<div class="grid' + (sel.on ? ' grid--sel' : '') + '">' + lista.map(cardPost).join('') + '</div>' :
        '<div class="ez-card"><div class="ez-empty">' + icon('image-square', 'display') + '<p class="ez-empty-title">Nenhum post neste filtro</p><p class="ez-empty-text">Troque o filtro ou crie um post novo.</p><button class="ez-button ez-button--primary ez-button--compact" type="button" data-act="novo-post">Novo post</button></div></div>');
    var rolagem = $('#main .ez-screen') ? $('#main .ez-screen').scrollTop : 0;
    main().innerHTML = screen(html, '', { placeholder: sel.on ? 'Peça ao Eazy: "agende os aprovados um por dia"' : 'Peça um post ao Eazy: "post sobre o Apple Watch"' });
    fitMinis(main()); pintarBarra();
    if (sel.on) $('#main .ez-screen').scrollTop = rolagem;
    $$('[data-filtro]').forEach(function (b) { b.onclick = function () { filtroPosts = b.dataset.filtro; telaPosts(); }; });
    bindClientes(function () { filtroPosts = 'todos'; telaPosts(); });
    bindEazy(main(), sel.on ? responderLote : responderGeral);
  }
  function cardPost(p) {
    var m = MARCAS[p.marca], marcado = sel.ids.indexOf(p.id) >= 0;
    return '<div class="ez-card ez-card--tappable post-card" role="button" tabindex="0" data-post="' + p.id + '"' + (sel.on ? ' aria-selected="' + marcado + '"' : '') + '>' +
      '<button type="button" class="ez-check ez-check--square post-check" role="checkbox" aria-checked="' + marcado + '" data-sel="' + p.id + '" aria-label="Selecionar ' + esc(p.nome) + '">' + icon('check') + '</button>' +
      (p.status === 'ideia' ? '<span class="post-thumb post-thumb--ideia">' + icon('lightbulb', 'display') + '<span class="ez-footnote ez-secondary">Ideia, ainda sem arte</span></span>' : '<span class="post-thumb mini-art" aria-hidden="true" data-mini-post="' + p.id + '"></span>') +
      '<span class="post-meta"><span class="ez-headline">' + esc(p.nome) + '</span><span class="ez-footnote ez-secondary">' + cliNome(m) + ' · ' + esc(quando(p)) + '</span>' +
      '<span class="ez-cluster">' + statusTag(p, true) + '<span class="ez-mechanical">' + esc(canaisTxt(p)) + '</span></span></span></div>';
  }
  /* marcar e desmarcar; shift marca o intervalo desde o último marcado */
  function alternarSel(id, intervalo) {
    var lista = listaPosts().map(function (p) { return p.id; });
    if (!sel.on) sel.on = true;
    if (intervalo && sel.ultimo && lista.indexOf(sel.ultimo) >= 0) {
      var a = lista.indexOf(sel.ultimo), b = lista.indexOf(id), de = Math.min(a, b), ate = Math.max(a, b);
      lista.slice(de, ate + 1).forEach(function (x) { if (sel.ids.indexOf(x) < 0) sel.ids.push(x); });
    } else {
      var i = sel.ids.indexOf(id); if (i >= 0) sel.ids.splice(i, 1); else sel.ids.push(id);
    }
    sel.ultimo = id;
    var primeiraVez = !$('#lote-bar');
    if (primeiraVez) { telaPosts(); return; }
    $$('[data-post]', main()).forEach(function (c) { var on = sel.ids.indexOf(c.dataset.post) >= 0; c.setAttribute('aria-selected', on); var k = $('.post-check', c); if (k) k.setAttribute('aria-checked', on); });
    pintarBarra();
  }
  function selecionados() { return sel.ids.map(acharPost).filter(Boolean); }
  /* o que cada ação alcança dentro da seleção */
  var LOTE = {
    enviar: { nome: 'Enviar para aprovação', icone: 'paper-plane-tilt', vale: function (p) { return p.status === 'rascunho'; }, fora: 'não eram rascunho' },
    aprovar: { nome: 'Aprovar', icone: 'check', vale: function (p) { return p.status === 'aguardando'; }, fora: 'não estavam aguardando' },
    agendar: { nome: 'Agendar', icone: 'calendar-plus', vale: function (p) { return p.status === 'aprovado'; }, fora: 'não estavam aprovados' },
    remarcar: { nome: 'Remarcar', icone: 'calendar-blank', vale: function (p) { return p.status !== 'publicado'; }, fora: 'já foram publicados' },
    links: { nome: 'Copiar links de aprovação', icone: 'link-simple', vale: function (p) { return p.status === 'aguardando'; } },
    publicar: { nome: 'Marcar como publicado', icone: 'check-circle', vale: function (p) { return p.status === 'agendado' || p.status === 'aprovado'; }, fora: 'não estavam aprovados nem agendados' },
    duplicar: { nome: 'Duplicar', icone: 'copy', vale: function (p) { return p.status !== 'ideia'; }, fora: 'são ideias sem arte' },
    apagar: { nome: 'Apagar', icone: 'trash', vale: function () { return true; } }
  };
  function alcance(k) { return selecionados().filter(LOTE[k].vale); }
  function pintarBarra() {
    var bar = $('#lote-bar'); if (!bar) return;
    var n = sel.ids.length, total = listaPosts().length;
    var btn = function (k, primario) { var c = alcance(k).length; if (!c) return ''; return '<button class="ez-button ez-button--' + (primario ? 'primary' : 'secondary') + ' ez-button--compact" type="button" data-lote="' + k + '">' + icon(LOTE[k].icone) + LOTE[k].nome + (c < n ? ' <span class="ez-tnum lote-n">' + c + '</span>' : '') + '</button>'; };
    var principal = alcance('aprovar').length ? 'aprovar' : alcance('agendar').length ? 'agendar' : alcance('enviar').length ? 'enviar' : null;
    bar.innerHTML = '<div class="ez-cluster lote-conta"><button class="ez-icon-button ez-icon-button--compact" type="button" data-act="lote-off" aria-label="Sair da seleção" title="Sair da seleção (Esc)">' + icon('x', 'medium') + '</button>' +
      '<span class="ez-dense" style="font-weight:500" aria-live="polite">' + (n ? n + (n === 1 ? ' selecionado' : ' selecionados') : 'Toque nos posts para selecionar') + '</span>' +
      (n < total ? '<button class="ez-button ez-button--quiet ez-button--small" type="button" data-act="lote-todos">Selecionar os ' + total + '</button>' : '<button class="ez-button ez-button--quiet ez-button--small" type="button" data-act="lote-nenhum">Limpar</button>') + '</div>' +
      (n ? '<div class="ez-cluster lote-acoes">' + ['enviar', 'aprovar', 'agendar'].filter(function (k) { return k !== principal; }).map(function (k) { return btn(k); }).join('') + btn('remarcar') +
        disc('lote-mais', 'dots-three', 'Mais ações em lote') + (principal ? btn(principal, true) : '') + '</div>' : '');
  }
  /* guardar e voltar o estado dos posts que o lote mexeu */
  function fotografar(ps) { return ps.map(function (p) { return { p: p, v: JSON.stringify({ status: p.status, data: p.data, hora: p.hora, ajuste: p.ajuste || null, pedidoEm: p.pedidoEm || null, respostaCliente: p.respostaCliente || null }) }; }); }
  function restaurar(foto) { foto.forEach(function (x) { var v = JSON.parse(x.v); Object.keys(v).forEach(function (k) { x.p[k] = v[k]; }); }); }
  function avisoLote(feitos, k, msg, ic, foto) {
    var fora = sel.ids.length - feitos.length;
    toast(msg + (fora > 0 && LOTE[k].fora ? ' ' + fora + (fora === 1 ? ' ficou como estava: ' : ' ficaram como estavam: ') + LOTE[k].fora + '.' : ''), ic,
      foto ? { label: 'Desfazer', run: function () { restaurar(foto); renderNav('posts'); if (location.hash === '#/posts') telaPosts(); } } : null);
  }
  function fazerLote(k) {
    var ps = alcance(k); if (!ps.length) return;
    var n = ps.length, pl = n === 1 ? '' : 's';
    if (k === 'enviar') { var f1 = fotografar(ps); ps.forEach(function (p) { p.status = 'aguardando'; p.pedidoEm = 'agora'; p.ajuste = null; p.respostaCliente = null; }); telaPosts(); renderNav('posts'); avisoLote(ps, k, n + ' post' + pl + ' enviado' + pl + ' para aprovação.', 'paper-plane-tilt', f1); }
    if (k === 'aprovar') { var f2 = fotografar(ps); ps.forEach(function (p) { p.status = 'aprovado'; }); telaPosts(); renderNav('posts'); avisoLote(ps, k, n + ' post' + pl + ' aprovado' + pl + '. Falta agendar.', 'checks', f2); }
    if (k === 'publicar') { var f3 = fotografar(ps); ps.forEach(function (p) { p.status = 'publicado'; }); telaPosts(); avisoLote(ps, k, n + ' post' + pl + ' marcado' + pl + ' como publicado' + pl + '.', 'check-circle', f3); }
    if (k === 'agendar') agendarLote(ps);
    if (k === 'remarcar') remarcarLote(ps);
    if (k === 'apagar') apagarLote(ps);
    if (k === 'duplicar') {
      var copias = ps.map(function (p, i) { var c = clone(p); c.id = 'p' + Date.now() + i; c.nome = p.nome + ' (cópia)'; c.status = 'rascunho'; c.ajuste = null; c.respostaCliente = null; c.ed = null; return c; });
      copias.forEach(function (c) { POSTS.push(c); }); sel.ids = copias.map(function (c) { return c.id; }); telaPosts();
      toast(n + ' cópia' + pl + ' criada' + pl + ' como rascunho, no mesmo dia. As cópias ficaram selecionadas para você remarcar.', 'copy', { label: 'Desfazer', run: function () { copias.forEach(function (c) { var i = POSTS.indexOf(c); if (i >= 0) POSTS.splice(i, 1); }); sel.ids = []; telaPosts(); } });
    }
    if (k === 'links') {
      var porCliente = {}; ps.forEach(function (p) { (porCliente[p.marca] = porCliente[p.marca] || []).push(p); });
      var texto = Object.keys(porCliente).map(function (id) { var m = MARCAS[id]; return m.nome + ' (' + m.aprovador + ', ' + porCliente[id].length + (porCliente[id].length === 1 ? ' post' : ' posts') + '): https://eazymidia.com/aprovar/' + m.kit; }).join('\n');
      var nomes = Object.keys(porCliente).map(function (id) { return MARCAS[id].nome; }).join(', ');
      (navigator.clipboard ? navigator.clipboard.writeText(texto) : Promise.reject()).then(function () { toast('Copiado um link por cliente: ' + nomes + '. Cada link mostra só os posts daquele cliente.', 'link-simple'); }, function () { toast('Um link por cliente: ' + nomes + '. ' + texto.replace(/\n/g, ' · '), 'link-simple'); });
    }
  }
  function maisLote(anchor) {
    var itens = ['links', 'publicar', 'duplicar'].filter(function (k) { return alcance(k).length; }).map(function (k) { var c = alcance(k).length; return { nome: LOTE[k].nome + (c < sel.ids.length ? ' (' + c + ')' : ''), icone: LOTE[k].icone, v: k }; });
    itens = itens.concat(itens.length ? ['-'] : []).concat([{ nome: 'Apagar ' + sel.ids.length + (sel.ids.length === 1 ? ' post' : ' posts'), icone: 'trash', v: 'apagar', danger: true }]);
    openMenu(anchor, itens, function (it) { fazerLote(it.v); });
  }
  /* o rol de posts numa folha de lote: cliente, nome e o dia antes e depois */
  function rolLote(ps, novo) {
    return '<div class="ez-rows lote-rol">' + ps.map(function (p) {
      var n = novo(p), m = MARCAS[p.marca];
      return '<div class="ez-row"><span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span><span class="ez-row-context">' + cliNome(m) + '</span></span>' +
        '<span class="ez-mechanical ez-tnum lote-quando">' + (n.erro ? '<span class="ag-alerta">' + esc(n.erro) + '</span>' : '<span>' + SEM3[dow(n.data)].toLowerCase() + ' ' + n.data + ' · ' + n.hora + '</span>' + (n.data !== p.data || n.hora !== p.hora ? '<span class="ez-tertiary lote-antes">era ' + SEM3[dow(p.data)].toLowerCase() + ' ' + p.data + ' · ' + p.hora + '</span>' : '')) + '</span></div>';
    }).join('') + '</div>';
  }
  function passoLote(nome, valor, k, larg) { return '<div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense ez-secondary">' + nome + '</span><span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-lp="' + k + '" data-d="-1" aria-label="Menos">' + icon('minus') + '</button><span class="stepper-value" style="min-width:' + (larg || '8rem') + '">' + valor + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-lp="' + k + '" data-d="1" aria-label="Mais">' + icon('plus') + '</button></span></div>'; }
  function passou(d, h) { return d < HOJE || (d === HOJE && hmin(h) <= hmin(AGORA)); }
  /* agendar vários: cada um no seu dia, ou um por dia a partir de uma data */
  function agendarLote(ps) {
    ps = ps.slice().sort(ordemTempo);
    var modo = 'manter', ini = Math.max(HOJE + 1, ps[0].data), hora = '09:00', pulo = 1;
    function novo(p) {
      if (modo === 'manter') return passou(p.data, p.hora) ? { erro: 'a hora já passou' } : { data: p.data, hora: p.hora };
      var d = ini + ps.indexOf(p) * pulo; return d > 31 ? { erro: 'passa de dezembro' } : passou(d, hora) ? { erro: 'a hora já passou' } : { data: d, hora: hora };
    }
    function ok() { return ps.filter(function (p) { return !novo(p).erro; }); }
    function corpo() {
      return '<div class="ez-stack"><div class="ez-field"><span class="ez-field-label">Quando sai cada um</span>' + segmented('modo', [['manter', 'No dia de cada um'], ['espalhar', 'Um a cada ' + (pulo === 1 ? 'dia' : pulo + ' dias')]], modo) + '</div>' +
        (modo === 'espalhar' ? passoLote('A partir de', SEM3[dow(ini)].toLowerCase() + ', ' + ini + ' de dez.', 'ini') + passoLote('Às', hora, 'hora') + passoLote('Intervalo', pulo === 1 ? 'todo dia' : 'a cada ' + pulo + ' dias', 'pulo') : '') +
        rolLote(ps, novo) + '<p class="ez-field-hint">Cada post sai nos canais que já tem. Com a rede conectada em Canais, sai sozinho na hora.</p></div>';
    }
    openSheet({ title: 'Agendar ' + ps.length + (ps.length === 1 ? ' post' : ' posts'), mech: 'Só os aprovados da seleção', size: 'narrow', body: corpo(),
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary" type="button" id="la-ok"></button></div>',
      onOpen: function (ov) {
        function pintar() { $('.ez-sheet-body', ov).innerHTML = corpo(); var c = ok().length, b = $('#la-ok', ov); b.disabled = !c; b.innerHTML = icon('calendar-check') + 'Agendar ' + c + (c === 1 ? ' post' : ' posts'); bind(); }
        function bind() {
          bindSegmented(ov, function (k, v) { modo = v; pintar(); });
          $$('[data-lp]', ov).forEach(function (b) { b.onclick = function () { var d = +b.dataset.d;
            if (b.dataset.lp === 'ini') ini = Math.max(HOJE, Math.min(31, ini + d));
            if (b.dataset.lp === 'hora') hora = horaDe(Math.max(6 * 60, Math.min(22 * 60, hmin(hora) + 30 * d)));
            if (b.dataset.lp === 'pulo') pulo = Math.max(1, Math.min(7, pulo + d));
            pintar(); }; });
        }
        pintar();
        $('#la-ok', ov).onclick = function () {
          var vao = ok(), foto = fotografar(vao);
          vao.forEach(function (p) { var n = novo(p); p.data = n.data; p.hora = n.hora; p.status = 'agendado'; });
          closeOverlay(); telaPosts();
          var deFora = ps.length - vao.length;
          toast(vao.length + (vao.length === 1 ? ' post agendado' : ' posts agendados') + (deFora ? '. ' + deFora + (deFora === 1 ? ' ficou de fora porque a hora já passou' : ' ficaram de fora porque a hora já passou') : '') + '.', 'calendar-check', { label: 'Desfazer', run: function () { restaurar(foto); if (location.hash === '#/posts') telaPosts(); } });
        };
      } });
  }
  /* remarcar vários: todos andam o mesmo número de dias, mantendo a hora */
  function remarcarLote(ps) {
    ps = ps.slice().sort(ordemTempo);
    var dias = 7;
    function novo(p) { var d = p.data + dias; return d > 31 ? { erro: 'passa de dezembro' } : passou(d, p.hora) ? { erro: 'cai antes de agora' } : { data: d, hora: p.hora }; }
    function ok() { return ps.filter(function (p) { return !novo(p).erro; }); }
    function corpo() {
      return '<div class="ez-stack">' + passoLote('Mover', (dias > 0 ? '+' : '') + dias + (Math.abs(dias) === 1 ? ' dia' : ' dias'), 'dias', '6rem') +
        '<div class="ez-cluster">' + [[-7, 'Uma semana antes'], [1, 'Um dia depois'], [7, 'Uma semana depois']].map(function (x) { return '<button class="ez-pill ez-pill--compact" type="button" data-ld="' + x[0] + '" aria-pressed="' + (dias === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        rolLote(ps, novo) + '<p class="ez-field-hint">A hora de cada post fica igual. Os agendados continuam agendados, no dia novo.</p></div>';
    }
    openSheet({ title: 'Remarcar ' + ps.length + (ps.length === 1 ? ' post' : ' posts'), mech: 'Todos andam juntos, na mesma distância', size: 'narrow', body: corpo(),
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary" type="button" id="lr-ok"></button></div>',
      onOpen: function (ov) {
        function pintar() { $('.ez-sheet-body', ov).innerHTML = corpo(); var c = ok().length, b = $('#lr-ok', ov); b.disabled = !c || !dias; b.innerHTML = icon('calendar-check') + 'Remarcar ' + c + (c === 1 ? ' post' : ' posts'); bind(); }
        function bind() {
          $$('[data-lp]', ov).forEach(function (b) { b.onclick = function () { dias = Math.max(-14, Math.min(19, dias + +b.dataset.d)); if (!dias) dias += +b.dataset.d; pintar(); }; });
          $$('[data-ld]', ov).forEach(function (b) { b.onclick = function () { dias = +b.dataset.ld; pintar(); }; });
        }
        pintar();
        $('#lr-ok', ov).onclick = function () {
          var vao = ok(), foto = fotografar(vao);
          vao.forEach(function (p) { p.data = novo(p).data; });
          closeOverlay(); telaPosts();
          var deFora = ps.length - vao.length;
          toast(vao.length + (vao.length === 1 ? ' post remarcado' : ' posts remarcados') + ' ' + (dias > 0 ? dias + (dias === 1 ? ' dia depois' : ' dias depois') : -dias + (dias === -1 ? ' dia antes' : ' dias antes')) + (deFora ? '. ' + deFora + ' ficou fora de dezembro ou antes de agora e não mudou' : '') + '.', 'calendar-check', { label: 'Desfazer', run: function () { restaurar(foto); if (location.hash === '#/posts') telaPosts(); } });
        };
      } });
  }
  function apagarLote(ps) {
    var publicados = ps.filter(function (p) { return p.status === 'publicado'; }).length;
    openSheet({ title: 'Apagar ' + ps.length + (ps.length === 1 ? ' post?' : ' posts?'), size: 'narrow',
      body: '<p class="ez-callout">A arte e a legenda saem do eazymidia.' + (publicados ? ' ' + publicados + (publicados === 1 ? ' deles já foi publicado e continua' : ' deles já foram publicados e continuam') + ' na rede: apagar aqui não apaga lá.' : '') + '</p>',
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--danger" type="button" id="lx-ok">' + icon('trash') + 'Apagar ' + ps.length + '</button></div>',
      onOpen: function (ov) { $('#lx-ok', ov).onclick = function () {
        var guardados = ps.map(function (p) { return { p: p, i: POSTS.indexOf(p) }; }).sort(function (a, b) { return b.i - a.i; });
        guardados.forEach(function (g) { POSTS.splice(g.i, 1); Editor.esquecer(g.p); });
        sel.ids = []; closeOverlay(); telaPosts(); renderNav('posts');
        toast('Você apagou ' + ps.length + (ps.length === 1 ? ' post.' : ' posts.'), 'trash', { label: 'Desfazer', run: function () { guardados.slice().reverse().forEach(function (g) { POSTS.splice(g.i, 0, g.p); }); renderNav('posts'); if (location.hash === '#/posts') telaPosts(); } });
      }; } });
  }
  /* o Eazy no modo de seleção fala da seleção */
  function responderLote(q) {
    var n = sel.ids.length;
    if (!n) return { texto: 'Selecione os posts primeiro. Toque nos cartões, ou use "Selecionar os ' + listaPosts().length + '".', propostas: [] };
    if (/agend|espalh|um por dia/i.test(q) && alcance('agendar').length) return { texto: 'Dos ' + n + ' selecionados, ' + alcance('agendar').length + ' estão aprovados. Posso agendar um por dia, a partir de amanhã às 9h, ou cada um no dia que já tem.', propostas: [{ nome: 'Abrir o agendamento', icone: 'calendar-plus', run: function () { fazerLote('agendar'); } }] };
    if (/link|cobr|cliente/i.test(q) && alcance('links').length) return { texto: 'Copio um link por cliente, cada um mostrando só os posts dele que esperam aprovação.', propostas: [{ nome: 'Copiar os links', icone: 'link-simple', run: function () { fazerLote('links'); } }] };
    var resumo = Object.keys(STATUS).map(function (k) { var c = selecionados().filter(function (p) { return p.status === k; }).length; return c ? c + ' ' + STATUS[k].nome.toLowerCase() : ''; }).filter(Boolean).join(', ');
    return { texto: 'Na seleção: ' + resumo + '. Diga o que fazer com eles: aprovar, agendar, remarcar ou cobrar os clientes.', propostas: [] };
  }

  /* ---------- Agenda: semana em faixas de hora, mês e lista; o cliente como cor ---------- */
  var agenda = { visao: 'semana', ini: 7, cor: 'cliente' };   /* ini: a segunda-feira da semana à vista */
  var H0 = 7, HN = 15;                                          /* das 7h às 22h */
  function doMes(d) { return d >= 1 && d <= 31; }
  function numDia(d) { return d < 1 ? 30 + d : d > 31 ? d - 31 : d; }
  function postsDoDia(d) { return POSTS.filter(function (p) { return p.data === d && doCliente(p); }).sort(ordemTempo); }
  function corStatus(p) { return atrasado(p) ? 'var(--status-aberto)' : p.status === 'aguardando' ? 'var(--status-aguardando)' : p.status === 'agendado' ? 'var(--brand)' : p.status === 'publicado' ? 'var(--text-tertiary)' : 'var(--text-secondary)'; }
  function rotuloStatus(p) { return atrasado(p) ? 'Atrasado' : ajustePedido(p) ? 'Ajuste pedido' : (STATUS[p.status].curto || STATUS[p.status].nome); }
  function iconeStatus(p) { return atrasado(p) ? 'warning' : ajustePedido(p) ? 'chat-circle' : STATUS[p.status].icone; }
  function blocoSemana(p, lane, lanes) {
    var m = MARCAS[p.marca], top = Math.max(0, (hmin(p.hora) - H0 * 60) / 60 * 48);
    var cls = 'ez-event ag-event';
    if (p.status === 'ideia') cls += ' ag-event--ideia';
    else if (agenda.cor === 'cliente') cls += ' ez-event--person' + (p.status === 'publicado' ? ' ag-event--feito' : '');
    else cls += atrasado(p) ? ' ag-event--atrasado' : p.status === 'agendado' ? ' ez-event--confirmed' : p.status === 'aguardando' ? ' ez-event--pending' : p.status === 'publicado' ? ' ag-event--feito ag-event--tinta' : '';
    return '<button type="button" class="' + cls + '" draggable="' + (p.status !== 'publicado') + '" data-post="' + p.id + '" title="' + esc(m.nome + ' · ' + p.nome + ' · ' + rotuloStatus(p)) + '" ' +
      'style="--person:' + trilha(m) + ';top:' + top + 'px;height:44px;left:calc(' + (lane / lanes * 100) + '% + 2px);right:auto;width:calc(' + (100 / lanes) + '% - 4px)">' +
      '<span class="ez-event-title"><i class="cli-dot" style="background:' + trilha(m) + '"></i> ' + esc(m.iniciais) + ' · ' + esc(p.nome) + '</span>' +
      '<span class="ez-event-time' + (atrasado(p) ? ' ag-alerta' : '') + '">' + p.hora + ' · ' + icon(iconeStatus(p), 'caption') + ' ' + rotuloStatus(p) + '</span></button>';
  }
  function semanaHTML() {
    var dias = []; for (var i = 0; i < 7; i++) dias.push(agenda.ini + i);
    var horas = ''; for (var h = 0; h < HN; h++) horas += '<span class="ez-week-hour">' + horaDe((H0 + h) * 60) + '</span>';
    var cols = dias.map(function (d) {
      if (!doMes(d)) return '<div class="ez-week-day ag-fora"></div>';
      var ps = postsDoDia(d), html = '', grupo = [], fim = -1;
      function despejar() { grupo.forEach(function (p, i) { html += blocoSemana(p, i, grupo.length); }); grupo = []; }
      ps.forEach(function (p) { var t = hmin(p.hora); if (t >= fim) despejar(); grupo.push(p); fim = Math.max(fim, t + 55); });
      despejar();
      if (d === HOJE) html += '<div class="ez-week-now" style="top:' + ((hmin(AGORA) - H0 * 60) / 60 * 48) + 'px"></div>';
      return '<div class="ez-week-day" data-col="' + d + '">' + html + '</div>';
    }).join('');
    return '<div class="ez-week ag-week" style="--days:7;--hours:' + HN + '"><div class="ez-week-head"><span></span>' + dias.map(function (d) {
        return '<div class="ez-week-day-head"><span class="ez-week-day-name">' + SEM3[dow(d)] + '</span><span class="ez-daynum' + (d === HOJE ? ' ez-daynum--today' : (d < HOJE || !doMes(d)) ? ' ez-daynum--past' : '') + '">' + numDia(d) + '</span></div>';
      }).join('') + '</div><div class="ez-week-body ag-week-body"><div>' + horas + '</div><div class="ez-week-days">' + cols + '</div></div></div>';
  }
  function mesHTML() {
    var cells = ['<div class="ez-month-cell ag-fora" aria-hidden="true"></div>'];   /* 1 de dez. é terça */
    for (var d = 1; d <= 31; d++) {
      var ps = postsDoDia(d), cls = d === HOJE ? ' ez-daynum--today' : d < HOJE ? ' ez-daynum--past' : '';
      cells.push('<div class="ez-month-cell ag-cell" role="button" tabindex="0" data-col="' + d + '"><span class="ez-daynum' + cls + '">' + d + '</span>' +
        ps.slice(0, 3).map(function (p) {
          var m = MARCAS[p.marca];
          return '<span class="ez-month-event ag-mes-ev' + (p.status === 'publicado' ? ' ag-mes-ev--feito' : '') + (p.status === 'ideia' ? ' ag-mes-ev--ideia' : '') + '" draggable="' + (p.status !== 'publicado') + '" data-post="' + p.id + '" title="' + esc(m.nome + ' · ' + p.nome + ' · ' + rotuloStatus(p)) + '">' +
            '<i style="background:' + (agenda.cor === 'cliente' ? trilha(m) : corStatus(p)) + '"></i><time' + (atrasado(p) ? ' class="ag-alerta"' : '') + '>' + p.hora + '</time><span>' + esc(m.iniciais) + ' · ' + esc(p.nome) + '</span></span>';
        }).join('') + (ps.length > 3 ? '<span class="ez-mechanical ez-secondary">+' + (ps.length - 3) + '</span>' : '') + '</div>');
    }
    while (cells.length % 7) cells.push('<div class="ez-month-cell ag-fora" aria-hidden="true"></div>');
    return '<div><div class="ez-month-weekdays">' + SEM3.map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div><div class="ez-month-grid">' + cells.join('') + '</div></div>';
  }
  function linhaAgenda(p, comDia) {
    var m = MARCAS[p.marca];
    return '<button class="ez-row ag-linha" type="button" data-post="' + p.id + '"><span class="ez-mechanical ez-tnum ag-linha-hora' + (atrasado(p) ? ' ag-alerta' : '') + '">' + (comDia ? SEM3[dow(p.data)].toLowerCase() + ' ' + p.data + ' · ' : '') + p.hora + '</span>' +
      '<span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span><span class="ez-row-context">' + cliNome(m) + ' · ' + esc(canaisTxt(p)) + ' · ' + esc(formato(p.s.formato).nome) + '</span></span>' + statusTag(p, true) + '</button>';
  }
  function listaHTML() {
    var todos = POSTS.filter(doCliente).sort(ordemTempo);
    var atras = todos.filter(atrasado), feitos = todos.filter(function (p) { return p.status === 'publicado'; });
    var html = '';
    if (atras.length) html += '<section class="ez-stack" style="gap:var(--spacing-s)"><p class="ez-section-label">Atrasados · ' + atras.length + '</p><div class="ez-rows">' + atras.map(function (p) { return linhaAgenda(p, true); }).join('') + '</div></section>';
    for (var d = HOJE; d <= 31; d++) {
      var ps = todos.filter(function (p) { return p.data === d && !atrasado(p) && p.status !== 'publicado'; });
      if (!ps.length) continue;
      html += '<section class="ez-stack" style="gap:var(--spacing-s)"><p class="ez-section-label">' + (d === HOJE ? 'Hoje · ' + SEMANA[dow(d)] : d === HOJE + 1 ? 'Amanhã · ' + SEMANA[dow(d)] : SEMANA[dow(d)].replace(/^./, function (c) { return c.toUpperCase(); })) + ', ' + d + ' de dez.</p><div class="ez-rows">' + ps.map(function (p) { return linhaAgenda(p); }).join('') + '</div></section>';
    }
    if (feitos.length) html += '<details class="ez-stack" style="gap:var(--spacing-s)"><summary class="ez-section-label ag-feitos">Já publicados em dezembro · ' + feitos.length + '</summary><div class="ez-rows">' + feitos.map(function (p) { return linhaAgenda(p, true); }).join('') + '</div></details>';
    return html || '<div class="ez-card"><div class="ez-empty">' + icon('calendar-blank', 'display') + '<p class="ez-empty-title">Nada na agenda deste cliente</p><p class="ez-empty-text">Crie um post ou peça a pauta da semana ao Eazy.</p></div></div>';
  }
  function telaAgenda() {
    var vis = POSTS.filter(doCliente), fim = agenda.ini + 6;
    var naSemana = vis.filter(function (p) { return p.data >= agenda.ini && p.data <= fim; }).length;
    var mech = agenda.visao === 'semana' ? 'Semana de ' + numDia(agenda.ini) + (agenda.ini < 1 ? ' de nov.' : '') + ' a ' + numDia(fim) + (fim > 31 ? ' de jan.' : ' de dez.') + ' · ' + naSemana + (naSemana === 1 ? ' post' : ' posts')
      : 'Dezembro de 2026 · ' + vis.length + ' posts';
    var legenda = agenda.cor === 'situacao' ? '<div class="ez-cluster ag-legenda">' + [['var(--status-aberto)', 'Atrasado'], ['var(--status-aguardando)', 'Aguardando'], ['var(--brand)', 'Agendado'], ['var(--text-tertiary)', 'Publicado'], ['var(--text-secondary)', 'Ideia, rascunho, aprovado']].map(function (l) { return '<span class="cli"><span class="cli-dot" style="background:' + l[0] + '"></span><span class="ez-footnote ez-secondary">' + l[1] + '</span></span>'; }).join('') + '</div>' : '';
    var html = header('Agenda', mech,
      (agenda.visao === 'semana' ? disc('ag-antes', 'caret-left', 'Semana anterior') + '<button class="ez-button ez-button--secondary ez-button--compact" type="button" data-act="ag-hoje">Hoje</button>' + disc('ag-depois', 'caret-right', 'Semana seguinte') : '') +
      disc('novo-post', 'plus', 'Novo post', true)) +
      '<div class="ez-control-row">' + clientesBar() + '<div class="ez-cluster">' +
      '<button class="ez-pill ez-pill--compact" type="button" data-act="ag-cor" aria-pressed="false">' + icon('palette') + 'Cor por ' + (agenda.cor === 'cliente' ? 'cliente' : 'situação') + icon('caret-down', 'caption') + '</button>' +
      segmented('visao', [['semana', 'Semana'], ['mes', 'Mês'], ['lista', 'Lista']], agenda.visao) + '</div></div>' + legenda +
      (agenda.visao === 'semana' ? semanaHTML() : agenda.visao === 'mes' ? mesHTML() : '<div class="ez-stack" style="gap:var(--section-gap);max-width:860px">' + listaHTML() + '</div>');
    main().innerHTML = screen(html, '', { placeholder: 'Peça ao Eazy: "monte a pauta da semana que vem"' });
    bindSegmented(main(), function (k, v) { agenda.visao = v; telaAgenda(); });
    bindClientes(telaAgenda);
    bindAgenda();
    bindEazy(main(), responderAgenda);
    if (agenda.visao === 'semana') { var sc = $('#main .ez-screen'); if (sc) sc.scrollTop = 0; }
  }
  var arrastando = null;
  function bindAgenda() {
    $$('[draggable="true"][data-post]').forEach(function (el) {
      el.addEventListener('dragstart', function (e) { arrastando = el.dataset.post; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', arrastando); } catch (x) {} el.classList.add('ag-arrastando'); });
      el.addEventListener('dragend', function () { arrastando = null; el.classList.remove('ag-arrastando'); $$('.ag-alvo').forEach(function (x) { x.classList.remove('ag-alvo'); }); });
    });
    $$('[data-col]').forEach(function (col) {
      var dia = +col.dataset.col, semana = col.classList.contains('ez-week-day');
      function horaNoPonto(e) { var y = e.clientY - col.getBoundingClientRect().top; return horaDe(Math.max(H0 * 60, Math.min((H0 + HN) * 60 - 30, H0 * 60 + Math.round(y / 48 * 2) * 30))); }
      col.addEventListener('dragover', function (e) { if (!arrastando) return; e.preventDefault(); col.classList.add('ag-alvo'); });
      col.addEventListener('dragleave', function () { col.classList.remove('ag-alvo'); });
      col.addEventListener('drop', function (e) {
        e.preventDefault(); col.classList.remove('ag-alvo');
        var p = acharPost(arrastando); if (!p) return;
        if (dia < HOJE) { toast('Esse dia já passou. Escolha de hoje em diante.', 'info'); return; }
        remarcar(p, dia, semana ? horaNoPonto(e) : p.hora);
      });
      /* tocar num espaço vazio: post novo ou ideia, já com o dia (e a hora, na semana) */
      col.addEventListener('click', function (e) {
        if (e.target.closest('[data-post]')) return;
        if (dia < HOJE) { toast('Esse dia já passou. Escolha de hoje em diante.', 'info'); return; }
        var hora = semana ? horaNoPonto(e) : '09:00';
        var ghost = document.createElement('span'); ghost.style.cssText = 'position:fixed;left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:1px;height:1px'; document.body.appendChild(ghost);
        openMenu(ghost, [{ label: SEMANA[dow(dia)] + ', ' + dia + ' de dez.' + (semana ? ' · ' + hora : '') }, { nome: 'Novo post', icone: 'plus', v: 'post' }, { nome: 'Anotar uma ideia', icone: 'lightbulb', v: 'ideia' }], function (it) {
          if (it.v === 'post') novoPost(dia, null, null, hora); else anotarIdeia(dia, hora);
        });
        ghost.remove();
      });
    });
  }
  function remarcar(p, dia, hora) {
    if (p.status === 'publicado') { toast('Este post já saiu. Post publicado não muda de dia.', 'info'); return; }
    if (p.data === dia && p.hora === hora) return;
    var antes = [p.data, p.hora]; p.data = dia; p.hora = hora; route();
    toast('"' + p.nome + '" foi para ' + quando(p) + '.', 'calendar-check', { label: 'Desfazer', run: function () { p.data = antes[0]; p.hora = antes[1]; route(); } });
  }
  function anotarIdeia(dia, hora) {
    var marca = clienteAtivo !== 'todos' ? clienteAtivo : 'meew';
    openSheet({
      title: 'Anotar uma ideia', mech: SEMANA[dow(dia)] + ', ' + dia + ' de dez. · ' + hora, size: 'narrow',
      body: '<div class="ez-stack"><div class="ez-field"><span class="ez-field-label">Cliente</span>' + segmented('cli', CLIENTES.map(function (id) { return [id, MARCAS[id].nome]; }), marca) + '</div>' +
        field('A ideia', '<input class="ez-input" id="id-tema" placeholder="Horário de fim de ano">', 'Fica na agenda como lembrete. A arte nasce quando você abrir no editor.') + '</div>',
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary" type="button" id="id-ok">Anotar</button></div>',
      onOpen: function (ov) {
        bindSegmented(ov, function (k, v) { marca = v; });
        var f = $('#id-tema', ov); f.focus();
        function ok() {
          var t = f.value.trim();
          if (!t) { f.setAttribute('aria-invalid', 'true'); if (!f.parentElement.querySelector('.ez-field-error')) f.insertAdjacentHTML('afterend', '<span class="ez-field-error">Escreva a ideia numa frase.</span>'); f.focus(); return; }
          var p = ideiaDe(marca, 'i' + Date.now(), t, dia, hora); POSTS.push(p); closeOverlay(); route();
          toast('Ideia anotada para ' + quando(p) + '.', 'lightbulb', { label: 'Desfazer', run: function () { POSTS.splice(POSTS.indexOf(p), 1); route(); } });
        }
        $('#id-ok', ov).onclick = ok; f.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
      }
    });
  }
  var PAUTA = { meew: ['Apple Watch no pulso', 'Busca que entende o sentido', 'Sem nuvem, sem conta'], padaria: ['Café da manhã de domingo', 'Bolo do dia', 'Bastidor da madrugada'], lume: ['Postura no trabalho', 'Alongamento de cinco minutos', 'Conheça a professora'] };
  function responderAgenda(q) {
    if (/pauta|ideia|planej|semana|m[eê]s/i.test(q)) {
      var id = clienteAtivo !== 'todos' ? clienteAtivo : 'meew', m = MARCAS[id], seg = agenda.ini + 7 > 28 ? 21 : agenda.ini + 7;
      var dias = [seg + 1, seg + 3, seg + 5].filter(doMes), temas = PAUTA[id];
      return { texto: 'Para a ' + m.nome + ', proponho ' + dias.length + ' ideias na semana de ' + seg + ' de dez.: ' + temas.slice(0, dias.length).map(function (t, i) { return '"' + t + '" (' + SEM3[dow(dias[i])].toLowerCase() + ', ' + dias[i] + ')'; }).join(', ') + '. Entram como ideia, sem arte. Você decide quais viram post.',
        propostas: [{ nome: 'Colocar as ' + dias.length + ' ideias na agenda', feito: 'Ideias na agenda', icone: 'lightbulb', run: function () {
          var novos = dias.map(function (d, i) { return ideiaDe(id, 'i' + Date.now() + i, temas[i], d, '09:00'); });
          novos.forEach(function (p) { POSTS.push(p); }); agenda.ini = seg; agenda.visao = 'semana'; telaAgenda();
          return function () { novos.forEach(function (p) { POSTS.splice(POSTS.indexOf(p), 1); }); telaAgenda(); };
        } }] };
    }
    return responderGeral(q);
  }

  /* Marcas */
  function telaMarcas() {
    var emCadastro = Object.keys(MARCAS).filter(function (k) { return MARCAS[k].rascunho; });
    var html = header('Marcas', CLIENTES.length + ' clientes · cada um com o próprio design system e a própria cor na agenda', '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-go="#/marcas/novo">' + icon('plus') + 'Cadastrar cliente</button>') +
      (emCadastro.length ? '<section class="ez-stack" style="gap:var(--spacing-s)"><p class="ez-section-label ez-secondary">Em cadastro</p><div class="ez-rows">' + emCadastro.map(function (id) {
        var m = MARCAS[id], i = 0; ETAPAS.forEach(function (e, j) { if (e[0] === m.cad.passo) i = j; });
        return '<div class="ez-row" role="button" tabindex="0" data-go="#/marcas/' + id + '/editar" style="cursor:pointer"><img class="brand-mark" src="' + m.icone + '" alt=""><span class="ez-row-body"><span class="ez-row-title">' + (m.nome.trim() ? cliNome(m) : 'Cliente sem nome') + '</span><span class="ez-row-context">Parou em ' + ETAPAS[i][1].toLowerCase() + ', etapa ' + (i + 1) + ' de ' + ETAPAS.length + ' · o design system ainda não foi aprovado</span></span>' +
          '<span class="ez-tag ez-tag--attention">Em cadastro</span><button class="ez-button ez-button--quiet ez-button--small" type="button" data-descartar="' + id + '">Descartar</button>' + icon('caret-right') + '</div>';
      }).join('') + '</div></section>' : '') +
      '<section class="ez-stack" style="gap:var(--spacing-s)">' + (emCadastro.length ? '<p class="ez-section-label ez-secondary">Com design system aprovado</p>' : '') + '<div class="ez-rows">' + CLIENTES.map(function (id) {
        var m = MARCAS[id], n = POSTS.filter(function (p) { return p.marca === id; }).length;
        return '<button class="ez-row" type="button" data-go="#/marcas/' + id + '"><img class="brand-mark" src="' + m.icone + '" alt=""><span class="ez-row-body"><span class="ez-row-title">' + cliNome(m) + '</span><span class="ez-row-context">' + esc(m.segmento || 'Sem segmento') + ' · ' + n + (n === 1 ? ' post' : ' posts') + ' em dezembro</span></span>' +
          (m.exemplo ? '<span class="ez-tag">Cliente de exemplo</span>' : '') + (m.gerado ? '<span class="ez-tag">Modelos gerados das referências</span>' : '') + '<span class="ez-row-meta">Design system ' + m.versao + '</span>' + icon('caret-right') + '</button>';
      }).join('') + '</div></section>' +
      '<div class="ez-banner" style="align-items:flex-start">' + icon('info') + '<span>O cadastro leva o material do cliente (logo, cores, modelos, fonte e voz) até um design system. Depois de aprovado, ele guia todas as artes daquele cliente. A cor ao lado do nome identifica o cliente na agenda.</span></div>';
    main().innerHTML = screen(html, '', { placeholder: 'Peça ao Eazy: "cadastre a marca a partir desta pasta"' });
    $$('[data-descartar]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var id = b.dataset.descartar, m = MARCAS[id]; delete MARCAS[id]; telaMarcas(); toast('Cadastro descartado.', 'trash', { label: 'Desfazer', run: function () { MARCAS[id] = m; if (location.hash === '#/marcas') telaMarcas(); } }); }; });
    bindEazy(main(), responderGeral);
  }
  var abaMarca = 'cores';
  function telaMarca(id) {
    var m = MARCAS[id]; if (!m) return telaMarcas();
    if (m.rascunho) { location.replace('#/marcas/' + id + '/editar'); return; }
    var abas = [['cores', 'Cores e fonte'], ['logo', 'Logo'], ['layouts', 'Layouts'], ['modelos', 'Modelos'], ['voz', 'Imagem e voz'], ['regras', 'Regras'], ['pendencias', 'Pendências']];
    if (m.pacote) { abas[2] = ['layouts', 'Modelos gerados']; abas[3] = ['modelos', 'Referências']; }
    var corpo = '';
    if (m.pacote && (abaMarca === 'cores' || abaMarca === 'layouts' || abaMarca === 'modelos')) {
      corpo = marcaPacote(m, abaMarca);
    } else if (abaMarca === 'cores') {
      corpo = '<div class="grid grid--small">' + Object.keys(m.cores).map(function (k) { var c = m.cores[k]; return '<div class="swatch-card"><div class="swatch-fill" style="background:' + c.hex + '"></div><span class="ez-dense" style="font-weight:500">' + c.nome + '</span><span class="ez-mechanical ez-tnum">' + c.hex + ' · ' + esc(c.papel) + '</span><span><span class="ez-tag">' + c.origem + '</span></span></div>'; }).join('') + '</div>' +
        '<div class="ez-card ez-card--roomy ez-stack"><p class="ez-section-label">Fonte</p><p style="font-family:\'' + m.fonte + '\';font-weight:700;font-size:var(--icon-object);line-height:1.1">' + esc(m.voz.frases[0] || 'Seu título aqui.') + '</p><p style="font-family:\'' + m.fonte + '\';font-weight:400" class="ez-callout">' + esc(m.fonte) + ' · 400, 500, 600 e 700</p><p class="ez-footnote ez-secondary">Alternativas consideradas: ' + m.fontesAlternativas.join(' e ') + '.</p></div>';
    } else if (abaMarca === 'logo') {
      corpo = '<div class="grid">' +
        '<div class="ez-stack" style="gap:var(--spacing-s)"><div class="logo-tile" style="background:' + m.cores.areia.hex + '"><img src="' + m.logos.coral + '" alt="Logo na cor da marca"></div><span class="ez-dense">' + esc(m.cores.coral.nome) + ' · fundo claro, escuro ou branco</span></div>' +
        '<div class="ez-stack" style="gap:var(--spacing-s)"><div class="logo-tile" style="background:' + m.cores.coral.hex + '"><img src="' + m.logos.branca + '" alt="Logo branca"></div><span class="ez-dense">Branca · sobre foto e sobre a cor</span>' + (m.logoBrancaDerivada ? '<span><span class="ez-tag ez-tag--attention">Derivada, falta confirmar</span></span>' : '') + '</div>' +
        '<div class="ez-stack" style="gap:var(--spacing-s)"><div class="logo-tile" style="background:' + m.cores.preto.hex + '"><img src="' + m.icone + '" alt="Ícone" style="max-height:72px"></div><span class="ez-dense">Ícone · avatar e selo</span></div></div>';
    } else if (abaMarca === 'layouts') {
      corpo = '<div class="grid grid--small">' + m.layouts.map(function (l) { return '<div class="choice">' + (l.thumb ? '<img class="choice-thumb" src="' + l.thumb + '" alt="">' : l.falta ? '<div class="choice-thumb ez-empty" style="padding:var(--spacing)">' + icon('image', 'display') + '</div>' : '<span class="choice-thumb mini-art" aria-hidden="true" data-marca-mini="' + l.id + '"></span>') + '<span class="ez-dense" style="font-weight:500">' + l.id + ' · ' + esc(l.nome) + '</span><span class="ez-footnote ez-secondary">' + esc(l.uso) + '</span>' + (l.falta ? '<span><span class="ez-tag ez-tag--attention">' + esc(l.falta) + '</span></span>' : '') + '</div>'; }).join('') + '</div>';
    } else if (abaMarca === 'modelos') {
      var ms = m.modelos || [];
      corpo = ms.length ? '<div class="ez-banner" style="align-items:flex-start">' + icon(m.modelosOrigem === 'terceiros' ? 'shield-check' : 'info') + '<span>' + (m.modelosOrigem === 'terceiros' ? 'Modelos de terceiros: deles veio só a estrutura das artes. Nenhuma cor, logo, texto ou rosto destes modelos entra nos posts.' : 'Artes da própria marca: delas vieram a estrutura e as cores.') + '</span></div>' +
        '<div class="grid grid--small">' + ms.map(function (x) { return '<div class="ez-stack" style="gap:var(--spacing-s)"><img class="modelo-grande" src="' + x.src + '" alt="' + esc(x.nome) + '" loading="lazy"><span class="ez-footnote ez-secondary">' + esc(x.nome) + '</span></div>'; }).join('') + '</div>'
        : '<div class="ez-card"><div class="ez-empty">' + icon('image-square', 'display') + '<p class="ez-empty-title">Sem modelos de referência</p><p class="ez-empty-text">As estruturas deste cliente vieram das prontas. Suba modelos para o padrão ficar mais próximo do que ele já usa.</p><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-go="#/marcas/' + id + '/editar">Editar o design system</button></div></div>';
    } else if (abaMarca === 'voz') {
      var acM = m.acabamento;
      corpo = '<div class="ez-card ez-card--roomy ez-stack"><p class="ez-section-label">Imagem</p><p class="ez-callout">' + esc(m.imagem) + '</p>' + (acM ? '<p class="ez-footnote ez-secondary">Acabamento: foto ' + FOTO_TOM[acM.foto].toLowerCase() + ' · textura ' + TEXTURA_NOME[acM.textura].toLowerCase() + ' · enfeites ' + ENFEITE_NOME[acM.enfeite].toLowerCase() + '</p>' : '') + '</div>' +
        '<div class="ez-card ez-card--roomy ez-stack"><p class="ez-section-label">Voz</p><p class="ez-callout">' + esc(m.voz.tom) + '</p></div>' +
        '<div class="ez-rows">' + m.voz.frases.map(function (f) { return '<div class="ez-row"><span class="ez-row-body"><span class="ez-row-title">' + esc(f) + '</span><span class="ez-row-context">Frase da marca · site</span></span></div>'; }).join('') + '</div>';
    } else if (abaMarca === 'regras') {
      corpo = '<div class="ez-rows">' + m.regras.map(function (r) { return '<div class="ez-row"><span class="ez-row-icon">' + icon('shield-check', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title" style="white-space:normal">' + esc(r) + '</span></span></div>'; }).join('') + '</div>' +
        '<div><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-act="nova-regra">' + icon('plus') + 'Nova regra</button></div>';
    } else {
      corpo = '<div class="ez-rows">' + m.pendencias.map(function (p, i) { return '<div class="ez-row" style="padding-left:var(--spacing-xs)"><button class="ez-check" type="button" role="checkbox" aria-checked="' + p.feito + '" aria-label="Resolver" data-pend="' + i + '">' + icon('check') + '</button><span class="ez-row-body"><span class="ez-row-title' + (p.feito ? ' ez-row-title--done' : '') + '">' + esc(p.t) + '</span>' + (p.nota ? '<span class="ez-row-context">' + esc(p.nota) + '</span>' : '') + '</span></div>'; }).join('') + '</div>';
    }
    var semPosts = !POSTS.some(function (p) { return p.marca === id; });
    var html = header(m.nome, 'Design system ' + m.versao + ' · ' + (m.pacote && m.pacote.lidoEm ? 'lido em ' + m.pacote.lidoEm + ', aguarda a sua aprovação' : 'aprovado em ' + m.aprovadoEm) + ' · ' + (m.pacote ? m.modelos.length + ' referências lidas · ' + m.pacote.modelos.length + ' modelos gerados' : (m.modelos ? m.modelos.length + (m.modelos.length === 1 ? ' modelo' : ' modelos') : m.exemplos + ' peças lidas') + ' · família ' + (m.formaNome || 'Laço')) + (m.provaResumo ? ' · prova: ' + m.provaResumo.dentro + ' de ' + m.provaResumo.total + ' dentro do padrão' : ''),
      (m.pacote ? '' : '<button class="ez-button ez-button--secondary ez-button--compact" type="button" data-go="#/marcas/' + id + '/editar">' + icon('pencil-simple') + 'Editar o design system</button>') + '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-novo-da-marca="' + id + '">' + icon('plus') + 'Novo post</button>') +
      (semPosts ? '<div class="ez-banner">' + icon('check-circle') + '<span class="ez-grow">Design system aprovado. Este cliente ainda não tem posts.</span><button class="ez-button ez-button--secondary ez-button--small" type="button" data-novo-da-marca="' + id + '">Criar o primeiro post</button></div>' : '') +
      '<div class="ez-tabs" role="tablist">' + abas.map(function (a) { return '<button class="ez-tab" type="button" role="tab" data-aba="' + a[0] + '" aria-selected="' + (abaMarca === a[0]) + '">' + a[1] + (a[0] === 'pendencias' ? ' <span class="ez-pip">' + m.pendencias.filter(function (p) { return !p.feito; }).length + '</span>' : '') + '</button>'; }).join('') + '</div>' + corpo;
    main().innerHTML = screen(html, '', { placeholder: 'Peça ao Eazy: "o título da meew é sempre em minúscula"' });
    $$('[data-aba]').forEach(function (b) { b.onclick = function () { abaMarca = b.dataset.aba; telaMarca(id); }; });
    $$('[data-novo-da-marca]').forEach(function (b) { b.onclick = function () { novoPost(null, null, null, null, id); }; });
    $$('[data-marca-mini]').forEach(function (box) {
      var L = box.dataset.marcaMini, sm = post('x', 'x', 'rascunho', 1, 'x', sExemplo(m, { layout: L, fundo: L === 'L1' ? 'preto' : 'areia', titulo: 'Seu título\naqui.', destaque: 'aqui.', apoio: m.apoioPadrao || '', tamanho: L === 'L3' ? 110 : 84, foto: L === 'L2' ? 'estudio' : 'cozinha', cta: L === 'L2' ? 'pilula' : L === 'L1' ? 'circulo' : 'seta', icone: L === 'L1' ? 'arrow-right' : null, alinhamento: L === 'L2' ? 'centro' : 'esquerda', logoPos: L === 'L2' ? 'centro' : 'esquerda', lacoCaminho: L === 'L2' ? 'volta' : L === 'L1' ? 'gancho' : 'faixa', lacoEspessura: L === 'L3' ? 240 : 170, moldura: L === 'L1', rodape: L === 'L3' })).s;
      var f = formato(sm.formato), sc = Math.min(box.clientWidth / 1080, box.clientHeight / f.h);
      box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(m, sm) + '</span>';
    });
    $$('[data-pk-mini]').forEach(function (box) {
      var sm = { formato: '4:5', modelo: box.dataset.pkMini, v: {}, vf: {} }, sc = Math.min(box.clientWidth / 1080, box.clientHeight / 1350);
      box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(1350 * sc) + 'px;--art-scale:' + sc + '">' + renderArt(m, sm) + '</span>';
    });
    $$('[data-pend]').forEach(function (b) { b.onclick = function () { var p = m.pendencias[+b.dataset.pend]; p.feito = !p.feito; telaMarca(id); if (p.feito) toast('Pendência resolvida.'); }; });
    bindEazy(main(), responderGeral);
  }

  /* Biblioteca */
  var filtroBib = 'todas';
  function telaBiblioteca() {
    var itens = [];
    Object.keys(FOTOS).forEach(function (k) { var f = FOTOS[k]; if (f.foto) itens.push({ src: f.foto, nome: f.nome, tipo: 'gerada', meta: 'Gerada no Magnific · 180 créditos' }); itens.push({ src: f.recorte, nome: f.nome + ', recorte', tipo: 'recorte', meta: 'Fundo removido · 3 créditos' }); });
    itens.push({ src: MARCAS.meew.icone, nome: 'Ícone da meew', tipo: 'marca', meta: 'Arquivo da marca' });
    var vis = itens.filter(function (i) { return filtroBib === 'todas' || i.tipo === filtroBib; });
    var html = header('Biblioteca', itens.length + ' arquivos · meew', '<button class="ez-button ez-button--secondary ez-button--compact" type="button" data-act="subir">' + icon('upload-simple') + 'Subir arquivos</button>' + disc('gerar-imagem', 'sparkle', 'Gerar imagem', true)) +
      '<div class="ez-control-row"><div class="ez-pills">' + [['todas', 'Todas'], ['gerada', 'Geradas'], ['recorte', 'Recortes'], ['marca', 'Da marca']].map(function (p) { return '<button class="ez-pill ez-pill--compact" type="button" data-fb="' + p[0] + '" aria-pressed="' + (filtroBib === p[0]) + '">' + p[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="grid grid--small">' + vis.map(function (i) { return '<div class="ez-card ez-stack" style="gap:var(--spacing-s)"><img class="choice-thumb" src="' + i.src + '" alt="" loading="lazy" style="background:var(--surface-raised)"><span class="ez-dense" style="font-weight:500">' + esc(i.nome) + '</span><span class="ez-footnote ez-secondary">' + esc(i.meta) + '</span></div>'; }).join('') + '</div>';
    main().innerHTML = screen(html, '', { placeholder: 'Peça ao Eazy: "gere uma foto de alguém falando com o relógio"' });
    $$('[data-fb]').forEach(function (b) { b.onclick = function () { filtroBib = b.dataset.fb; telaBiblioteca(); }; });
    bindEazy(main(), responderGeral);
  }

  /* ---------- editor: seção própria, em etapas ---------- */
  var PASSOS = [['comeco', 'Começo'], ['layout', 'Layout'], ['texto', 'Texto'], ['imagem', 'Imagem'], ['elementos', 'Elementos'], ['legenda', 'Legenda'], ['revisar', 'Revisar']];
  function passoIdx(id) { for (var i = 0; i < PASSOS.length; i++) if (PASSOS[i][0] === id) return i; return 0; }
  /* o Eazy escreve o primeiro texto a partir do assunto (simulado) */
  function escrever(p, tema) {
    var m = MARCAS[p.marca], limpo = tema.replace(/[.!?]$/, '').trim(), palavras = limpo.split(/\s+/), meio = Math.ceil(palavras.length / 2);
    var cap = function (t) { return t.replace(/^\S/, function (c) { return c.toUpperCase(); }); };
    var fim = palavras.slice(meio).join(' ');
    p.s.titulo = cap(palavras.slice(0, meio).join(' ')) + (fim ? '\n' + fim + '.' : '.');
    p.s.destaque = fim ? fim + '.' : '';
    p.s.apoio = m.apoioPadrao;
    p.s.legenda = cap(limpo) + '.\n\n' + m.apoioPadrao + '\n\n' + m.assinatura;
    if (m.pacote) { prepararPacote(p); p.s.v.titulo = cap(limpo) + '.'; }
    p.nome = cap(limpo); p.tema = tema;
  }

  var Editor = (function () {
    var cur = null, hist = [], fut = [], ro = null;
    function active() { return location.hash.indexOf('#/editor') === 0; }
    function passo() { return cur.ed.passo; }
    function snapshot() { hist.push(JSON.stringify(cur.s)); if (hist.length > 60) hist.shift(); fut = []; }
    function undo() { if (!hist.length) { toast('Nada para desfazer.', 'info'); return; } fut.push(JSON.stringify(cur.s)); cur.s = JSON.parse(hist.pop()); render(); }
    function redo() { if (!fut.length) { toast('Nada para refazer.', 'info'); return; } hist.push(JSON.stringify(cur.s)); cur.s = JSON.parse(fut.pop()); render(); }
    function mexeu() {
      if (cur.status !== 'aprovado' && cur.status !== 'agendado') return;
      var antes = cur.status; cur.status = 'rascunho'; paintHead(); renderNav('editor');
      toast('O post voltou para rascunho. Mudou depois de ' + (antes === 'agendado' ? 'agendado' : 'aprovado') + ', então precisa de outra aprovação.', 'info');
    }
    function set(k, v, noSnap) { if (!noSnap) snapshot(); cur.s[k] = v; mexeu(); paint(); }

    /* abrir um post que já existe: todas as etapas ficam livres e ele abre na revisão */
    function open(id) {
      var p = POSTS.filter(function (x) { return x.id === id; })[0];
      if (!p) { location.hash = '#/editor'; return; }
      if (!cur || cur.id !== id) { hist = []; fut = []; }
      if (p.status === 'ideia') { p.status = 'rascunho'; p.ed = { passo: 'layout', vistos: { comeco: true, layout: true } }; renderNav('editor'); toast('A ideia virou rascunho. Escolha o layout e siga as etapas.', 'lightbulb'); }
      if (!p.ed) { p.ed = { passo: ajustePedido(p) ? 'texto' : 'revisar', vistos: {} }; PASSOS.forEach(function (x) { p.ed.vistos[x[0]] = true; }); }
      cur = p; render();
    }
    /* post novo: ainda não entra em Posts; entra ao sair do Começo */
    function novo(o) {
      o = o || {};
      var p = postDe(o.marca || 'meew', 'p' + Date.now(), 'Novo post', 'rascunho', o.dia || HOJE + 1, o.hora || '09:00', {
        layout: 'L3', fundo: 'preto', titulo: 'Seu título\naqui.', destaque: 'aqui.', apoio: 'Uma frase curta de apoio.', peso: 700, tamanho: 110,
        lacoEspessura: 260, cta: 'seta', icone: null, moldura: false, rodape: true, legenda: '' });
      p.thumb = null; p.novo = true; p.tema = ''; prepararPacote(p); p.ed = { passo: 'comeco', vistos: { comeco: true } };
      hist = []; fut = []; cur = p;
      if (o.tema) { escrever(p, o.tema); if (o.layout) aplicarLayout(p.s, o.layout); salvar(); p.ed.passo = 'layout'; p.ed.vistos.layout = true; }
    }
    function mostrar() {
      if (!cur) novo();
      if (!cur.novo && location.hash !== '#/editor/' + cur.id) { history.replaceState(null, '', '#/editor/' + cur.id); }
      render();
    }
    function salvar() {
      if (!cur.novo) return;
      if (cur.tema && cur.s.titulo === 'Seu título\naqui.') escrever(cur, cur.tema);
      cur.novo = false; POSTS.unshift(cur); USO.artes.usados++;
      history.replaceState(null, '', '#/editor/' + cur.id);
      renderNav('editor');
      toast('Rascunho criado. Ele já aparece em Posts.', 'check-circle');
    }
    function esquecer(p) { if (cur === p) cur = null; }

    function irPara(id) {
      if (cur.novo && id !== 'comeco') { salvar(); paintArt(); }
      cur.ed.passo = id; cur.ed.vistos[id] = true;
      $$('[data-passo]').forEach(function (x) { x.outerHTML = passoTab(x.dataset.passo); });
      bindPassos(); paintHead();
      renderRail(); var r = $('#rail'); if (r) r.scrollTop = 0;
    }
    function proximo() { var i = passoIdx(passo()); if (i < PASSOS.length - 1) irPara(PASSOS[i + 1][0]); }
    function anterior() { var i = passoIdx(passo()); if (i > 0) irPara(PASSOS[i - 1][0]); }

    function headHTML() {
      var p = cur, s = p.s, m = MARCAS[p.marca];
      var mech = p.novo ? 'Ainda não salvo · entra em Posts ao seguir para o Layout' :
        esc(formato(s.formato).nome) + (s.carrossel ? ' · carrossel de ' + s.paginas.length : '') + ' · ' + esc(quando(p)) + ' · ' + esc(canaisTxt(p)) + ' · <span data-salvo>salvo agora</span>';
      return '<header class="ez-screen-header"><div><h1>' + esc(p.novo ? 'Novo post' : p.nome) + '</h1><p class="ez-mechanical">' + cliNome(m) + ' · ' + mech + '</p></div><div class="ez-header-actions">' +
        (p.novo ? '' : '<span style="align-self:center">' + statusTag(p) + '</span>' + disc('mais-post', 'dots-three', 'Mais ações')) +
        '<button class="ez-button ez-button--secondary ez-button--compact" type="button" data-act="abrir-post">' + icon('folder') + 'Abrir post</button>' +
        '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-act="novo-post">' + icon('plus') + 'Novo post</button></div></header>';
    }
    function paintHead() { var h = $('#ed-head'); if (h) h.innerHTML = headHTML(); }
    function passoTab(id) {
      var i = passoIdx(id), atual = passo() === id, feito = cur.ed.vistos[id] && !atual;
      return '<button class="ez-tab step" type="button" role="tab" data-passo="' + id + '" aria-selected="' + atual + '"' + (atual ? ' aria-current="step"' : '') + '>' +
        '<span class="step-n' + (atual ? ' step-n--on' : feito ? ' step-n--done' : '') + '">' + (feito ? icon('check', 'caption') : (i + 1)) + '</span>' + nomePasso(i) + '</button>';
    }
    function bindPassos() { $$('[data-passo]').forEach(function (b) { b.onclick = function () { irPara(b.dataset.passo); }; }); }

    function render() {
      var html = '<div class="ez-screen" style="padding-bottom:0;flex:none;gap:var(--spacing)"><div id="ed-head">' + headHTML() + '</div>' +
        '<div class="ez-tabs steps" role="tablist" aria-label="Etapas do post">' + PASSOS.map(function (x) { return passoTab(x[0]); }).join('') + '</div></div>' +
        '<div class="editor"><div class="editor-stage">' +
        '<div class="editor-canvas"><div class="art-frame" id="art-host"></div></div>' +
        '<div class="ez-control-row"><div class="ez-cluster">' + toolBtn('desfazer', 'arrow-bend-up-left', 'Desfazer (⌘Z)', !hist.length) + toolBtn('refazer', 'arrow-clockwise', 'Refazer (⌘⇧Z)', !fut.length) +
        (cur.s.carrossel ? pagesStrip(cur.s) : '') + '</div><span id="conf-slot">' + confBtn() + '</span></div>' +
        '</div><aside class="editor-rail" aria-label="Etapa do post"><div class="rail-body" id="rail"></div><div class="rail-foot" id="rail-foot"></div></aside></div>' +
        eazyField({ placeholder: 'Peça um ajuste ao Eazy: "título mais curto", "troque a foto"' });
      main().innerHTML = html;
      paintArt(); renderRail();
      bindPassos();
      $$('[data-pg]').forEach(function (b) { b.onclick = function () { cur.s.pagina = +b.dataset.pg; render(); }; });
      bindEazy(main(), responderEditor);
      if (ro) ro.disconnect();
      ro = new ResizeObserver(function () { fitArt($('#art-host'), cur.s); });
      ro.observe($('.editor-canvas'));
    }
    function toolBtn(act, ic, label, off) { return '<button class="ez-icon-button" type="button" data-act="' + act + '" aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (off ? ' disabled' : '') + '>' + icon(ic, 'medium') + '</button>'; }
    function falhas() { return conferir(MARCAS[cur.marca], cur.s).filter(function (c) { return !c.ok; }); }
    function confBtn() {
      var n = falhas().length;
      return '<button class="ez-button ez-button--quiet ez-button--small" type="button" data-act="ver-conferencia">' +
        '<span class="conf-mark' + (n ? ' conf-mark--warn' : '') + '">' + icon(n ? 'warning' : 'check-circle') + '</span>' +
        (n ? n + (n === 1 ? ' ponto pede atenção' : ' pontos pedem atenção') : 'Dentro do padrão da ' + esc(MARCAS[cur.marca].nome)) + '</button>';
    }
    function pagesStrip(s) {
      return '<div class="ez-cluster" style="flex:none">' + s.paginas.map(function (pg, i) {
        return '<button class="ez-pill ez-pill--compact" type="button" data-pg="' + i + '" aria-pressed="' + (s.pagina === i) + '">' + (i + 1) + '</button>';
      }).join('') + '<button class="ez-icon-button ez-icon-button--compact" type="button" data-act="add-pg" aria-label="Nova tela">' + icon('plus') + '</button>' +
        (s.paginas.length > 1 ? '<button class="ez-icon-button ez-icon-button--compact" type="button" data-act="del-pg" aria-label="Apagar esta tela">' + icon('trash') + '</button>' : '') +
        '<span class="ez-mechanical" title="A primeira tela prende, a última chama">Tela ' + (s.pagina + 1) + ' de ' + s.paginas.length + '</span></div>';
    }
    function paintArt() { var host = $('#art-host'); if (!host) return; host.innerHTML = renderArt(MARCAS[cur.marca], cur.s, { guias: true }); fitArt(host, cur.s); }
    function paint() {
      paintArt();
      var sv = $('[data-salvo]'); if (sv) sv.textContent = 'salvo agora';
      var slot = $('#conf-slot'); if (slot) slot.innerHTML = confBtn();
      var u = $('[data-act="desfazer"]'), r = $('[data-act="refazer"]');
      if (u) u.disabled = !hist.length; if (r) r.disabled = !fut.length;
      if (passo() === 'revisar') renderRail();
    }

    /* o rodapé da etapa: voltar e seguir; na revisão, a ação do status */
    function footHTML() {
      var i = passoIdx(passo()), p = cur;
      var voltar = i > 0 ? '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-act="passo-anterior">' + icon('caret-left') + nomePasso(i - 1) + '</button>' : '<span></span>';
      if (i < PASSOS.length - 1) return voltar + '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-act="passo-proximo">Seguir para ' + nomePasso(i + 1).toLowerCase() + icon('caret-right') + '</button>';
      var acao = {
        rascunho: '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-status="enviar" data-id="' + p.id + '">' + icon('paper-plane-tilt') + 'Enviar para aprovação</button>',
        aguardando: '<span class="ez-cluster"><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-status="ajuste" data-id="' + p.id + '">Pedir ajuste</button><button class="ez-button ez-button--primary ez-button--compact" type="button" data-status="aprovar" data-id="' + p.id + '">' + icon('check') + 'Aprovar</button></span>',
        aprovado: '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-status="agendar" data-id="' + p.id + '">' + icon('calendar-plus') + 'Agendar</button>',
        agendado: '<span class="ez-cluster"><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-status="agendar" data-id="' + p.id + '">Remarcar</button><button class="ez-button ez-button--primary ez-button--compact" type="button" data-status="publicar" data-id="' + p.id + '">' + icon('check') + 'Marcar como publicado</button></span>',
        publicado: '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-act="exportar">' + icon('download-simple') + 'Exportar</button>'
      }[p.status];
      return voltar + acao;
    }

    function renderRail() {
      var s = cur.s, m = MARCAS[cur.marca], t = pageText(s), html = '', ps = passo();
      var palette = function (name, value, keys, allowAuto) {
        return '<div class="swatches" role="radiogroup" data-pal="' + name + '">' + (allowAuto ? '<button class="ez-pill ez-pill--tiny" type="button" data-v="auto" aria-pressed="' + (value === 'auto') + '">Auto</button>' : '') +
          keys.map(function (k) { return '<button class="swatch" type="button" role="radio" aria-label="' + m.cores[k].nome + '" title="' + m.cores[k].nome + '" data-v="' + k + '" aria-checked="' + (value === k) + '" style="background:' + m.cores[k].hex + '"></button>'; }).join('') + '</div>';
      };
      var linha = function (label, control) { return '<div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense ez-secondary">' + label + '</span>' + control + '</div>'; };
      if (m.pacote && ps !== 'comeco' && ps !== 'legenda') {
        html = railPacote(ps, s, m);
      } else if (ps === 'comeco') {
        html = sec('Cliente', '<button type="button" class="ez-select ez-input--compact" data-act="escolher-marca"><span class="ez-grow">' + cliNome(m) + '</span>' + icon('caret-down') + '</button><span class="ez-field-hint">As cores, a fonte, os layouts e a voz vêm do design system deste cliente.</span>') +
          sec('Sobre o que é o post', '<input class="ez-input ez-input--compact" data-tema value="' + esc(cur.tema || '') + '" placeholder="Captura pelo Apple Watch">' +
            '<span class="ez-field-hint">O Eazy escreve o título, o apoio e a legenda na voz da ' + esc(m.nome) + '. Deixe em branco para escrever você.</span>' +
            '<div><button class="ez-button ez-button--secondary ez-button--small" type="button" data-act="escrever">' + icon('sparkle') + 'Escrever com o Eazy</button></div>') +
          sec('Formato', '<div class="ez-pills" role="group" aria-label="Formato">' + FORMATOS.map(function (f) { return '<button class="ez-pill ez-pill--compact" type="button" data-fmt="' + f.id + '" aria-pressed="' + (s.formato === f.id) + '"' + (s.carrossel && f.id === '9:16' ? ' disabled' : '') + '>' + f.nome + '</button>'; }).join('') + '</div>' +
            '<div class="ez-card ez-card--grouped" style="padding:0">' + setting('Carrossel', s.formato === '9:16' ? 'O story não tem carrossel.' : 'Várias telas no mesmo post.', '<button class="ez-switch" type="button" role="switch" data-carrossel aria-checked="' + !!s.carrossel + '"' + (s.formato === '9:16' ? ' disabled' : '') + '></button>') + '</div>') +
          sec('Publicação', linha('Dia', '<span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-dia="-1" aria-label="Dia anterior">' + icon('minus') + '</button><span class="stepper-value" style="min-width:7rem">' + SEM3[dow(cur.data)].toLowerCase() + ', ' + cur.data + ' de dez.</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-dia="1" aria-label="Dia seguinte">' + icon('plus') + '</button></span>') +
            linha('Hora', '<span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-hora="-1" aria-label="Meia hora antes">' + icon('minus') + '</button><span class="stepper-value" style="min-width:7rem">' + cur.hora + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-hora="1" aria-label="Meia hora depois">' + icon('plus') + '</button></span>') +
            '<span class="ez-field-label">Canais</span><div class="ez-pills">' + Object.keys(CANAIS).map(function (c) { return '<button class="ez-pill ez-pill--compact" type="button" data-canal="' + c + '" aria-pressed="' + (cur.canais.indexOf(c) >= 0) + '">' + CANAIS[c] + '</button>'; }).join('') + '</div>');
      } else if (ps === 'layout') {
        var prontos = m.layouts.filter(function (l) { return !l.falta; }), faltam = m.layouts.filter(function (l) { return l.falta; });
        html = sec('Layout da marca', '<div class="choices">' + prontos.map(function (l) {
          return '<button class="choice" type="button" data-layout="' + l.id + '" aria-checked="' + (s.layout === l.id) + '"><span class="choice-thumb mini-art" aria-hidden="true" data-layout-mini="' + l.id + '"></span>' +
            '<span class="ez-footnote" style="font-weight:500">' + (TIPOS[l.id] ? '' : l.id + ' · ') + esc(l.nome) + '</span></button>';
        }).join('') + '</div>' +
          (faltam.length ? '<p class="ez-field-hint">' + faltam.length + (faltam.length === 1 ? ' layout espera' : ' layouts esperam') + ' material da marca: ' + faltam.map(function (l) { return esc(l.nome.toLowerCase()); }).join(' e ') + '. <a class="ez-link" href="#/marcas/' + cur.marca + '" data-act="ver-pendencias">Ver pendências</a></p>' : '')) +
          (s.layout !== 'L1' ? sec('Fundo', palette('fundo', s.fundo, ['areia', 'preto', 'coral'])) : '');
      } else if (ps === 'texto') {
        var apoioPadrao = s.layout === 'L3' ? 36 : 33;
        html = sec(s.carrossel ? 'Texto da tela ' + (s.pagina + 1) : 'Texto na arte',
          field('Título', '<textarea class="ez-input" data-txt="titulo" rows="3">' + esc(t.titulo) + '</textarea>', 'Quebre a linha onde quiser. Até 4 linhas.') +
          field('Palavras em destaque', '<input class="ez-input ez-input--compact" data-txt="destaque" value="' + esc(t.destaque) + '">', 'Precisa estar escrito igual no título.') +
          field('Apoio', '<textarea class="ez-input" data-txt="apoio" rows="3">' + esc(t.apoio) + '</textarea>') +
          (s.cta === 'pilula' ? field('Chamada', '<input class="ez-input ez-input--compact" data-txt="chamada" value="' + esc(s.chamada) + '">', 'Até 3 palavras.') : '')) +
          (TIPOS[s.layout] && TIPOS[s.layout].campos.length ? sec('Blocos de ' + TIPOS[s.layout].nome.toLowerCase(), TIPOS[s.layout].campos.map(function (k) {
            if (k === 'apoio') return '';
            if (k === 'itens') return field('Lista de itens', '<textarea class="ez-input" data-itens rows="4">' + esc((s.itens || []).join('\n')) + '</textarea>', 'Um por linha. Até 6.');
            if (k === 'listaEstilo') return '<span class="ez-field-label">Marcador da lista</span>' + segmented('listaEstilo', [['ponto', 'Ponto'], ['numero', 'Número'], ['letra', 'Letra']], s.listaEstilo || 'ponto');
            if (k === 'ofertas') return field('Ofertas', '<textarea class="ez-input" data-ofertas rows="3">' + esc((s.ofertas || []).map(function (x) { return x.nome + ' | ' + x.por; }).join('\n')) + '</textarea>', 'Uma por linha, o nome e o preço separados por uma barra: Escova e maquiagem | 269,00. Até 3.');
            if (k === 'programa') return field('Programação', '<textarea class="ez-input" data-programa rows="4">' + esc((s.programa || []).map(function (x) { return [x.dia, x.titulo, x.detalhe].filter(Boolean).join(' | '); }).join('\n')) + '</textarea>', 'Uma linha por dia: Quinta 25 | Nome da atração | das 19h à 1h. Até 4.');
            if (k === 'selo') return '<span class="ez-field-label">Selo</span>' + segmented('selo', [['', 'Nenhum'], ['estrelas', 'Estrelas'], ['live', 'Live'], ['novo', 'Novo']], s.selo || '');
            if (k === 'preco') { var pr = s.preco || {}; return '<span class="ez-field-label">Preço</span><div class="preco-campos">' + [['de', 'De', '199,00'], ['por', 'Por', '149,90'], ['vezes', 'Vezes', '10']].map(function (x) { return '<label class="ez-field"><span class="ez-footnote ez-secondary">' + x[1] + '</span><input class="ez-input ez-input--compact" data-preco="' + x[0] + '" value="' + esc(pr[x[0]] || '') + '" placeholder="' + x[2] + '"></label>'; }).join('') + '</div>' + field('Nota do preço', '<input class="ez-input ez-input--compact" data-preco="nota" value="' + esc(pr.nota || '') + '" placeholder="Pagamento via Pix">', 'Deixe "De" e "Vezes" em branco se não usar. Preço só com o valor enviado pelo cliente.'); }
            return field(ROTULO_CAMPO[k], k === 'texto' ? '<textarea class="ez-input" data-txt="texto" rows="4">' + esc(s.texto || '') + '</textarea>' : '<input class="ez-input ez-input--compact" data-txt="' + k + '" value="' + esc(s[k] || '') + '">', DICA_CAMPO[k]);
          }).join('')) : '') +
          sec('Tipografia', '<button type="button" class="ez-select ez-input--compact" data-select="fonte"><span class="ez-grow" style="font-family:\'' + s.fonte + '\'">' + esc(s.fonte) + (s.fonte === m.fonte ? ' · da marca' : '') + '</span>' + icon('caret-down') + '</button>' +
            '<span class="ez-field-label">Peso do título</span>' + segmented('peso', FONTES_PESOS.map(function (w) { return [w, String(w)]; }), s.peso) +
            linha('Tamanho do título', stepper('tamanho', s.tamanho, 'px')) +
            linha('Tamanho do apoio', stepper('tamanhoApoio', s.tamanhoApoio || apoioPadrao, 'px')) +
            '<span class="ez-field-label">Alinhamento</span>' + segmented('alinhamento', [['esquerda', 'Esquerda'], ['centro', 'Centro']], s.alinhamento) +
            '<div class="ez-card ez-card--grouped" style="padding:0">' + setting('Título em caixa alta', null, sw('caixaAlta', s.caixaAlta)) + setting('Tarja atrás do destaque', 'Uma caixa de cor atrás das palavras em destaque.', sw('tarja', s.tarja)) + '</div>') +
          sec('Cor do texto', palette('corTexto', s.corTexto, ['branco', 'preto', 'areia'], true)) +
          sec('Cor do destaque', palette('corDestaque', s.corDestaque, ['coral', 'branco', 'preto', 'caqui'], true));
      } else if (ps === 'imagem') {
        var semFoto = s.layout === 'L3' || (TIPOS[s.layout] && !TIPOS[s.layout].foto);
        html = (semFoto ? '<div class="ez-banner">' + icon('info') + '<span>Este layout não usa foto. Siga para a próxima etapa, ou volte ao Layout e escolha outro.</span></div>' : TIPOS[s.layout] && TIPOS[s.layout].foto !== 'foto' ? '<div class="ez-banner">' + icon('info') + '<span>' + (TIPOS[s.layout].foto === 'avatar' ? 'A foto entra recortada no círculo do cartão.' : 'Este tipo usa a pessoa ou o produto sem fundo. Suba um PNG transparente ou gere com o Eazy.') + '</span></div>' : '') +
          sec('Foto', '<div class="choices">' + Object.keys(FOTOS).map(function (k) { var f = FOTOS[k]; return '<button class="choice" type="button" data-foto="' + k + '" aria-checked="' + (s.foto === k) + '"' + (semFoto ? ' disabled' : '') + '><img class="choice-thumb" src="' + (f.foto || f.recorte) + '" alt="" style="background:var(--surface-raised)"><span class="ez-footnote">' + esc(f.nome) + '</span></button>'; }).join('') + '</div>' +
            '<div class="ez-cluster"><button class="ez-button ez-button--secondary ez-button--small" type="button" data-act="gerar-imagem">' + icon('sparkle') + 'Gerar com o Eazy</button><button class="ez-button ez-button--outline ez-button--small" type="button" data-act="subir-foto">' + icon('upload-simple') + 'Subir foto</button></div>') +
          (TIPOS[s.layout] && TIPOS[s.layout].fotos >= 2 ? ['foto2', 'foto3'].slice(0, TIPOS[s.layout].fotos - 1).map(function (campo, i) {
            return sec(i ? 'Terceira foto' : 'Segunda foto', '<div class="choices">' + Object.keys(FOTOS).map(function (k) { var f = FOTOS[k]; return '<button class="choice" type="button" data-foto-extra="' + campo + '" data-k="' + k + '" aria-checked="' + (s[campo] === k) + '"><img class="choice-thumb" src="' + (f.foto || f.recorte) + '" alt="" style="background:var(--surface-raised)"><span class="ez-footnote">' + esc(f.nome) + '</span></button>'; }).join('') + '</div>');
          }).join('') : '') +
          (s.layout === 'L1' ? sec('Ajustes da foto',
            (familiaDe(m, s) === 'faixa' ? '<div class="ez-card ez-card--grouped" style="padding:0">' + setting('Pessoa na frente do laço', 'Recorta a pessoa e passa o laço por trás.', sw('recorte', s.recorte)) + '</div>' : '') +
            (familiaDe(m, s) === 'faixa' || familiaDe(m, s) === 'moldura' ? '<span class="ez-field-label">Véu para o texto</span>' + segmented('veu', [['nenhum', 'Nenhum'], ['leve', 'Leve'], ['forte', 'Forte']], s.veu) : '') +
            '<span class="ez-field-label">Enquadramento</span>' + segmented('enquadramento', [['topo', 'Topo'], ['centro', 'Centro'], ['base', 'Base']], s.enquadramento)) : '') +
          (!semFoto ? sec('Zoom', linha('Aproximar a foto', stepper('zoom', s.zoom, '%'))) : '');
      } else if (ps === 'elementos') {
        var famE = familiaDe(m, s), curva = famE === 'faixa';
        html = sec(m.formaNome || 'Laço', '<div class="ez-card ez-card--grouped" style="padding:0">' + setting(m.formaNome ? FAMILIAS[famE].mostrar : 'Mostrar o laço', 'A assinatura da marca, presente em todos os layouts.', sw('laco', s.laco)) + '</div>' +
            (curva ? '<span class="ez-field-label">Forma</span>' + segmented('lacoCaminho', [['gancho', 'Gancho'], ['volta', 'Volta'], ['faixa', 'Faixa']], s.lacoCaminho) : '') +
            '<span class="ez-field-label">Cor</span>' + palette('lacoCor', s.lacoCor, ['coral', 'areia', 'caqui', 'preto']) +
            (curva ? linha('Espessura', stepper('lacoEspessura', s.lacoEspessura, 'px')) : '<span class="ez-field-hint">' + FAMILIAS[famE].dica + ' O desenho vem da família ' + FAMILIAS[famE].nome + ', definida no design system do cliente.</span>')) +
          sec('Logo', '<span class="ez-field-label">Posição</span>' + segmented('logoPos', [['esquerda', 'Esquerda'], ['centro', 'Centro']], s.logoPos) +
            '<span class="ez-field-label">Versão</span>' + segmented('logoVersao', [['auto', 'Auto'], ['coral', 'Coral'], ['branca', 'Branca']], s.logoVersao)) +
          sec('Chamada', segmented('cta', [['circulo', 'Círculo'], ['pilula', 'Pílula'], ['seta', 'Seta'], ['nenhum', 'Sem']], s.cta) +
            (s.cta === 'pilula' && s.layout === 'L2' ? '<span class="ez-field-label">Tom da pílula</span>' + segmented('pilulaTom', [['claro', 'Areia'], ['escuro', 'Preto']], s.pilulaTom) : '')) +
          sec('Ícone da chamada', '<div class="glyphs" role="radiogroup">' + '<button class="glyph" type="button" data-ico="" aria-checked="' + !s.icone + '" aria-label="Sem ícone" title="Sem ícone">' + icon('prohibit', 'medium') + '</button>' +
            ICONES.map(function (n) { return '<button class="glyph" type="button" data-ico="' + n + '" aria-checked="' + (s.icone === n) + '" aria-label="' + n + '" title="' + n + '">' + icon(n, 'medium') + '</button>'; }).join('') + '</div>') +
          sec('Adesivo', '<div class="glyphs glyphs--adesivo" role="radiogroup"><button class="glyph" type="button" data-adesivo-k="" aria-checked="' + !s.adesivo + '" aria-label="Sem adesivo" title="Sem adesivo">' + icon('prohibit', 'medium') + '</button>' +
            adesivosDe(m).map(function (a) { return '<button class="glyph" type="button" data-adesivo-k="' + a.k + '" aria-checked="' + (s.adesivo === a.k) + '" aria-label="' + esc(a.nome) + '" title="' + esc(a.nome) + '"><img src="' + a.src + '" alt=""></button>'; }).join('') + '</div>' +
            (s.adesivo ? '<span class="ez-field-label">Canto</span>' + segmented('adesivoPos', [['se', 'Em cima, esq.'], ['sd', 'Em cima, dir.'], ['ie', 'Embaixo, esq.'], ['id', 'Embaixo, dir.']], s.adesivoPos || 'sd') + linha('Tamanho', stepper('adesivoTam', s.adesivoTam || 260, 'px')) : '<span class="ez-field-hint">Um selo, um coração, um alerta, ou os adesivos que o cliente enviou no cadastro.</span>')) +
          sec('Detalhes', '<div class="ez-card ez-card--grouped" style="padding:0">' + (s.layout === 'L1' && familiaDe(m, s) === 'faixa' ? setting('Moldura fina', null, sw('moldura', s.moldura)) : '') + setting('Endereço do site no rodapé', m.site, sw('rodape', s.rodape)) + '</div>');
      } else if (ps === 'legenda') {
        var total = (s.legenda + '\n\n' + s.hashtags).length;
        html = sec('Legenda', field('Texto', '<textarea class="ez-input" data-txt="legenda" rows="9">' + esc(s.legenda) + '</textarea>', 'A primeira linha aparece antes do "mais". Até 125 caracteres.') +
            field('Hashtags', '<input class="ez-input ez-input--compact" data-txt="hashtags" value="' + esc(s.hashtags) + '">', 'De 3 a 8, do tema e do lugar.') +
            '<p class="ez-mechanical ez-tnum" data-count>' + num(total) + ' de 2.200 caracteres</p>' +
            '<div class="ez-cluster"><button class="ez-button ez-button--secondary ez-button--small" type="button" data-act="copiar-legenda">' + icon('copy') + 'Copiar legenda</button><button class="ez-button ez-button--outline ez-button--small" type="button" data-act="reescrever-legenda">' + icon('magic-wand') + 'Reescrever</button></div>');
      } else {
        var cs = conferir(m, s), bad = cs.filter(function (c) { return !c.ok; }).length;
        cs.sort(function (a, b) { return a.ok - b.ok; });
        var resumo = [
          ['comeco', 'Formato', formato(s.formato).nome + (s.carrossel ? ', carrossel de ' + s.paginas.length : '') + ' · dia ' + cur.data],
          ['layout', 'Layout', nomeLayout(m, s.layout)],
          ['texto', 'Texto', t.titulo.replace(/\n/g, ' ')],
          ['imagem', 'Imagem', s.layout === 'L3' ? 'Sem foto' : (FOTOS[s.foto] || FOTOS.coral).nome],
          ['legenda', 'Legenda', s.legenda ? s.legenda.split('\n')[0] : 'Falta escrever']
        ];
        html = sec('Conferência', '<p class="ez-callout">' + (bad ? bad + (bad === 1 ? ' ponto pede atenção.' : ' pontos pedem atenção.') : 'Tudo de acordo com o design system da ' + esc(m.nome) + '.') + '</p>' +
          '<div class="ez-rows">' + cs.filter(function (c) { return !c.ok; }).concat(cs.filter(function (c) { return c.ok; })).map(function (c) {
            return '<div class="ez-row"><span class="ez-row-icon' + (c.ok ? ' ez-row-icon--brand' : '') + '">' + icon(c.ok ? 'check-circle' : 'warning', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title"' + (c.ok ? '' : ' style="font-weight:500"') + '>' + esc(c.t) + '</span><span class="ez-row-context" style="white-space:normal">' + esc(c.d) + '</span></span>' +
              (!c.ok && c.aba ? '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-ir="' + c.aba + '">Ajustar</button>' : '') + '</div>';
          }).join('') + '</div>' +
          '<p class="ez-field-hint">A fidelidade ao jeito da marca só o dono confirma. Esta lista cobre as regras que dá para medir.</p>') +
          sec('Resumo', '<div class="ez-rows">' + resumo.map(function (r) { return '<button class="ez-row" type="button" data-ir="' + r[0] + '"><span class="ez-row-body"><span class="ez-row-title">' + r[1] + '</span><span class="ez-row-context">' + esc(r[2]) + '</span></span>' + icon('caret-right') + '</button>'; }).join('') + '</div>') +
          sec('Outros formatos', '<div><button class="ez-button ez-button--secondary ez-button--small" type="button" data-act="outros-formatos">' + icon('squares-four') + 'Ver nos quatro formatos</button></div>');
      }
      var pedido = cur.ajuste ? '<div class="ez-banner" style="align-items:flex-start">' + icon('chat-circle') + '<span class="ez-grow"><strong>' + esc(cur.ajuste.de) + ' pediu ajuste:</strong> "' + esc(cur.ajuste.texto) + '"</span><button class="ez-button ez-button--secondary ez-button--small" type="button" data-ajuste-ok>Resolvido</button></div>' : '';
      $('#rail').innerHTML = pedido + html;
      $('#rail-foot').innerHTML = footHTML();
      $$('[data-layout-mini]', $('#rail')).forEach(function (box) {
        var c = clone(s); c.carrossel = false; if (c.layout !== box.dataset.layoutMini) aplicarLayout(c, box.dataset.layoutMini);
        var f = formato(c.formato), sc = Math.min(box.clientWidth / 1080, box.clientHeight / f.h);
        box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(m, c) + '</span>';
      });
      bindRail();
      if (m.pacote) bindPacote();
    }
    /* ---------- o painel de um cliente com modelos gerados: os campos vêm do modelo, não de um formulário fixo ---------- */
    function nomePasso(i) { return PASSOS[i][0] === 'layout' && cur && MARCAS[cur.marca].pacote ? 'Modelo' : PASSOS[i][1]; }
    function railPacote(ps, s, m) {
      var pk = m.pacote, mod = modeloDe(m, s), html = '';
      if (ps === 'layout') {
        html = sec('Modelos da ' + m.nome, '<div class="choices choices--two">' + pk.modelos.map(function (x) {
          return '<button class="choice" type="button" data-modelo="' + x.id + '" aria-checked="' + (mod.id === x.id) + '"><span class="choice-thumb choice-thumb--arte mini-art" aria-hidden="true" data-modelo-mini="' + x.id + '"></span>' +
            '<span class="ez-footnote" style="font-weight:500">' + esc(x.nome) + '</span><span class="ez-footnote ez-secondary">' + esc(x.uso || '') + '</span></button>';
        }).join('') + '</div><span class="ez-field-hint">Criados a partir das ' + (pk.referencias || []).length + ' referências deste cliente. Nenhum outro cliente usa estes modelos.</span>') +
          ((mod.variacoes || []).length > 1 ? sec('Variação de cor', '<div class="ez-pills" role="group" aria-label="Variação de cor">' + mod.variacoes.map(function (v) { return '<button class="ez-pill ez-pill--compact" type="button" data-variacao="' + v.k + '" aria-pressed="' + (variacaoDe(mod, s) === v.k) + '">' + esc(v.nome) + '</button>'; }).join('') + '</div>') : '');
      } else if (ps === 'texto') {
        html = sec('Texto do modelo', mod.campos.map(function (c) {
          var v = valorDe(mod, s, c.k);
          var dica = [c.dica, c.destaque ? 'Ponha *asteriscos* na palavra que leva a cor de destaque.' : '', c.tipo === 'lista' ? 'Uma linha por item' + (c.max ? ', até ' + c.max : '') + '.' : c.max ? 'Até ' + c.max + ' letras.' : ''].filter(Boolean).join(' ');
          return field(c.rotulo, c.tipo === 'linha' ? '<input class="ez-input ez-input--compact" data-campo="' + c.k + '" value="' + esc(v) + '">' : '<textarea class="ez-input" data-campo="' + c.k + '" rows="' + (c.tipo === 'lista' ? 5 : 3) + '">' + esc(v) + '</textarea>', dica);
        }).join('') + '<span class="ez-field-hint">A fonte, as cores e o lugar de cada bloco vêm do modelo ' + esc(mod.nome.toLowerCase()) + '. Se o texto for longo, a letra diminui até caber.</span>');
      } else if (ps === 'imagem') {
        var slots = mod.fotos || [];
        html = (!slots.length ? '<div class="ez-banner">' + icon('info') + '<span>Este modelo não usa foto. Siga para a próxima etapa, ou volte e escolha outro modelo.</span></div>' :
          slots.map(function (f) {
            var tipo = f.tipo || 'foto', lib = (pk.fotos || []).filter(function (x) { return (x.tipo || 'foto') === tipo; }), atual = (s.vf && s.vf[f.k]) || f.exemplo;
            if (!lib.some(function (x) { return x.k === atual; }) && lib[0]) atual = lib[0].k;
            return sec(f.rotulo, (lib.length ? '<div class="choices">' + lib.map(function (x) { return '<button class="choice" type="button" data-vfoto="' + f.k + '" data-k="' + x.k + '" aria-checked="' + (atual === x.k) + '"><img class="choice-thumb" src="' + x.src + '" alt="" style="object-fit:' + (tipo === 'recorte' ? 'contain' : 'cover') + '"><span class="ez-footnote">' + esc(x.nome) + '</span></button>'; }).join('') + '</div>' : '<span class="ez-field-hint">Ainda não há ' + (tipo === 'recorte' ? 'foto sem fundo' : 'foto') + ' deste cliente.</span>') +
              '<div><button class="ez-button ez-button--outline ez-button--small" type="button" data-subir-vfoto="' + f.k + '" data-tipo="' + tipo + '">' + icon('upload-simple') + (tipo === 'recorte' ? 'Subir PNG sem fundo' : 'Subir foto') + '</button></div>' +
              (f.dica ? '<span class="ez-field-hint">' + esc(f.dica) + '</span>' : ''));
          }).join('')) + (m.imagem ? sec('Estilo de imagem do cliente', '<p class="ez-callout">' + esc(m.imagem) + '</p><span class="ez-field-hint">Lido das referências. É este texto que acompanha o pedido quando a foto é gerada.</span>') : '');
      } else if (ps === 'elementos') {
        var ops = mod.opcoes || [];
        html = (ops.length ? sec('Elementos do modelo', '<div class="ez-card ez-card--grouped" style="padding:0">' + ops.map(function (o) { return setting(o.rotulo, o.dica || null, '<button class="ez-switch" type="button" role="switch" data-opcao="' + o.k + '" aria-checked="' + !!valorDe(mod, s, o.k) + '"></button>'); }).join('') + '</div>') : '') +
          '<div class="ez-banner" style="align-items:flex-start">' + icon('info') + '<span>As formas, a logo e os enfeites deste modelo vieram das referências e ficam no lugar. ' + (ops.length ? 'O que o modelo deixa ligar e desligar está acima.' : 'Este modelo não tem elemento opcional.') + '</span></div>';
      } else {
        var cs = conferir(m, s), bad = cs.filter(function (c) { return !c.ok; }).length;
        var tit = String(valorDe(mod, s, 'titulo') || valorDe(mod, s, mod.campos[0].k) || '').replace(/\*/g, '').replace(/\n/g, ' ');
        var nf = (mod.fotos || []).length;
        var resumo = [['comeco', 'Formato', formato(s.formato).nome + ' · dia ' + cur.data], ['layout', 'Modelo', mod.nome], ['texto', 'Texto', tit], ['imagem', 'Imagem', nf ? (nf === 1 ? '1 foto' : nf + ' fotos') : 'Sem foto'], ['legenda', 'Legenda', s.legenda ? s.legenda.split('\n')[0] : 'Falta escrever']];
        html = sec('Conferência', '<p class="ez-callout">' + (bad ? bad + (bad === 1 ? ' ponto pede atenção.' : ' pontos pedem atenção.') : 'Tudo de acordo com o modelo da ' + esc(m.nome) + '.') + '</p>' +
          '<div class="ez-rows">' + cs.filter(function (c) { return !c.ok; }).concat(cs.filter(function (c) { return c.ok; })).map(function (c) {
            return '<div class="ez-row"><span class="ez-row-icon' + (c.ok ? ' ez-row-icon--brand' : '') + '">' + icon(c.ok ? 'check-circle' : 'warning', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title"' + (c.ok ? '' : ' style="font-weight:500"') + '>' + esc(c.t) + '</span><span class="ez-row-context" style="white-space:normal">' + esc(c.d) + '</span></span>' +
              (!c.ok && c.aba ? '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-ir="' + c.aba + '">Ajustar</button>' : '') + '</div>';
          }).join('') + '</div>' +
          '<span class="ez-field-hint">A fidelidade ao jeito da marca só o dono confirma. Esta lista cobre o que dá para medir.</span>') +
          sec('Resumo', '<div class="ez-rows">' + resumo.map(function (r) { return '<button class="ez-row" type="button" data-ir="' + r[0] + '"><span class="ez-row-body"><span class="ez-row-title">' + r[1] + '</span><span class="ez-row-context">' + esc(r[2]) + '</span></span>' + icon('caret-right') + '</button>'; }).join('') + '</div>') +
          sec('Outros formatos', '<div><button class="ez-button ez-button--secondary ez-button--small" type="button" data-act="outros-formatos">' + icon('squares-four') + 'Ver nos quatro formatos</button></div>');
      }
      return html;
    }
    function bindPacote() {
      var rail = $('#rail'), s = cur.s, m = MARCAS[cur.marca], typing = null;
      var guardar = function (campo) { if (!s[campo]) s[campo] = {}; return s[campo]; };
      $$('[data-modelo-mini]', rail).forEach(function (box) {
        var c = clone(s); c.modelo = box.dataset.modeloMini; if (c.modelo !== modeloDe(m, s).id) c.variacao = '';
        var f = formato(c.formato), sc = Math.min(box.clientWidth / 1080, box.clientHeight / f.h);
        box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(m, c) + '</span>';
      });
      $$('[data-modelo]', rail).forEach(function (b) { b.onclick = function () { if (b.dataset.modelo === modeloDe(m, s).id) return; snapshot(); s.modelo = b.dataset.modelo; s.variacao = ''; mexeu(); paint(); renderRail(); }; });
      $$('[data-variacao]', rail).forEach(function (b) { b.onclick = function () { set('variacao', b.dataset.variacao); renderRail(); }; });
      $$('[data-campo]', rail).forEach(function (inp) {
        inp.addEventListener('focus', function () { snapshot(); });
        inp.addEventListener('input', function () { guardar('v')[inp.dataset.campo] = inp.value; mexeu(); clearTimeout(typing); typing = setTimeout(paint, 60); });
      });
      $$('[data-opcao]', rail).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); snapshot(); guardar('v')[b.dataset.opcao] = v ? 'sim' : ''; mexeu(); paint(); }; });
      $$('[data-vfoto]', rail).forEach(function (b) { b.onclick = function () { snapshot(); guardar('vf')[b.dataset.vfoto] = b.dataset.k; mexeu(); paint(); renderRail(); }; });
      $$('[data-subir-vfoto]', rail).forEach(function (b) { b.onclick = function () {
        var inp = document.createElement('input'); inp.type = 'file'; inp.accept = b.dataset.tipo === 'recorte' ? 'image/png,image/webp' : 'image/*';
        inp.onchange = function () {
          var f = inp.files[0]; if (!f) return;
          var r = new FileReader();
          r.onload = function () {
            var k = 'up' + Date.now(); if (!m.pacote.fotos) m.pacote.fotos = [];
            m.pacote.fotos.push({ k: k, nome: f.name.replace(/\.[^.]+$/, ''), src: r.result, tipo: b.dataset.tipo });
            snapshot(); guardar('vf')[b.dataset.subirVfoto] = k; mexeu(); paint(); renderRail();
            toast('Foto adicionada às fotos da ' + m.nome + '.', 'upload-simple');
          };
          r.readAsDataURL(f);
        };
        inp.click();
      }; });
    }
    function sec(title, body) { return '<section class="rail-section"><p class="ez-section-label">' + esc(title) + '</p>' + body + '</section>'; }
    function stepper(name, v, unit) { return '<span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-step="' + name + '" data-d="-1" aria-label="Diminuir">' + icon('minus') + '</button><span class="stepper-value">' + v + ' ' + unit + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-step="' + name + '" data-d="1" aria-label="Aumentar">' + icon('plus') + '</button></span>'; }
    var STEP = { tamanho: [4, 40, 200], tamanhoApoio: [2, 24, 56], zoom: [5, 100, 160], lacoEspessura: [10, 60, 320], adesivoTam: [20, 120, 520] };

    function aplicarLayout(s, L) {
      s.layout = L; s.tamanhoApoio = null;
      var tp = TIPOS[L];
      if (tp) {
        /* um tipo de post entra com o tamanho de título dele e com um conteúdo de exemplo nos blocos vazios */
        s.cta = 'nenhum'; s.icone = null; s.moldura = false; s.rodape = true; s.peso = 700; s.tamanho = tp.tamanho || 76; s.alinhamento = tp.centro ? 'centro' : 'esquerda'; s.logoPos = 'esquerda';
        if (s.fundo === s.lacoCor) s.lacoCor = s.fundo === 'coral' ? 'areia' : 'coral';
        if (tp.foto && !FOTOS[s.foto]) s.foto = 'cozinha';
        if (tp.fotos >= 2) { var outras = Object.keys(FOTOS).filter(function (k) { return k !== s.foto && FOTOS[k].foto; }); if (!s.foto2) s.foto2 = outras[0] || s.foto; if (tp.fotos >= 3 && !s.foto3) s.foto3 = outras[1] || s.foto; }
        Object.keys(tp.exemplo).forEach(function (k) { var v = s[k], vazio = v == null || v === '' || (Array.isArray(v) && !v.length) || (k === 'preco' && !v.por); if (k !== 'titulo' && k !== 'destaque' && k !== 'apoio' && vazio) s[k] = clone(tp.exemplo[k]); });
      }
      if (L === 'L1') { s.lacoCaminho = 'gancho'; s.lacoEspessura = 170; s.peso = 600; s.cta = 'circulo'; s.icone = s.icone || 'arrow-right'; s.moldura = true; s.logoPos = 'esquerda'; s.alinhamento = 'esquerda'; if (s.tamanho > 96) s.tamanho = 84; if (!FOTOS[s.foto].foto) s.foto = 'coral'; s.lacoCor = 'coral'; s.rodape = false; }
      if (L === 'L2') { s.fundo = s.fundo === 'coral' ? 'areia' : s.fundo; s.lacoCaminho = 'volta'; s.lacoEspessura = 170; s.peso = 600; s.cta = 'pilula'; s.alinhamento = 'centro'; s.logoPos = 'centro'; s.moldura = false; if (s.tamanho > 96) s.tamanho = 76; s.lacoCor = 'coral'; s.rodape = false; }
      if (L === 'L3') { s.lacoCaminho = 'gancho'; s.lacoEspessura = 260; s.peso = 700; s.cta = 'seta'; s.icone = null; s.alinhamento = 'esquerda'; s.logoPos = 'esquerda'; s.rodape = true; s.moldura = false; if (s.tamanho < 96) s.tamanho = 110; s.lacoCor = s.fundo === 'coral' ? 'areia' : 'coral'; }
    }

    function bindRail() {
      var rail = $('#rail'), s = cur.s;
      $$('[data-layout]', rail).forEach(function (b) { b.onclick = function () {
        if (b.dataset.layout === s.layout) return; snapshot(); aplicarLayout(s, b.dataset.layout); paint(); renderRail(); mexeu();
      }; });
      $$('[data-pal]', rail).forEach(function (g) { $$('[data-v]', g).forEach(function (b) { b.onclick = function () {
        var k = g.dataset.pal; set(k, b.dataset.v);
        if (k === 'fundo' && cur.s.layout === 'L3') { cur.s.lacoCor = b.dataset.v === 'coral' ? 'areia' : 'coral'; paint(); }
        renderRail();
      }; }); });
      bindSegmented(rail, function (k, v) { set(k, k === 'peso' ? +v : v); if (k === 'cta' || k === 'lacoCaminho') renderRail(); });
      $$('[data-sw]', rail).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); set(b.dataset.sw, v); }; });
      $$('[data-step]', rail).forEach(function (b) { b.onclick = function () {
        var k = b.dataset.step, cfg = STEP[k], atual = s[k] || (s.layout === 'L3' ? 36 : 33);
        var v = Math.max(cfg[1], Math.min(cfg[2], atual + cfg[0] * +b.dataset.d));
        set(k, v); b.parentElement.querySelector('.stepper-value').textContent = v + ' ' + (k === 'zoom' ? '%' : 'px');
      }; });
      var typing = null;
      $$('[data-txt]', rail).forEach(function (inp) {
        inp.addEventListener('focus', function () { snapshot(); });
        inp.addEventListener('input', function () {
          var k = inp.dataset.txt;
          if (k === 'titulo' || k === 'destaque' || k === 'apoio') { if (s.carrossel && s.paginas) s.paginas[s.pagina][k] = inp.value; else s[k] = inp.value; }
          else s[k] = inp.value;
          mexeu();
          clearTimeout(typing); typing = setTimeout(paint, 60);
          var cnt = $('[data-count]', rail); if (cnt) cnt.textContent = num((s.legenda + '\n\n' + s.hashtags).length) + ' de 2.200 caracteres';
        });
      });
      $$('[data-itens]', rail).forEach(function (inp) { inp.addEventListener('focus', function () { snapshot(); }); inp.addEventListener('input', function () { s.itens = inp.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); mexeu(); clearTimeout(typing); typing = setTimeout(paint, 60); }); });
      var emPartes = function (inp, fn) { inp.addEventListener('focus', function () { snapshot(); }); inp.addEventListener('input', function () { fn(inp.value.split('\n').map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); }).filter(function (l) { return l[0]; })); mexeu(); clearTimeout(typing); typing = setTimeout(paint, 60); }); };
      $$('[data-ofertas]', rail).forEach(function (inp) { emPartes(inp, function (ls) { s.ofertas = ls.map(function (l) { return { nome: l[0], por: l[1] || '' }; }); }); });
      $$('[data-programa]', rail).forEach(function (inp) { emPartes(inp, function (ls) { s.programa = ls.map(function (l) { return { dia: l[0], titulo: l[1] || '', detalhe: l[2] || '' }; }); }); });
      $$('[data-adesivo-k]', rail).forEach(function (b) { b.onclick = function () { set('adesivo', b.dataset.adesivoK); renderRail(); }; });
      $$('[data-foto-extra]', rail).forEach(function (b) { b.onclick = function () { set(b.dataset.fotoExtra, b.dataset.k); renderRail(); }; });
      $$('[data-preco]', rail).forEach(function (inp) { inp.addEventListener('focus', function () { snapshot(); }); inp.addEventListener('input', function () { if (!s.preco) s.preco = {}; s.preco[inp.dataset.preco] = inp.value.trim(); mexeu(); clearTimeout(typing); typing = setTimeout(paint, 60); }); });
      var tema = $('[data-tema]', rail);
      if (tema) { tema.addEventListener('input', function () { cur.tema = tema.value; }); tema.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); escreverAgora(); } }); }
      $$('[data-fmt]', rail).forEach(function (b) { b.onclick = function () { snapshot(); s.formato = b.dataset.fmt; if (s.formato === '9:16') s.carrossel = false; render(); mexeu(); }; });
      var car = $('[data-carrossel]', rail);
      if (car) car.onclick = function () {
        snapshot(); s.carrossel = !s.carrossel;
        if (s.carrossel && !s.paginas) s.paginas = [{ titulo: s.titulo, destaque: s.destaque, apoio: s.apoio }, { titulo: 'Toque uma vez.\nFale.', destaque: 'Fale.', apoio: 'O meew transcreve no aparelho.' }, { titulo: 'Baixe o meew.', destaque: 'meew.', apoio: 'Na App Store.' }];
        s.pagina = 0; render(); mexeu();
      };
      $$('[data-dia]', rail).forEach(function (b) { b.onclick = function () { cur.data = Math.max(HOJE, Math.min(31, cur.data + +b.dataset.dia)); renderRail(); paintHead(); mexeu(); }; });
      $$('[data-hora]', rail).forEach(function (b) { b.onclick = function () { cur.hora = horaDe(Math.max(6 * 60, Math.min(22 * 60, hmin(cur.hora) + 30 * +b.dataset.hora))); renderRail(); paintHead(); mexeu(); }; });
      $$('[data-canal]', rail).forEach(function (b) { b.onclick = function () { var c = b.dataset.canal, i = cur.canais.indexOf(c); if (i >= 0) { if (cur.canais.length === 1) { toast('O post precisa de pelo menos um canal.', 'info'); return; } cur.canais.splice(i, 1); } else cur.canais.push(c); renderRail(); paintHead(); }; });
      var aj = $('[data-ajuste-ok]', rail); if (aj) aj.onclick = function () { var a = cur.ajuste; cur.ajuste = null; paintHead(); renderRail(); renderNav('editor'); toast('Ajuste marcado como resolvido.', 'check-circle', { label: 'Desfazer', run: function () { cur.ajuste = a; paintHead(); renderRail(); } }); };
      $$('[data-foto]', rail).forEach(function (b) { b.onclick = function () { set('foto', b.dataset.foto); renderRail(); }; });
      $$('[data-ico]', rail).forEach(function (b) { b.onclick = function () { set('icone', b.dataset.ico || null); if (s.cta === 'nenhum') { s.cta = 'circulo'; paint(); } renderRail(); }; });
      $$('[data-ir]', rail).forEach(function (b) { b.onclick = function () { irPara(b.dataset.ir); }; });
      var fs = $('[data-select="fonte"]', rail);
      if (fs) fs.onclick = function () {
        var m = MARCAS[cur.marca];
        openMenu(fs, [{ label: 'Fonte da marca' }, { nome: m.fonte, v: m.fonte, checked: s.fonte === m.fonte }, '-', { label: 'Alternativas consideradas' }].concat(m.fontesAlternativas.map(function (f) { return { nome: f, v: f, checked: s.fonte === f }; })).concat(m.fonte === 'Oswald' || m.fontesAlternativas.indexOf('Oswald') >= 0 ? [] : ['-', { label: 'Condensada, para oferta' }, { nome: 'Oswald', v: 'Oswald', checked: s.fonte === 'Oswald' }]), function (it) { set('fonte', it.v); renderRail(); });
      };
    }
    function escreverAgora() {
      var tema = (cur.tema || '').trim();
      if (!tema) { var f = $('[data-tema]'); if (f) { f.setAttribute('aria-invalid', 'true'); f.focus(); } toast('Diga o assunto do post numa frase e o Eazy escreve.', 'info'); return; }
      snapshot(); escrever(cur, tema); paint(); paintHead(); mexeu();
      toast('O Eazy escreveu o título, o apoio e a legenda. Ajuste no Texto e na Legenda.', 'sparkle', { label: 'Desfazer', run: undo });
    }

    return {
      open: open, novo: novo, mostrar: mostrar, active: active, undo: undo, redo: redo, render: render, set: set, esquecer: esquecer,
      cur: function () { return cur; }, irPara: irPara, proximo: proximo, anterior: anterior, escrever: escreverAgora,
      conferencia: function () { irPara('revisar'); },
      trocarCliente: function (id) {
        if (id === cur.marca) return;
        var m = MARCAS[id], s = cur.s; snapshot();
        cur.marca = id; prepararPacote(cur); cur.canais = m.canais.slice(); s.fonte = m.fonte; s.hashtags = m.hashtags; s.chamada = m.chamada;
        if (!m.layouts.some(function (l) { return l.id === s.layout && !l.falta; })) aplicarLayout(s, 'L3');
        if (id !== 'meew') { s.lacoCaminho = 'faixa'; s.lacoEspessura = 240; }
        if (cur.tema && cur.novo) escrever(cur, cur.tema);
        render(); toast('Agora o post é da ' + m.nome + ': cores, fonte e voz trocadas.', 'palette');
      },
      refresh: function () { paintHead(); renderRail(); renderNav('editor'); }
    };
  })();

  /* ---------- cadastro do cliente: do material bruto ao design system aprovado ----------
     O mesmo caminho da skill, dentro do app: quem é o cliente, a logo e os arquivos, as cores (medidas
     da logo, de uma imagem ou escolhidas à mão), os modelos de referência, a fonte e a voz, e a revisão.
     Só depois de aprovado o design system libera a criação de posts. */
  var ETAPAS = [['cliente', 'Cliente'], ['logo', 'Logo e arquivos'], ['cores', 'Cores'], ['modelos', 'Modelos'], ['acabamento', 'Acabamento'], ['voz', 'Fonte e voz'], ['prova', 'Prova'], ['revisar', 'Revisar e aprovar']];
  var PAPEIS_COR = [['coral', 'Primária e destaque', 'A faixa, a palavra em destaque e os botões.'], ['caqui', 'Secundária', 'Detalhes e formas de apoio.'], ['areia', 'Fundo claro', 'Fundo das artes claras e texto sobre o escuro.'], ['preto', 'Fundo escuro e texto', 'Fundo das artes escuras e texto sobre o claro.'], ['branco', 'Neutro', 'Logo sobre cor e texto sobre foto.']];
  var ESTRUTURAS = [{ id: 'L3', nome: 'Texto com faixa', uso: 'Aviso, frase, chamada' }, { id: 'L2', nome: 'Pessoa na faixa', uso: 'Equipe, bastidor, depoimento' }, { id: 'L1', nome: 'Foto com faixa', uso: 'Produto, ambiente, recurso' }];
  var TONS = { proximo: 'Próximo e direto. Trata por "você", frase curta.', neutro: 'Claro e neutro. Informa sem gíria e sem formalidade.', formal: 'Formal e cuidadoso. Trata por "você" com distância, sem exclamação.' };
  function hslDe(hex) {
    var c = hex.replace('#', ''), r = parseInt(c.substr(0, 2), 16) / 255, g = parseInt(c.substr(2, 2), 16) / 255, b = parseInt(c.substr(4, 2), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s: s, l: l };
  }
  function nomeCor(hex) {
    var x = hslDe(hex);
    if (x.l < 0.13) return 'Preto'; if (x.l > 0.94 && x.s < 0.2) return 'Branco';
    if (x.s < 0.12) return x.l > 0.7 ? 'Cinza claro' : x.l < 0.35 ? 'Grafite' : 'Cinza';
    if (x.l > 0.86) return x.h > 20 && x.h < 75 ? 'Creme' : 'Tom claro';
    var n = x.h < 15 ? 'Vermelho' : x.h < 42 ? (x.l < 0.42 ? 'Marrom' : 'Laranja') : x.h < 68 ? 'Amarelo' : x.h < 160 ? 'Verde' : x.h < 200 ? 'Turquesa' : x.h < 255 ? 'Azul' : x.h < 292 ? 'Roxo' : x.h < 338 ? 'Rosa' : 'Vermelho';
    return n + (x.l < 0.3 ? ' escuro' : '');
  }
  function hexDe(r, g, b) { return '#' + [r, g, b].map(function (v) { var t = Math.round(v).toString(16); return t.length < 2 ? '0' + t : t; }).join('').toUpperCase(); }
  function distCor(a, b) { var x = a.replace('#', ''), y = b.replace('#', ''), s = 0; for (var i = 0; i < 6; i += 2) { var d = parseInt(x.substr(i, 2), 16) - parseInt(y.substr(i, 2), 16); s += d * d; } return Math.sqrt(s); }
  function lerArquivos(aceita, varios, cb) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = aceita; inp.multiple = !!varios;
    inp.onchange = function () {
      var fs = Array.prototype.slice.call(inp.files), out = [], falta = fs.length; if (!falta) return;
      fs.forEach(function (f, i) { var r = new FileReader(); r.onload = function () { out[i] = { nome: f.name.replace(/\.[^.]+$/, ''), src: r.result, arquivo: f }; if (!--falta) cb(out); }; r.readAsDataURL(f); });
    };
    inp.click();
  }
  function carregarImagem(src, cb) { var im = new Image(); im.onload = function () { cb(im); }; im.onerror = function () { cb(null); }; im.src = src; }
  /* mede as cores de uma imagem: agrupa os pixels parecidos e devolve as maiores manchas, com a fatia de cada uma */
  function extrairCores(src, de, cb) {
    carregarImagem(src, function (im) {
      if (!im) return cb([]);
      var n = 80, cv = document.createElement('canvas'); cv.width = cv.height = n;
      var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, n, n);
      var px; try { px = cx.getImageData(0, 0, n, n).data; } catch (e) { return cb([]); }
      var grupos = [], total = 0;
      for (var i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 128) continue; total++;
        var r = px[i], g = px[i + 1], b = px[i + 2], achou = null;
        for (var j = 0; j < grupos.length; j++) { var q = grupos[j], dr = q.r / q.n - r, dg = q.g / q.n - g, db = q.b / q.n - b; if (dr * dr + dg * dg + db * db < 34 * 34) { achou = q; break; } }
        if (achou) { achou.r += r; achou.g += g; achou.b += b; achou.n++; } else grupos.push({ r: r, g: g, b: b, n: 1 });
      }
      grupos.sort(function (a, b) { return b.n - a.n; });
      cb(grupos.filter(function (q) { return q.n / total >= 0.015; }).slice(0, 6).map(function (q) { return { hex: hexDe(q.r / q.n, q.g / q.n, q.b / q.n), pct: Math.round(q.n / total * 100), de: de }; }));
    });
  }
  /* a logo branca sai da logo enviada: mesma forma, tudo em branco. Só dá certo com fundo transparente. */
  function derivarBranca(src, cb) {
    carregarImagem(src, function (im) {
      if (!im) return cb(null, 3);
      var w = Math.min(600, im.naturalWidth || 600), h = Math.max(1, Math.round(w * ((im.naturalHeight || 150) / (im.naturalWidth || 600))));
      var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, w, h);
      var d; try { d = cx.getImageData(0, 0, w, h); } catch (e) { return cb(null, w / h); }
      var opacos = 0; for (var i = 0; i < d.data.length; i += 4) { if (d.data[i + 3] > 200) opacos++; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; }
      if (opacos / (w * h) > 0.92) return cb(null, w / h);
      cx.putImageData(d, 0, 0); cb(cv.toDataURL('image/png'), w / h);
    });
  }
  function versaoSeguinte(v, menor) { var p = v.replace('v', '').split('.'); return menor ? 'v' + p[0] + '.' + ((+p[1] || 0) + 1) : 'v' + (+p[0] + 1); }

  /* ---------- leitura dos modelos ----------
     Mede cada modelo enviado e devolve o que dá para medir numa imagem: o formato, o fundo, onde fica a
     foto, o desenho das formas (reto, diagonal, curva, círculo, linha de moldura) e o tratamento da foto.
     Não lê o que está escrito nem a fonte: isso pede um modelo de visão, que é quem faz a leitura no produto. */
  var POS_NOME = { nenhuma: 'só texto', cheio: 'foto de fundo', topo: 'foto em cima', base: 'foto embaixo', lado: 'foto ao lado', quadro: 'foto em quadro', recorte: 'pessoa ou objeto recortado', duas: 'duas fotos', colagem: 'várias fotos' };
  var FORMA_NOME = { reto: 'formas retas', diagonal: 'corte diagonal', arco: 'círculos e arcos', onda: 'curvas', moldura: 'linha de moldura' };
  var FORMA_FAMILIA = { reto: 'bloco', diagonal: 'faixa', onda: 'faixa', arco: 'arco', moldura: 'moldura' };
  var FUNDO_NOME = { claro: 'fundo claro', escuro: 'fundo escuro', cor: 'fundo de cor', foto: 'foto de fundo' };
  var TOM_NOME = { natural: 'foto natural', pb: 'foto em preto e branco', duotom: 'foto em duas cores' };
  function lerModelo(src, cb) {
    carregarImagem(src, function (im) {
      if (!im) return cb(null);
      var ar = (im.naturalHeight || 1) / (im.naturalWidth || 1), W = 120, H = Math.max(60, Math.min(230, Math.round(W * ar)));
      var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var cx = cv.getContext('2d'); cx.drawImage(im, 0, 0, W, H);
      var px; try { px = cx.getImageData(0, 0, W, H).data; } catch (e) { return cb(null); }
      var N = W * H, lab = new Int16Array(N), i, k, x, y, q;
      var dif = function (a, b) { return Math.abs(px[a] - px[b]) + Math.abs(px[a + 1] - px[b + 1]) + Math.abs(px[a + 2] - px[b + 2]); };

      /* 1. cores chapadas: pixels iguais aos vizinhos, agrupados por cor. Um grupo só conta como cor chapada
            se for grande e quase não variar; degradê e foto desfocada variam e ficam de fora. */
      var gs = [];
      for (i = 0; i < N; i++) {
        lab[i] = -1; x = i % W; y = (i - x) / W;
        if ((x < W - 1 && dif(i * 4, i * 4 + 4) > 14) || (y < H - 1 && dif(i * 4, (i + W) * 4) > 14)) continue;
        var r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2], achou = -1;
        for (k = 0; k < gs.length; k++) { q = gs[k]; var dr = q.r / q.n - r, dg = q.g / q.n - g, db = q.b / q.n - b; if (dr * dr + dg * dg + db * db < 196) { achou = k; break; } }
        if (achou < 0) { if (gs.length >= 500) continue; gs.push({ r: 0, g: 0, b: 0, n: 0, q: 0 }); achou = gs.length - 1; }
        q = gs[achou]; q.r += r; q.g += g; q.b += b; q.q += r * r + g * g + b * b; q.n++; lab[i] = achou;
      }
      var liso = gs.map(function (c) { var mr = c.r / c.n, mg = c.g / c.n, mb = c.b / c.n; return Math.sqrt(Math.max(0, c.q / c.n - mr * mr - mg * mg - mb * mb)) < 5; });
      var chap = gs.map(function (c, j) { return liso[j] && c.n / N >= 0.025; });
      /* fora das cores chapadas sobram três coisas: borda e textura (-1), liso que varia, como foto desfocada e degradê (-2), e detalhe chapado pequeno (-3) */
      for (i = 0; i < N; i++) if (lab[i] >= 0 && !chap[lab[i]]) lab[i] = liso[lab[i]] ? -3 : -2;
      var ordem = gs.map(function (c, j) { return j; }).filter(function (j) { return chap[j]; }).sort(function (a, c) { return gs[c].n - gs[a].n; });
      var hexK = function (j) { return hexDe(gs[j].r / gs[j].n, gs[j].g / gs[j].n, gs[j].b / gs[j].n); };

      /* 2. a arte em células: foto (quase nada chapado), chapado, texto (chapado picado) ou borda */
      var C = 8, cols = Math.floor(W / C), rows = Math.floor(H / C), total = cols * rows, cel = [], nFoto = 0, nTexto = 0;
      for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
        var cont = {}, livre = 0, varia = 0, det = 0, troca = 0, ant, topo = 0, painel = 0;
        for (var yy = 0; yy < C; yy++) { ant = null; for (var xx = 0; xx < C; xx++) { var l = lab[(y * C + yy) * W + x * C + xx]; if (l === -3) det++; else if (l < 0) { livre++; if (l === -2) varia++; } else cont[l] = (cont[l] || 0) + 1; if (ant !== null && l !== ant) troca++; ant = l; } }
        Object.keys(cont).forEach(function (j) { if (cont[j] > topo) topo = cont[j]; if (gs[j].n / N >= 0.08 && cont[j] > painel) painel = cont[j]; });
        var A = C * C, tipo = livre >= A * 0.85 || varia >= A * 0.25 || (livre >= A * 0.45 && painel < A * 0.15) ? 'foto' : topo >= A * 0.9 ? 'chapado' : (livre >= A * 0.2 || det >= A * 0.2 || troca >= C * 2) ? 'texto' : 'borda';
        cel.push(tipo);
      }
      /* célula cercada de foto é foto: sombra lisa e título por cima não furam a mancha */
      for (k = 0; k < 2; k++) { var nova = cel.slice(); for (i = 0; i < total; i++) { if (cel[i] === 'foto') continue; x = i % cols; y = (i - x) / cols; var viz = (x > 0 && cel[i - 1] === 'foto' ? 1 : 0) + (x < cols - 1 && cel[i + 1] === 'foto' ? 1 : 0) + (y > 0 && cel[i - cols] === 'foto' ? 1 : 0) + (y < rows - 1 && cel[i + cols] === 'foto' ? 1 : 0); if (viz >= 3) nova[i] = 'foto'; } cel = nova; }
      cel.forEach(function (t) { if (t === 'foto') nFoto++; if (t === 'texto') nTexto++; });

      /* 3. as manchas de foto e onde elas ficam */
      var visto = [], comps = [], dono = [];
      for (i = 0; i < total; i++) {
        if (cel[i] !== 'foto' || visto[i]) continue;
        var fila = [i], c = { n: 0, x0: cols, x1: 0, y0: rows, y1: 0 }; visto[i] = 1;
        while (fila.length) {
          var p = fila.pop(), pxc = p % cols, pyc = (p - pxc) / cols; c.n++; dono[p] = c;
          c.x0 = Math.min(c.x0, pxc); c.x1 = Math.max(c.x1, pxc); c.y0 = Math.min(c.y0, pyc); c.y1 = Math.max(c.y1, pyc);
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { var nx = pxc + v[0], ny = pyc + v[1], np = ny * cols + nx; if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && cel[np] === 'foto' && !visto[np]) { visto[np] = 1; fila.push(np); } });
        }
        comps.push(c);
      }
      comps.sort(function (a, c2) { return c2.n - a.n; });
      var grandes = comps.filter(function (c2) { return c2.n / total >= 0.05; }), P = grandes[0], pos = 'nenhuma';
      if (P && nFoto / total >= 0.06) {
        var lw = (P.x1 - P.x0 + 1) / cols, lh = (P.y1 - P.y0 + 1) / rows, cheio = P.n / ((P.x1 - P.x0 + 1) * (P.y1 - P.y0 + 1));
        if (grandes.length >= 3 && grandes[2].n >= P.n * 0.35) pos = 'colagem';
        else if (grandes.length >= 2 && grandes[1].n >= P.n * 0.45) pos = 'duas';
        else if (lw >= 0.85 && lh >= 0.8) pos = 'cheio';
        else if (lw >= 0.85 && P.y0 <= 1) pos = 'topo';
        else if (lw >= 0.85 && P.y1 >= rows - 2) pos = 'base';
        else if (lw < 0.78 && (lh >= 0.8 ? (P.x0 <= 1 || P.x1 >= cols - 2) : lh >= 0.62 && (P.x0 === 0 || P.x1 === cols - 1))) pos = 'lado';
        else pos = cheio >= 0.86 ? 'quadro' : 'recorte';
      }

      /* 4. o fundo: a maior cor chapada, a não ser que a foto tome a arte */
      var fundo = { tipo: 'foto', hex: null };
      if (ordem.length && !(pos === 'cheio' && gs[ordem[0]].n / N < 0.25)) { var fh = hexK(ordem[0]), fs = hslDe(fh); fundo = { tipo: fs.l > 0.8 || (fs.l > 0.66 && fs.s < 0.4) ? 'claro' : fs.l < 0.24 ? 'escuro' : 'cor', hex: fh }; }

      /* 5. o desenho das formas: o contorno de cada mancha de cor (e da foto, quando ela é recortada em
            caixa) é reto, diagonal, de uma curva só (arco) ou de curva e contracurva (onda) */
      var votos = { reto: 0, diagonal: 0, arco: 0, onda: 0 };
      var classe = function (pf, folga) {
        var n = pf.length; if (n < 10) return null;
        var st = 0, sv = 0, stt = 0, stv = 0; pf.forEach(function (o) { st += o[0]; sv += o[1]; stt += o[0] * o[0]; stv += o[0] * o[1]; });
        var a = (n * stv - st * sv) / ((n * stt - st * st) || 1), b0 = (sv - a * st) / n, e = 0; pf.forEach(function (o) { var dd = o[1] - a * o[0] - b0; e += dd * dd; });
        if (Math.sqrt(e / n) <= (folga || 1.1)) return Math.abs(a) < 0.07 ? 'reto' : 'diagonal';
        var passo = Math.max(3, Math.round(n / 8)), mais = 0, menos = 0;
        for (var j = passo; j < n - passo; j++) { var d2 = pf[j - passo][1] + pf[j + passo][1] - 2 * pf[j][1]; if (d2 > 0.6) mais++; else if (d2 < -0.6) menos++; }
        return Math.max(mais, menos) / ((mais + menos) || 1) >= 0.88 ? 'arco' : 'onda';
      };
      var medirForma = function (dentro, soCirculo) {
        var m = new Uint8Array(N), miolo = new Uint8Array(N), a, bx, by, area = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
        for (a = 0; a < N; a++) if (dentro(a)) m[a] = 1;
        /* o miolo tira o que é fino: texto da mesma cor e serrilhado */
        for (by = 2; by < H - 2; by++) for (bx = 2; bx < W - 2; bx++) { if (!m[by * W + bx]) continue; var s = 0; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) s += m[(by + dy) * W + bx + dx]; if (s >= 21) { miolo[by * W + bx] = 1; area++; if (bx < x0) x0 = bx; if (bx > x1) x1 = bx; if (by < y0) y0 = by; if (by > y1) y1 = by; } }
        if (area < N * 0.025) return;
        var larg = x1 - x0 + 1, alt = y1 - y0 + 1, enche = area / (larg * alt), solto = x0 > 4 && x1 < W - 5 && y0 > 4 && y1 < H - 5;
        var em = function (fx, fy) { return miolo[Math.round(y0 + alt * fy) * W + Math.round(x0 + larg * fx)]; };
        if (solto && enche > 0.7 && enche < 0.85 && larg / alt > 0.8 && larg / alt < 1.25 && !em(0.06, 0.06) && !em(0.94, 0.06) && !em(0.06, 0.94) && !em(0.94, 0.94) && em(0.5, 0.1) && em(0.5, 0.9) && em(0.1, 0.5) && em(0.9, 0.5)) { votos.arco += (larg + alt) * 2; return; }
        if (soCirculo) return;
        var esq = [], dir = [], cima = [], baixo = [], pri, ult;
        for (by = y0; by <= y1; by++) { pri = -1; ult = -1; for (bx = x0; bx <= x1; bx++) if (miolo[by * W + bx]) { if (pri < 0) pri = bx; ult = bx; } if (pri > 4) esq.push([by, pri]); if (ult >= 0 && ult < W - 5) dir.push([by, ult]); }
        for (bx = x0; bx <= x1; bx++) { pri = -1; ult = -1; for (by = y0; by <= y1; by++) if (miolo[by * W + bx]) { if (pri < 0) pri = by; ult = by; } if (pri > 4) cima.push([bx, pri]); if (ult >= 0 && ult < H - 5) baixo.push([bx, ult]); }
        [esq, dir, cima, baixo].forEach(function (pf) { var cl = classe(pf); if (cl) votos[cl] += pf.length; });
      };
      var naFoto = {}; for (i = 0; i < N; i++) { if (lab[i] < 0) continue; x = Math.floor((i % W) / C); y = Math.floor(Math.floor(i / W) / C); if (x < cols && y < rows && cel[y * cols + x] === 'foto') naFoto[lab[i]] = (naFoto[lab[i]] || 0) + 1; }
      ordem.slice(fundo.tipo === 'foto' ? 0 : 1).filter(function (j) { return gs[j].n / N >= 0.035 && (naFoto[j] || 0) / gs[j].n < 0.4; }).slice(0, 4).forEach(function (j) { medirForma(function (a) { return lab[a] === j; }); });
      /* a caixa da foto é medida nas células, que aguentam sombra e textura: a borda de dentro é reta, diagonal ou curva */
      if (P && (pos === 'lado' || pos === 'topo' || pos === 'base')) {
        var pf = [], t, u, lim, deLado = pos === 'lado', aoContrario = deLado ? P.x0 > 1 : pos === 'base';
        for (t = deLado ? P.y0 : P.x0; t <= (deLado ? P.y1 : P.x1); t++) { lim = -1; for (u = 0; u < (deLado ? cols : rows); u++) { var w0 = aoContrario ? u : (deLado ? cols : rows) - 1 - u, ci = deLado ? t * cols + w0 : w0 * cols + t; if (dono[ci] === P) { lim = w0; break; } } if (lim >= 0) pf.push([t, lim]); }
        if (pf.length >= 5) {
          var vs = pf.map(function (o2) { return o2[1]; }).sort(function (a, c2) { return a - c2; }), faixa = vs[Math.floor(vs.length * 0.9)] - vs[Math.floor(vs.length * 0.1)];
          var clf = faixa <= 1 ? 'reto' : classe(pf.concat(pf).sort(function (a, c2) { return a[0] - c2[0]; }), 0.7); if (clf !== 'reto' && clf !== 'diagonal' && faixa <= 2) clf = 'reto';
          if (clf) votos[clf] += pf.length * C;
        }
      } else if (P && pos === 'quadro') votos.reto += ((P.x1 - P.x0) + (P.y1 - P.y0) + 2) * C;
      else if (P && pos === 'recorte') medirForma(function (a) { var ax = Math.floor((a % W) / C), ay = Math.floor(Math.floor(a / W) / C); return ax < cols && ay < rows && dono[ay * cols + ax] === P; }, true);
      var tv = votos.reto + votos.diagonal + votos.arco + votos.onda, forma = null;
      if (tv >= 12) forma = votos.arco >= tv * 0.3 && votos.arco >= votos.onda * 1.5 ? 'arco' : votos.onda >= tv * 0.3 ? 'onda' : votos.diagonal >= tv * 0.3 ? 'diagonal' : 'reto';

      /* a linha fina de moldura some na medida pequena: procura por ela numa cópia maior, perto das bordas */
      var W2 = 300, H2 = Math.round(W2 * ar), cv2 = document.createElement('canvas'); cv2.width = W2; cv2.height = H2; var cx2 = cv2.getContext('2d'); cx2.drawImage(im, 0, 0, W2, H2);
      var p2 = cx2.getImageData(0, 0, W2, H2).data;
      var d2px = function (a, b2) { return Math.abs(p2[a] - p2[b2]) + Math.abs(p2[a + 1] - p2[b2 + 1]) + Math.abs(p2[a + 2] - p2[b2 + 2]); };
      var temLinha = function (horizontal, de, ate) {
        var comp = horizontal ? W2 : H2, lim = horizontal ? H2 : W2;
        for (var t = Math.max(5, Math.round(lim * de)); t < Math.min(lim - 5, Math.round(lim * ate)); t++) {
          var ok = 0, tot = 0;
          for (var u = Math.round(comp * 0.2); u < comp * 0.8; u++) { tot++; var a = horizontal ? (t * W2 + u) * 4 : (u * W2 + t) * 4, passo = (horizontal ? W2 : 1) * 16; if (d2px(a, a - passo) > 36 && d2px(a, a + passo) > 36 && d2px(a - passo, a + passo) < 30) ok++; }
          if (ok / tot >= 0.7) return 1;
        }
        return 0;
      };
      if (temLinha(true, 0.02, 0.16) + temLinha(true, 0.84, 0.98) + temLinha(false, 0.02, 0.16) + temLinha(false, 0.84, 0.98) >= 3 && (forma === null || forma === 'reto' || tv < 100)) forma = 'moldura';

      /* 6. o tratamento da foto: sem cor é preto e branco; cor de um matiz só é foto em duas cores */
      var tom = null;
      if (pos !== 'nenhuma') {
        var tot = 0, comCor = 0, neutro = 0, somaS = 0, somaS2 = 0, hist = []; for (k = 0; k < 36; k++) hist[k] = 0;
        for (i = 0; i < total; i++) { if (cel[i] !== 'foto') continue; var cxc = i % cols, cyc = (i - cxc) / cols; for (var v = 0; v < C * C; v += 3) { var o = ((cyc * C + Math.floor(v / C)) * W + cxc * C + v % C) * 4, R = px[o], G = px[o + 1], B = px[o + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), ch = mx - mn; if (mx < 24) continue; tot++; if (mx >= 90 && ch / mx < 0.15) neutro++; if (ch > 16 && ch / mx > 0.25) { comCor++; somaS += ch / mx; somaS2 += (ch / mx) * (ch / mx); var h = mx === R ? ((G - B) / ch + 6) % 6 : mx === G ? (B - R) / ch + 2 : (R - G) / ch + 4; hist[Math.floor(h * 6) % 36]++; } } }
        if (comCor / (tot || 1) < 0.07) tom = 'pb';
        else { var jan = 0, ms = somaS / comCor; for (k = 0; k < 36; k++) jan = Math.max(jan, hist[k] + hist[(k + 1) % 36]); tom = jan / comCor >= 0.96 && comCor / tot >= 0.6 && neutro / tot < 0.06 && Math.sqrt(Math.max(0, somaS2 / comCor - ms * ms)) < 0.13 ? 'duotom' : 'natural'; }
      }

      /* 7. a estrutura do motor mais próxima do que foi medido */
      var estrutura = { nenhuma: nTexto / total >= 0.38 ? 'dicas' : 'L3', recorte: 'L2', cheio: 'L1', quadro: 'L1', base: 'L1', topo: 'noticia', lado: 'sabia', colagem: 'colagem',
        duas: grandes.length > 1 && (grandes[0].y1 - grandes[0].y0 + 1) / rows >= 0.6 && (grandes[1].y1 - grandes[1].y0 + 1) / rows >= 0.6 ? 'antesdepois' : 'comparacao' }[pos];
      var formatos = [['1:1', 1], ['4:5', 1.25], ['3:4', 1.333], ['9:16', 1.778]], formato = ar < 0.85 ? 'deitado' : formatos.slice().sort(function (a, c2) { return Math.abs(a[1] - ar) - Math.abs(c2[1] - ar); })[0][0];
      cb({ formato: formato, fundo: fundo, foto: { pos: pos, pct: Math.round(nFoto / total * 100), tom: tom }, forma: forma, familia: FORMA_FAMILIA[forma] || null, texto: Math.round(nTexto / total * 100), estrutura: estrutura, votos: votos,
        cores: ordem.slice(0, 5).map(function (j) { return { hex: hexK(j), pct: Math.round(gs[j].n / N * 100) }; }) });
    });
  }
  function descreverLeitura(l) { return [l.formato, FUNDO_NOME[l.fundo.tipo], l.fundo.tipo === 'foto' && l.foto.pos === 'cheio' ? null : POS_NOME[l.foto.pos], l.forma ? FORMA_NOME[l.forma] : null, l.foto.tom && l.foto.tom !== 'natural' ? TOM_NOME[l.foto.tom] : null].filter(Boolean).join(' · '); }

  var Cadastro = (function () {
    var d = null, amostra = { layout: 'L3', fundo: 'areia' }, ro = null;
    function passo() { return d.cad.passo; }
    function idx(id) { for (var i = 0; i < ETAPAS.length; i++) if (ETAPAS[i][0] === id) return i; return 0; }
    function rascunhoNovo() {
      var usadas = Object.keys(MARCAS).map(function (k) { return MARCAS[k].trilha; }), livre = [1, 2, 3, 4, 5, 6, 7, 8].filter(function (t) { return usadas.indexOf(t) < 0; })[0] || 3;
      var cor = function (hex, papel) { return { hex: hex, nome: nomeCor(hex), papel: papel, origem: 'Sugerida' }; };
      return { id: 'm' + Date.now(), nome: '', exemplo: false, rascunho: true, trilha: livre, iniciais: '', metaMes: 8, segmento: '', versao: 'v1', aprovadoEm: null, site: '', kit: '',
        icone: null, logos: { coral: null, branca: null }, logoW: 238, logoSubida: false, logoBrancaDerivada: false, logoOpaca: false,
        cores: { coral: cor('#3E63DD', 'Primária e destaque'), caqui: cor('#8A94A6', 'Secundária'), areia: cor('#F2EFE9', 'Fundo claro'), preto: cor('#151515', 'Fundo escuro e texto'), branco: cor('#FFFFFF', 'Neutro') },
        extraidas: [], fonte: 'Inter', fontesAlternativas: ['Rubik', 'Plus Jakarta Sans'], fontesExtras: [], familia: 'faixa', formaNome: 'Faixa',
        layouts: [clone(ESTRUTURAS[0]), clone(ESTRUTURAS[1])], modelos: [], modelosOrigem: 'terceiros', arquivos: [],
        voz: { tom: TONS.proximo, frases: [] }, tom: 'proximo', imagem: 'Fotos reais do cliente ou geradas no estilo dele. Sem texto na imagem.',
        excecoes: [], regras: [], pendencias: [], exemplos: 0, canais: ['instagram'], hashtags: '', apoioPadrao: 'Fale com a gente e saiba mais.', assinatura: 'Chame no WhatsApp.', chamada: 'Saiba mais', aprovador: '',
        acabamento: { foto: 'natural', textura: 'nenhuma', enfeite: 'nenhum' }, adesivos: [],
        cad: { passo: 'cliente', vistos: { cliente: true } } };
    }
    /* sigla, selo e, sem logo enviada, o nome escrito no lugar dela */
    function identidade() {
      var nome = d.nome.trim() || 'cliente', partes = nome.split(/\s+/);
      if (d.editando) return;   /* cliente que já existe mantém sigla, selo e logo */
      d.iniciais = ((partes[0][0] || '') + (partes.length > 1 ? partes[partes.length - 1][0] : (partes[0][1] || ''))).toUpperCase();
      d.kit = nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      d.icone = selo(esc(nome[0].toLowerCase()), d.cores.coral.hex, contrast(d.cores.coral.hex, '#FFFFFF') >= 3 ? '#FFFFFF' : d.cores.preto.hex);
      if (!d.logoSubida) {
        var txt = esc(nome.toLowerCase()), w = Math.max(220, nome.length * 62);
        d.logos = { coral: wordmark(txt, d.cores.coral.hex, w), branca: wordmark(txt, '#FFFFFF', w) }; d.logoW = Math.max(120, Math.min(320, nome.length * 30));
      }
    }
    function setCor(k, hex, origem) { d.cores[k].hex = hex.toUpperCase(); d.cores[k].nome = nomeCor(hex); d.cores[k].origem = origem; if (k === 'coral' || k === 'preto') identidade(); }
    /* propõe o papel de cada cor medida; não mexe no que a pessoa escolheu à mão */
    function sugerirPapeis() {
      var cs = d.extraidas.map(function (c) { return { c: c, x: hslDe(c.hex) }; }); if (!cs.length) return 0;
      var livre = function (k) { return d.cores[k].origem !== 'Informada'; }, n = 0;
      var vivas = cs.filter(function (q) { return q.x.s > 0.25 && q.x.l >= 0.16 && q.x.l <= 0.8; }).sort(function (a, b) { return b.x.s * Math.sqrt(b.c.pct) - a.x.s * Math.sqrt(a.c.pct); });
      if (vivas[0] && livre('coral')) { setCor('coral', vivas[0].c.hex, 'Medida · ' + vivas[0].c.de); n++; }
      var seg = vivas.filter(function (q) { return vivas[0] && distCor(q.c.hex, vivas[0].c.hex) > 70; })[0];
      if (seg && livre('caqui')) { setCor('caqui', seg.c.hex, 'Medida · ' + seg.c.de); n++; }
      var claro = cs.filter(function (q) { return q.x.l > 0.8 && q.x.l < 0.975; }).sort(function (a, b) { return b.c.pct - a.c.pct; })[0];
      if (claro && livre('areia')) { setCor('areia', claro.c.hex, 'Medida · ' + claro.c.de); n++; }
      var escuro = cs.filter(function (q) { return q.x.l < 0.16; }).sort(function (a, b) { return b.c.pct - a.c.pct; })[0];
      if (escuro && livre('preto')) { setCor('preto', escuro.c.hex, 'Medida · ' + escuro.c.de); n++; }
      return n;
    }
    function medir(fontes, de, depois) {
      var falta = fontes.length, achadas = []; if (!falta) return;
      fontes.forEach(function (src) { extrairCores(src, de, function (cs) {
        achadas = achadas.concat(cs);
        if (--falta) return;
        achadas.forEach(function (c) { var igual = d.extraidas.filter(function (e) { return distCor(e.hex, c.hex) < 26; })[0]; if (igual) igual.pct = Math.max(igual.pct, c.pct); else d.extraidas.push(c); });
        var n = sugerirPapeis(); pintar();
        toast(achadas.length ? achadas.length + (achadas.length === 1 ? ' cor medida' : ' cores medidas') + ' ' + de + (n ? '. ' + n + (n === 1 ? ' papel preenchido' : ' papéis preenchidos') + '; confira em Cores.' : '.') : 'Não deu para medir cores nesta imagem.', 'palette');
        if (depois) depois();
      }); });
    }
    /* o que os modelos têm em comum: a família, as estruturas, o fundo, a foto e o formato mais frequentes */
    function moda(vals) { var c = {}, top = null; vals = vals.filter(function (v) { return v !== null && v !== undefined; }); vals.forEach(function (v) { c[v] = (c[v] || 0) + 1; if (top === null || c[v] > c[top]) top = v; }); return top === null ? null : { v: top, n: c[top], de: vals.length }; }
    function resumoLeitura() {
      var ls = d.modelos.map(function (m) { return m.lido; }).filter(Boolean); if (!ls.length) return null;
      var est = []; ls.forEach(function (l) { var e = est.filter(function (q) { return q.id === l.estrutura; })[0]; if (e) e.n++; else est.push({ id: l.estrutura, n: 1, pos: l.foto.pos }); });
      est.sort(function (a, b) { return b.n - a.n; });
      var comFoto = ls.filter(function (l) { return l.foto.pos !== 'nenhuma'; });
      return { n: ls.length, familia: moda(ls.map(function (l) { return l.familia; })), forma: moda(ls.map(function (l) { return l.forma; })), fundo: moda(ls.map(function (l) { return l.fundo.tipo; })),
        formato: moda(ls.map(function (l) { return l.formato; })), tom: comFoto.length ? moda(comFoto.map(function (l) { return l.foto.tom; })) : null, estruturas: est };
    }
    function layoutDe(id) { if (TIPOS[id]) return { id: id, nome: TIPOS[id].nome, uso: TIPOS[id].uso }; var n = clone(ESTRUTURAS.filter(function (e) { return e.id === id; })[0]); if (d.formaNome) n.nome = nomeEstrutura(id, d.familia || 'faixa'); return n; }
    function aplicarLeitura() {
      var r = resumoLeitura(); if (!r) return;
      var antes = { familia: d.familia, formaNome: d.formaNome, layouts: clone(d.layouts), foto: d.acabamento.foto, amostra: clone(amostra) };
      if (r.familia) { d.familia = r.familia.v; d.formaNome = FAMILIAS[d.familia].nome; }
      d.layouts = r.estruturas.map(function (e) { return layoutDe(e.id); }).sort(function (a, b) { var ta = TIPOS[a.id] ? 1 : 0, tb = TIPOS[b.id] ? 1 : 0; return ta - tb || (ta ? 0 : a.id < b.id ? -1 : 1); });
      d.acabamento.foto = r.tom && r.tom.v !== 'natural' && r.tom.n * 2 >= r.tom.de ? r.tom.v : 'natural';
      amostra.layout = r.estruturas[0].id; var fp = r.fundo && { claro: 'areia', escuro: 'preto', cor: 'coral' }[r.fundo.v]; if (fp) amostra.fundo = fp;
      d.leituraAplicada = r.n; pintar();
      toast('Design system montado a partir de ' + r.n + (r.n === 1 ? ' modelo' : ' modelos') + ': ' + (r.familia ? 'família ' + FAMILIAS[d.familia].nome + ', ' : '') + d.layouts.length + (d.layouts.length === 1 ? ' estrutura.' : ' estruturas.') + ' Confira abaixo.', 'sparkle',
        { label: 'Desfazer', run: function () { d.familia = antes.familia; d.formaNome = antes.formaNome; d.layouts = antes.layouts; d.acabamento.foto = antes.foto; amostra = antes.amostra; d.leituraAplicada = 0; pintar(); } });
    }
    /* lê os modelos que ainda não foram lidos; num cliente novo o resultado já entra no design system */
    function lerModelos(aplicar) {
      var falta = d.modelos.filter(function (m) { return m.lido === undefined; }), n = falta.length;
      if (!n) { if (aplicar) aplicarLeitura(); else renderRail(); return; }
      falta.forEach(function (m) { lerModelo(m.src, function (l) { m.lido = l; if (--n) return; if (aplicar) aplicarLeitura(); else renderRail(); if (d.modelosOrigem === 'marca') medir(d.modelos.map(function (x) { return x.src; }), 'dos modelos'); }); });
    }
    function sAmostra(layout, fundo, mais) {
      var L = layout || amostra.layout;
      var o = { layout: L, fundo: L === 'L1' ? 'preto' : (fundo || amostra.fundo), titulo: 'Seu título\naqui.', destaque: 'aqui.', apoio: d.apoioPadrao || 'Uma frase curta de apoio.',
        tamanho: L === 'L3' ? 110 : 84, peso: L === 'L3' ? 700 : 600, foto: L === 'L2' ? 'estudio' : 'cozinha', cta: L === 'L2' ? 'pilula' : L === 'L1' ? 'circulo' : 'seta', icone: L === 'L1' ? 'arrow-right' : null,
        alinhamento: L === 'L2' ? 'centro' : 'esquerda', logoPos: L === 'L2' ? 'centro' : 'esquerda', lacoCaminho: L === 'L2' ? 'volta' : L === 'L1' ? 'gancho' : (d.formaNome ? 'faixa' : 'gancho'), lacoEspessura: L === 'L3' ? (d.formaNome ? 240 : 260) : 170, moldura: L === 'L1', rodape: L === 'L3' };
      if (TIPOS[L]) { o = sTipo(L, { fundo: TIPOS[L].escuro ? 'preto' : (fundo || amostra.fundo), foto: TIPOS[L].foto === 'recorte' || TIPOS[L].foto === 'avatar' ? 'estudio' : 'cozinha', foto2: 'faceid', foto3: 'relogio' }); if (L === 'pergunta' && d.kit) o.hashtag = '#' + d.kit.replace(/-/g, '') + 'responde'; }
      o.lacoCor = o.fundo === 'coral' ? 'areia' : 'coral';
      if (mais) Object.keys(mais).forEach(function (k) { o[k] = mais[k]; });
      return post('x', 'x', 'rascunho', 1, 'x', sExemplo(d, o)).s;
    }
    /* o que ainda falta confirmar: vira a lista de pendências da marca */
    function pendencias() {
      var out = [], c = d.cores;
      if (!d.logoSubida) out.push('Subir a logo: por enquanto o nome escrito faz as vezes dela');
      if (d.logoOpaca) out.push('A logo tem fundo: pedir a versão em SVG ou PNG transparente');
      if (d.logoBrancaDerivada) out.push('Confirmar a logo branca, derivada da logo enviada');
      if (!Object.keys(c).some(function (k) { return c[k].origem.indexOf('Medida') === 0 || c[k].origem === 'Informada'; })) out.push('Confirmar as cores: nenhuma foi medida nem informada');
      if (d.modelos.length && d.modelosOrigem === 'terceiros') out.push('Modelos de terceiros: valem só como estrutura, sem cor, logo ou rosto');
      if (!d.modelos.length) out.push('Sem modelos de referência: as estruturas vieram das prontas');
      if (contrast(c.coral.hex, c.areia.hex) < 3) out.push('Destaque fraco sobre o fundo claro (' + ratio(c.coral.hex, c.areia.hex) + ':1): só em título grande');
      if (contrast(c.coral.hex, c.preto.hex) < 3) out.push('Destaque fraco sobre o fundo escuro (' + ratio(c.coral.hex, c.preto.hex) + ':1)');
      if (!d.voz.frases.length) out.push('Frases da marca, para o Eazy pegar a voz');
      if (!d.site.trim()) out.push('Site ou perfil do cliente');
      if (!d.arquivos.length) out.push('Fotos reais do cliente');
      var cp = contaProva(); if (!prova().rodada) out.push('Prova não feita: nenhuma arte de teste foi julgada'); else if (cp.falta) out.push('Prova incompleta: ' + cp.falta + (cp.falta === 1 ? ' arte' : ' artes') + ' sem julgar');
      return out;
    }
    function impedimentos() { var out = []; if (!d.nome.trim()) out.push(['cliente', 'O nome do cliente']); if (!d.layouts.length) out.push(['modelos', 'Pelo menos uma estrutura']); if (contrast(d.cores.preto.hex, d.cores.areia.hex) < 4.5) out.push(['cores', 'O texto não se lê sobre o fundo claro']); var cf = prova().rodada ? contaProva().fora : 0; if (cf) out.push(['prova', cf + (cf === 1 ? ' arte da prova está' : ' artes da prova estão') + ' fora do padrão']); return out; }

    function abrir(id) {
      var m = MARCAS[id];
      if (!m) { d = rascunhoNovo(); MARCAS[d.id] = d; identidade(); history.replaceState(null, '', '#/marcas/' + d.id + '/editar'); }
      else if (m.rascunho) d = m;
      else if (!d || d.editando !== id) { d = clone(m); d.editando = id; if (d.logoSubida === undefined) d.logoSubida = true; if (!d.acabamento) d.acabamento = { foto: 'natural', textura: 'nenhuma', enfeite: 'nenhum' }; d.adesivos = d.adesivos || []; d.cad = { passo: 'revisar', vistos: {} }; ETAPAS.forEach(function (e) { d.cad.vistos[e[0]] = true; }); d.extraidas = d.extraidas || []; d.modelos = d.modelos || []; d.arquivos = d.arquivos || []; d.fontesExtras = d.fontesExtras || []; d.tom = d.tom || 'proximo'; d.modelosOrigem = d.modelosOrigem || 'terceiros'; }
      amostra = { layout: d.layouts.some(function (l) { return l.id === 'L3'; }) ? 'L3' : (d.layouts[0] ? d.layouts[0].id : 'L3'), fundo: 'areia' };
      render();
    }
    function irPara(id) {
      if (id !== 'cliente' && !d.nome.trim()) { d.cad.passo = 'cliente'; render(); var f = $('[data-c="nome"]'); if (f) { f.setAttribute('aria-invalid', 'true'); f.focus(); } toast('Diga o nome do cliente para seguir.', 'info'); return; }
      d.cad.passo = id; d.cad.vistos[id] = true; render();
    }
    function etapaTab(id) {
      var i = idx(id), atual = passo() === id, feito = d.cad.vistos[id] && !atual;
      return '<button class="ez-tab step" type="button" role="tab" data-etapa="' + id + '" aria-selected="' + atual + '"' + (atual ? ' aria-current="step"' : '') + '><span class="step-n' + (atual ? ' step-n--on' : feito ? ' step-n--done' : '') + '">' + (feito ? icon('check', 'caption') : (i + 1)) + '</span>' + ETAPAS[i][1] + '</button>';
    }
    function render() {
      var edit = !!d.editando, nome = d.nome.trim();
      var html = '<div class="ez-screen" style="padding-bottom:0;flex:none;gap:var(--spacing)"><header class="eaz-tela-head"><button class="ez-button ez-button--quiet ez-button--compact eaz-voltar" type="button" data-go="' + (edit ? '#/marcas/' + d.editando : '#/marcas') + '">' + icon('caret-left') + (edit ? esc(MARCAS[d.editando].nome) : 'Marcas') + '</button>' +
        '<div class="eaz-tela-titulo"><div class="eaz-linhas"><h1 class="ez-title" data-titulo>' + esc(edit ? 'Editar o design system' : nome || 'Novo cliente') + '</h1><p class="ez-footnote ez-secondary">' + (edit ? 'Vira a versão ' + versaoSeguinte(MARCAS[d.editando].versao) + ' quando você aprovar. Até lá, os posts seguem a ' + MARCAS[d.editando].versao + '.' : 'O design system nasce do material do cliente e só libera os posts depois de aprovado.') + '</p></div>' +
        (edit ? '' : '<span class="ez-tag" style="align-self:center">Em cadastro</span>') + '</div></header>' +
        '<div class="ez-tabs steps" role="tablist" aria-label="Etapas do cadastro">' + ETAPAS.map(function (e) { return etapaTab(e[0]); }).join('') + '</div></div>' +
        '<div class="editor"><div class="editor-stage">' + (passo() === 'prova' ? folhaHTML() : '<div class="editor-canvas"><div class="art-frame" id="art-host"></div></div>' +
        '<div class="ez-control-row"><div class="ez-cluster"><span class="ez-footnote ez-secondary">Amostra ao vivo</span><div class="ez-pills">' + ESTRUTURAS.map(function (e) { return '<button class="ez-pill ez-pill--compact" type="button" data-am-l="' + e.id + '" aria-pressed="' + (amostra.layout === e.id) + '">' + e.nome.split(' ')[0] + '</button>'; }).join('') +
          '<button class="ez-pill ez-pill--compact" type="button" data-am-mais aria-pressed="' + !!TIPOS[amostra.layout] + '">' + (TIPOS[amostra.layout] ? esc(TIPOS[amostra.layout].nome) : 'Tipos de post') + icon('caret-down', 'caption') + '</button></div></div>' +
        '<div class="swatches" role="radiogroup" aria-label="Fundo da amostra">' + ['areia', 'preto', 'coral'].map(function (k) { return '<button class="swatch" type="button" role="radio" data-am-f="' + k + '" aria-checked="' + (amostra.fundo === k) + '" title="' + esc(d.cores[k].nome) + '" style="background:' + d.cores[k].hex + '"' + (amostra.layout === 'L1' || (TIPOS[amostra.layout] && TIPOS[amostra.layout].escuro) ? ' disabled' : '') + '></button>'; }).join('') + '</div></div>') + '</div>' +
        '<aside class="editor-rail" aria-label="Etapa do cadastro"><div class="rail-body" id="rail"></div><div class="rail-foot" id="rail-foot"></div></aside></div>' +
        eazyField({ placeholder: 'Pergunte ao Eazy: "que modelos eu subo?"' });
      /* se o design system mudou depois da prova, as artes já estão no padrão novo e pedem outro olhar */
      if (passo() === 'prova' && prova().rodada && prova().hash !== assinaturaDS()) { var antes = contaProva(); prova().hash = assinaturaDS(); prova().v = {}; if (antes.ok + antes.fora) toast('O design system mudou desde a prova. As artes já estão no padrão novo: julgue de novo.', 'arrow-clockwise'); html = html.replace(/<div class="editor-stage">[\s\S]*?<aside class="editor-rail"/, '<div class="editor-stage">' + folhaHTML() + '</div><aside class="editor-rail"'); }
      main().innerHTML = html;
      pintar(); bindProva();
      $$('[data-etapa]').forEach(function (b) { b.onclick = function () { irPara(b.dataset.etapa); }; });
      $$('[data-am-l]').forEach(function (b) { b.onclick = function () { amostra.layout = b.dataset.amL; render(); }; });
      $$('[data-am-mais]').forEach(function (b) { b.onclick = function () { openMenu(b, [{ label: 'Ver a amostra como' }].concat(Object.keys(TIPOS).map(function (k) { return { nome: TIPOS[k].nome, v: k, checked: amostra.layout === k }; })), function (it) { amostra.layout = it.v; render(); }); }; });
      $$('[data-am-f]').forEach(function (b) { b.onclick = function () { amostra.fundo = b.dataset.amF; render(); }; });
      bindEazy(main(), function (q) {
        if (/modelo|refer|pinterest/i.test(q)) return { texto: 'Suba de 3 a 20 artes. Se são do próprio cliente, marque "Da própria marca" e as cores delas também entram. Se são referências de terceiros, do Pinterest ou de outras marcas, o eazymidia tira só a estrutura: onde ficam o título, a foto e a logo.', propostas: [{ nome: 'Ir para Modelos', icone: 'image', run: function () { irPara('modelos'); } }] };
        if (/cor|paleta/i.test(q)) return { texto: 'As cores podem vir de três lugares: medidas da logo, medidas de uma imagem que você subir, ou escolhidas à mão. Cada cor ganha um papel, e a amostra ao lado mostra o resultado na hora.', propostas: [{ nome: 'Ir para Cores', icone: 'palette', run: function () { irPara('cores'); } }] };
        var f = pendencias();
        return { texto: f.length ? 'Faltam confirmar ' + f.length + ' coisas neste cadastro. Nenhuma impede a aprovação: cada uma vira uma pendência da marca.' : 'O cadastro está completo. Revise e aprove.', propostas: [{ nome: 'Ir para a revisão', icone: 'list-checks', run: function () { irPara('revisar'); } }] };
      });
      if (ro) ro.disconnect(); ro = new ResizeObserver(function () { if (d) fitArt($('#art-host'), sAmostra()); }); ro.observe($('.editor-canvas'));
    }
    function pintarArte() { var h = $('#art-host'); if (!h) return; var s = sAmostra(); h.innerHTML = renderArt(d, s); fitArt(h, s); }
    function pintar() { pintarArte(); renderRail(); var t = $('[data-titulo]'); if (t && !d.editando) t.textContent = d.nome.trim() || 'Novo cliente'; }
    function leituraHTML() {
      var r = resumoLeitura(); if (!r) return '';
      var de = function (m, sufixo) { return m.n + ' de ' + m.de + (sufixo || ''); }, tag = function (t) { return '<span class="ez-tag">' + esc(t) + '</span>'; };
      return '<div class="ez-card ez-card--grouped leitura" style="padding:0">' +
        setting('Desenho das formas', r.forma ? FORMA_NOME[r.forma.v].charAt(0).toUpperCase() + FORMA_NOME[r.forma.v].slice(1) + ' em ' + de(r.forma, r.forma.de < r.n ? ' com forma medida' : '') + '.' : 'Não deu para medir uma forma nestes modelos. Escolha a família abaixo.', r.familia ? tag('Família ' + FAMILIAS[r.familia.v].nome) : tag('Sem leitura')) +
        setting('Estruturas', (function (tx) { return tx.charAt(0).toUpperCase() + tx.slice(1); })(r.estruturas.map(function (e) { return POS_NOME[e.pos] + ' (' + e.n + ')'; }).join(', ')) + '.', tag(r.estruturas.length + (r.estruturas.length === 1 ? ' estrutura' : ' estruturas'))) +
        setting('Fundo', FUNDO_NOME[r.fundo.v].charAt(0).toUpperCase() + FUNDO_NOME[r.fundo.v].slice(1) + ' em ' + de(r.fundo) + '.', tag(r.fundo.v === 'claro' ? 'Claro' : r.fundo.v === 'escuro' ? 'Escuro' : r.fundo.v === 'cor' ? 'De cor' : 'Foto')) +
        (r.tom ? setting('Foto', TOM_NOME[r.tom.v].charAt(0).toUpperCase() + TOM_NOME[r.tom.v].slice(1) + ' em ' + de(r.tom, ' com foto') + '.', tag(FOTO_TOM[r.tom.v])) : '') +
        setting('Formato', r.formato.v + ' em ' + de(r.formato) + '.', tag(r.formato.v)) + '</div>' +
        '<div class="ez-cluster"><button class="ez-button ez-button--' + (d.leituraAplicada ? 'outline' : 'primary') + ' ez-button--small" type="button" data-aplicar-leitura>' + icon('sparkle') + (d.leituraAplicada ? 'Aplicar de novo' : 'Aplicar ao design system') + '</button></div>' +
        '<span class="ez-field-hint">A leitura mede o que dá para medir na imagem: o formato, o fundo, onde fica a foto, o desenho das formas e o tratamento da foto. A fonte, o que está escrito e o assunto do post (oferta, dica, evento) não saem da medida: marque os tipos mais abaixo. No produto, quem lê os modelos é um modelo de visão.</span>';
    }
    function sec(titulo, corpo) { return '<section class="rail-section"><p class="ez-section-label">' + esc(titulo) + '</p>' + corpo + '</section>'; }
    function mini(layout, fundo, fam) { return '<span class="choice-thumb mini-art" aria-hidden="true" data-cad-mini="' + layout + '" data-fundo="' + (fundo || 'areia') + '"' + (fam ? ' data-fam="' + fam + '"' : '') + '></span>'; }
    function logoTiles() {
      return '<div class="choices">' + [['areia', d.logos.coral, 'Fundo claro'], ['coral', d.logos.branca, 'Sobre a cor'], ['preto', d.logos.branca, 'Fundo escuro']].map(function (t) { return '<div class="ez-stack" style="gap:var(--spacing-xs)"><div class="logo-tile cad-logo" style="background:' + d.cores[t[0]].hex + '"><img src="' + t[1] + '" alt=""></div><span class="ez-footnote ez-secondary">' + t[2] + '</span></div>'; }).join('') + '</div>';
    }
    function renderRail() {
      var ps = passo(), html = '', c = d.cores;
      var campo = function (rot, k, ph, dica) { return field(rot, '<input class="ez-input ez-input--compact" data-c="' + k + '" value="' + esc(d[k] || '') + '" placeholder="' + esc(ph || '') + '">', dica); };
      if (ps === 'cliente') {
        var usadas = {}; Object.keys(MARCAS).forEach(function (k) { if (MARCAS[k] !== d && k !== d.editando) usadas[MARCAS[k].trilha] = MARCAS[k].nome; });
        html = sec('Quem é o cliente', campo('Nome', 'nome', 'Padaria Central') + campo('Segmento', 'segmento', 'Padaria e café de bairro') + campo('Site ou perfil', 'site', 'padariacentral.com.br') + campo('Quem aprova os posts', 'aprovador', 'Helena Prado', 'Recebe o link de aprovação. Não precisa de conta.')) +
          sec('Cor na agenda', '<div class="swatches" role="radiogroup">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (t) { return '<button class="swatch" type="button" role="radio" data-trilha="' + t + '" aria-checked="' + (d.trilha === t) + '" title="' + (usadas[t] ? 'Em uso: ' + esc(usadas[t]) : 'Livre') + '" style="background:var(--agenda-pessoa-' + t + ')' + (usadas[t] ? ';opacity:0.4' : '') + '"></button>'; }).join('') + '</div><span class="ez-field-hint">Identifica o cliente na agenda, na galeria e nos filtros. As apagadas já estão em uso.</span>') +
          sec('Onde e quanto publica', '<span class="ez-field-label">Canais</span><div class="ez-pills">' + Object.keys(CANAIS).map(function (k) { return '<button class="ez-pill ez-pill--compact" type="button" data-canal="' + k + '" aria-pressed="' + (d.canais.indexOf(k) >= 0) + '">' + CANAIS[k] + '</button>'; }).join('') + '</div>' +
            '<div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense ez-secondary">Posts por mês</span><span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-meta="-1" aria-label="Menos">' + icon('minus') + '</button><span class="stepper-value">' + d.metaMes + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-meta="1" aria-label="Mais">' + icon('plus') + '</button></span></div>');
      } else if (ps === 'logo') {
        html = sec('Logo', (d.logoSubida ? logoTiles() +
            (d.logoOpaca ? '<div class="ez-banner" style="align-items:flex-start">' + icon('warning') + '<span>Esta logo tem fundo. Para ficar sobre cor e sobre foto, peça ao cliente a versão em SVG ou PNG transparente.</span></div>' : d.logoBrancaDerivada ? '<span><span class="ez-tag ez-tag--attention">Branca derivada da logo enviada, falta confirmar</span></span>' : '') +
            '<div class="ez-cluster"><button class="ez-button ez-button--secondary ez-button--small" type="button" data-up="logo">' + icon('upload-simple') + 'Trocar a logo</button><button class="ez-button ez-button--outline ez-button--small" type="button" data-medir="logo">' + icon('palette') + 'Medir as cores de novo</button></div>'
          : '<div class="ez-card"><div class="ez-empty">' + icon('image', 'display') + '<p class="ez-empty-title">Suba a logo do cliente</p><p class="ez-empty-text">SVG ou PNG com fundo transparente. As cores dela são medidas na hora. Sem logo, o nome escrito faz as vezes dela.</p><button class="ez-button ez-button--primary ez-button--compact" type="button" data-up="logo">' + icon('upload-simple') + 'Subir a logo</button></div></div>')) +
          sec('Fotos e arquivos do cliente', (d.arquivos.length ? '<div class="modelo-grade">' + d.arquivos.map(function (a, i) { return '<div class="modelo-item"><img src="' + a.src + '" alt="' + esc(a.nome) + '"><button class="ez-icon-button ez-icon-button--small modelo-x" type="button" data-tirar-arq="' + i + '" aria-label="Tirar ' + esc(a.nome) + '">' + icon('x') + '</button></div>'; }).join('') + '</div>' : '') +
            '<div><button class="ez-button ez-button--outline ez-button--small" type="button" data-up="arquivos">' + icon('upload-simple') + 'Subir fotos</button></div><span class="ez-field-hint">Produto, loja, equipe. Entram na biblioteca e aparecem no editor, na etapa Imagem.</span>');
      } else if (ps === 'cores') {
        var pares = [['Texto sobre o fundo claro', c.preto.hex, c.areia.hex, 4.5], ['Destaque sobre o fundo claro', c.coral.hex, c.areia.hex, 3], ['Texto sobre o fundo escuro', c.areia.hex, c.preto.hex, 4.5], ['Destaque sobre o fundo escuro', c.coral.hex, c.preto.hex, 3], ['Texto sobre a cor primária', contrast(c.preto.hex, c.coral.hex) >= contrast(c.branco.hex, c.coral.hex) ? c.preto.hex : c.branco.hex, c.coral.hex, 3]];
        html = sec('De onde tirar as cores', '<div class="ez-cluster"><button class="ez-button ez-button--secondary ez-button--small" type="button" data-medir="logo"' + (d.logoSubida ? '' : ' disabled title="Suba a logo primeiro"') + '>' + icon('palette') + 'Medir da logo</button><button class="ez-button ez-button--secondary ez-button--small" type="button" data-up="paleta">' + icon('upload-simple') + 'Medir de uma imagem</button>' +
            (d.modelos.length && d.modelosOrigem === 'marca' ? '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-medir="modelos">' + icon('image') + 'Medir dos modelos</button>' : '') + '</div><span class="ez-field-hint">Uma foto da fachada, um cartão, uma embalagem. Ou escolha cada cor à mão, logo abaixo.</span>') +
          (d.extraidas.length ? sec('Cores medidas', '<div class="cor-medidas">' + d.extraidas.map(function (e, i) { return '<button class="ez-pill ez-pill--compact" type="button" data-ex="' + i + '" title="Medida ' + esc(e.de) + '"><span class="cli-dot" style="background:' + e.hex + ';box-shadow:inset 0 0 0 1px var(--separator-strong)"></span><span class="ez-tnum">' + e.hex + '</span> <span class="ez-secondary ez-tnum">' + e.pct + '%</span></button>'; }).join('') + '</div><span class="ez-field-hint">Toque numa cor para dar um papel a ela.</span>') : '') +
          sec('O papel de cada cor', PAPEIS_COR.map(function (p) { var x = c[p[0]]; return '<div class="cor-linha"><label class="swatch cor-input" style="background:' + x.hex + '" title="Escolher a cor"><input type="color" value="' + x.hex.toLowerCase() + '" data-cor="' + p[0] + '" aria-label="' + p[1] + '"></label>' +
            '<div class="eaz-linhas eaz-min0 ez-grow"><span class="ez-dense" style="font-weight:500">' + p[1] + '</span><span class="ez-footnote ez-secondary">' + p[2] + '</span><span class="ez-footnote ez-tertiary cor-origem">' + esc(x.nome) + ' · ' + esc(x.origem.toLowerCase()) + '</span></div>' +
            '<input class="ez-input ez-input--compact cor-hex" data-hex="' + p[0] + '" value="' + x.hex + '" maxlength="7" aria-label="Hex de ' + p[1] + '"></div>'; }).join('')) +
          sec('Contraste', '<div class="ez-rows">' + pares.map(function (p) { var r = contrast(p[1], p[2]), ok = r >= p[3]; return '<div class="ez-row"><span class="ez-row-icon' + (ok ? ' ez-row-icon--brand' : '') + '">' + icon(ok ? 'check-circle' : 'warning', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title"' + (ok ? '' : ' style="font-weight:500"') + '>' + p[0] + '</span><span class="ez-row-context">' + ratio(p[1], p[2]) + ':1' + (ok ? '' : ' · pede ' + String(p[3]).replace('.', ',') + ':1') + '</span></span><span class="cor-par" style="background:' + p[2] + ';color:' + p[1] + '">Aa</span></div>'; }).join('') + '</div>');
      } else if (ps === 'modelos') {
        html = sec('Modelos de referência', (d.modelos.length ?
            '<div class="ez-field"><span class="ez-field-label">Estes modelos são</span>' + segmented('origem', [['marca', 'Da própria marca'], ['terceiros', 'De terceiros']], d.modelosOrigem) + '</div>' +
            '<div class="ez-banner" style="align-items:flex-start">' + icon(d.modelosOrigem === 'terceiros' ? 'shield-check' : 'info') + '<span>' + (d.modelosOrigem === 'terceiros' ? 'De referência de terceiros (Pinterest, outras marcas) o eazymidia tira só a estrutura: onde fica a foto, o desenho das formas, o fundo. Cor, logo, texto e rosto delas não entram nas artes. Se estas artes são do próprio cliente, troque acima.' : 'Das artes do próprio cliente saem a estrutura e também as cores, que já foram medidas. Confira os papéis em Cores.') + '</span></div>' +
            '<div class="modelo-grade">' + d.modelos.map(function (a, i) { return '<div class="modelo-item"><img src="' + a.src + '" alt="' + esc(a.nome) + '"><button class="ez-icon-button ez-icon-button--small modelo-x" type="button" data-tirar-mod="' + i + '" aria-label="Tirar ' + esc(a.nome) + '">' + icon('x') + '</button><span class="ez-footnote ez-secondary modelo-lido">' + (a.lido === undefined ? 'Lendo...' : a.lido ? esc(descreverLeitura(a.lido)) : 'Não deu para ler esta imagem.') + '</span></div>'; }).join('') + '</div>' +
            '<div class="ez-cluster"><button class="ez-button ez-button--outline ez-button--small" type="button" data-up="modelos">' + icon('upload-simple') + 'Subir mais</button>' + (d.modelosOrigem === 'marca' ? '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-medir="modelos">' + icon('palette') + 'Medir as cores deles</button>' : '') + '</div>' + leituraHTML()
          : '<div class="ez-card"><div class="ez-empty">' + icon('image-square', 'display') + '<p class="ez-empty-title">Suba os modelos</p><p class="ez-empty-text">Artes que o cliente já usa, ou referências que você achou, do Pinterest ou de outras marcas. De 3 a 20.</p><button class="ez-button ez-button--primary ez-button--compact" type="button" data-up="modelos">' + icon('upload-simple') + 'Subir modelos</button></div></div>')) +
          (d.editando && !d.formaNome ? '' : sec('Família das artes', '<div class="choices choices--quatro" role="radiogroup">' + Object.keys(FAMILIAS).map(function (k) { return '<button class="choice" type="button" role="radio" data-familia="' + k + '" aria-checked="' + ((d.familia || 'faixa') === k) + '">' + mini('L3', 'areia', k) + '<span class="ez-footnote" style="font-weight:500">' + FAMILIAS[k].nome + '</span></button>'; }).join('') + '</div>' +
            '<span class="ez-field-hint">' + FAMILIAS[d.familia || 'faixa'].dica + ' A família é o desenho que acompanha a marca em todas as artes.</span>')) +
          sec('Estruturas das artes', '<div class="choices">' + ESTRUTURAS.map(function (e) { var on = d.layouts.some(function (l) { return l.id === e.id; }); return '<button class="choice" type="button" role="checkbox" data-estrutura="' + e.id + '" aria-checked="' + on + '">' + mini(e.id) + '<span class="ez-footnote" style="font-weight:500">' + (d.formaNome ? nomeEstrutura(e.id, d.familia || 'faixa') : e.nome.replace('faixa', 'laço')) + '</span><span class="ez-footnote ez-secondary">' + e.uso + '</span></button>'; }).join('') + '</div>' +
            '<span class="ez-field-hint">' + (d.leituraAplicada ? 'As estruturas e os tipos marcados vieram da leitura dos modelos. Marque ou tire o que quiser.' : d.modelos.length ? 'Aplique a leitura dos modelos, acima, ou marque você.' : 'Sem modelos, comece por estas estruturas prontas, já nas cores do cliente.') + ' Cada estrutura marcada vira um layout do design system.</span>') +
          sec('Tipos de post', '<div class="choices">' + Object.keys(TIPOS).map(function (k) { var on = d.layouts.some(function (l) { return l.id === k; }); return '<button class="choice" type="button" role="checkbox" data-tipo="' + k + '" aria-checked="' + on + '">' + mini(k) + '<span class="ez-footnote" style="font-weight:500">' + TIPOS[k].nome + '</span><span class="ez-footnote ez-secondary">' + TIPOS[k].uso + '</span></button>'; }).join('') + '</div>' +
            '<span class="ez-field-hint">Os tipos são os posts que este cliente faz com frequência. Cada um já vem com os blocos certos: lista, preço, data, local, pergunta. O desenho segue a família e as cores escolhidas.</span>');
      } else if (ps === 'acabamento') {
        var acb = d.acabamento, par = function (o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); };
        html = '<p class="ez-callout">O acabamento vale para todas as artes do cliente. Troque o tipo da amostra ao lado para ver em cada um.</p>' +
          sec('Foto', segmented('ac-foto', par(FOTO_TOM), acb.foto) + '<span class="ez-field-hint">' + (acb.foto === 'duotom' ? 'A foto fica em preto e branco com a cor primária por cima. Pessoa recortada continua em preto e branco, na frente da cor. A logo e os adesivos não mudam.' : acb.foto === 'pb' ? 'A foto fica em preto e branco. A cor vem das formas e do texto.' : 'A foto entra como foi enviada ou gerada.') + '</span>') +
          sec('Textura', '<div class="ez-pills" role="radiogroup">' + par(TEXTURA_NOME).map(function (o) { return '<button class="ez-pill ez-pill--compact" type="button" data-ac-textura="' + o[0] + '" aria-pressed="' + (acb.textura === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' + '<span class="ez-field-hint">Uma camada por cima da arte inteira. Papel e grão tiram o ar de tela; retícula e linhas dão ritmo ao fundo.</span>') +
          sec('Enfeites', segmented('ac-enfeite', par(ENFEITE_NOME), acb.enfeite) + '<span class="ez-field-hint">Pequenos desenhos nos cantos, nas cores da marca. Ficam atrás do texto.</span>') +
          sec('Adesivos do cliente', (d.adesivos.length ? '<div class="modelo-grade">' + d.adesivos.map(function (a, i) { return '<div class="modelo-item modelo-item--adesivo"><img src="' + a.src + '" alt="' + esc(a.nome) + '"><button class="ez-icon-button ez-icon-button--small modelo-x" type="button" data-tirar-ade="' + i + '" aria-label="Tirar ' + esc(a.nome) + '">' + icon('x') + '</button></div>'; }).join('') + '</div>' : '') +
            '<div><button class="ez-button ez-button--outline ez-button--small" type="button" data-up="adesivos">' + icon('upload-simple') + 'Subir adesivos</button></div><span class="ez-field-hint">Mascote, selo, ilustração, elemento 3D: imagens em PNG sem fundo. No editor, cada post escolhe um e o canto onde ele fica. Três adesivos prontos já vêm nas cores da marca.</span>');
      } else if (ps === 'voz') {
        var fontes = ['Inter', 'Rubik', 'Plus Jakarta Sans', 'Oswald', 'Bebas Neue', 'DM Serif Display'].concat(d.fontesExtras);
        html = sec('Fonte', '<div class="ez-stack" style="gap:var(--spacing-s)">' + fontes.map(function (f) { return '<button class="ez-card ez-card--tappable fonte-op" type="button" role="radio" data-fonte="' + esc(f) + '" aria-checked="' + (d.fonte === f) + '"><span class="fonte-aa" style="font-family:\'' + f + '\'">Seu título aqui.</span><span class="ez-footnote ez-secondary">' + esc(f) + '</span></button>'; }).join('') + '</div>' +
            '<div><button class="ez-button ez-button--outline ez-button--small" type="button" data-up="fonte">' + icon('upload-simple') + 'Subir o arquivo da fonte</button></div><span class="ez-field-hint">TTF, OTF ou WOFF, se o cliente tem fonte própria.</span>') +
          sec('Tom de voz', segmented('tom', [['proximo', 'Próximo'], ['neutro', 'Neutro'], ['formal', 'Formal']], d.tom) + '<span class="ez-field-hint" data-tom-dica>' + esc(TONS[d.tom]) + '</span>' +
            field('Frases da marca', '<textarea class="ez-input" rows="3" data-frases placeholder="Pão quente, todo dia.">' + esc(d.voz.frases.join('\n')) + '</textarea>', 'Uma por linha. Slogan, frases do site, jeito de falar.')) +
          sec('Nas artes e nas legendas', campo('Chamada do botão', 'chamada', 'Encomendar', 'Até 3 palavras.') + campo('Frase de apoio padrão', 'apoioPadrao', 'Passe na loja ou peça pelo WhatsApp.') + campo('Fecho da legenda', 'assinatura', 'Encomende pelo WhatsApp.') + campo('Hashtags fixas', 'hashtags', '#padariacentral #paoquente'));
      } else if (ps === 'prova') {
        html = provaRail();
      } else {
        var falta = d.editando ? (d.pendencias || []).filter(function (x) { return !x.feito; }).map(function (x) { return x.t; }) : pendencias(), imp = impedimentos();
        var linha = function (ir, tit, ctx, extra) { return '<button class="ez-row" type="button" data-ir="' + ir + '" style="width:100%;text-align:left"><span class="ez-row-body"><span class="ez-row-title">' + tit + '</span><span class="ez-row-context" style="white-space:normal">' + ctx + '</span></span>' + (extra || '') + icon('caret-right') + '</button>'; };
        html = '<p class="ez-callout">' + (d.editando ? 'Confira as mudanças. Ao aprovar, a ' + esc(d.nome) + ' passa para a versão ' + versaoSeguinte(MARCAS[d.editando].versao) + ' e os próximos posts seguem o padrão novo.' : 'Este é o design system da ' + esc(d.nome.trim() || 'marca') + '. Depois de aprovado, ele guia todas as artes deste cliente.') + '</p>' +
          (imp.length ? sec('Para aprovar falta', '<div class="ez-rows">' + imp.map(function (x) { return '<button class="ez-row" type="button" data-ir="' + x[0] + '" style="width:100%;text-align:left"><span class="ez-row-icon">' + icon('warning', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title" style="font-weight:500">' + x[1] + '</span></span>' + icon('caret-right') + '</button>'; }).join('') + '</div>') : '') +
          sec('O design system', '<div class="ez-rows">' +
            linha('cliente', 'Cliente', esc((d.segmento || 'Sem segmento') + ' · aprova: ' + (d.aprovador || 'ninguém definido') + ' · ' + d.metaMes + ' posts por mês'), '<span class="cli-dot" style="background:var(--agenda-pessoa-' + d.trilha + ')"></span>') +
            linha('logo', 'Logo', d.logoSubida ? (d.logoOpaca ? 'Enviada, com fundo' : 'Enviada' + (d.logoBrancaDerivada ? ', com a branca derivada' : '')) + (d.arquivos.length ? ' · ' + d.arquivos.length + ' fotos' : '') : 'Ainda sem logo: usa o nome escrito') +
            linha('cores', 'Cores', PAPEIS_COR.slice(0, 4).map(function (p) { return esc(c[p[0]].nome); }).join(', '), '<span class="ez-cluster" style="gap:2px">' + PAPEIS_COR.map(function (p) { return '<span class="cli-dot" style="background:' + c[p[0]].hex + ';box-shadow:inset 0 0 0 1px var(--separator-strong)"></span>'; }).join('') + '</span>') +
            linha('modelos', 'Modelos e estruturas', (d.modelos.length ? d.modelos.length + (d.modelos.length === 1 ? ' modelo' : ' modelos') + (d.modelosOrigem === 'terceiros' ? ' de terceiros, só estrutura' : ' da própria marca') : 'Sem modelos') + ' · família ' + (d.formaNome || 'Laço') + ' · ' + (d.layouts.map(function (l) { return esc(l.nome.toLowerCase()); }).join(', ') || 'nenhuma estrutura')) +
            linha('acabamento', 'Acabamento', esc('Foto ' + FOTO_TOM[d.acabamento.foto].toLowerCase() + ' · textura: ' + TEXTURA_NOME[d.acabamento.textura].toLowerCase() + ' · enfeites: ' + ENFEITE_NOME[d.acabamento.enfeite].toLowerCase() + (d.adesivos.length ? ' · ' + d.adesivos.length + (d.adesivos.length === 1 ? ' adesivo' : ' adesivos') : ''))) +
            linha('voz', 'Fonte e voz', esc(d.fonte + ' · ' + TONS[d.tom].split('.')[0].toLowerCase() + (d.voz.frases.length ? ' · ' + d.voz.frases.length + ' frases' : ''))) +
            linha('prova', 'Prova', esc(resumoProva()) + (d.regras.length ? ' · ' + d.regras.length + (d.regras.length === 1 ? ' regra' : ' regras') : '')) + '</div>' +
            (contaProva().ok && prova().rodada ? '<div class="ez-card ez-card--grouped" style="padding:0">' + setting('Levar as artes aprovadas para Posts', 'As ' + contaProva().ok + ' que você julgou dentro do padrão entram como rascunho, uma por dia, para trocar o texto.', '<button class="ez-switch" type="button" role="switch" data-pv-levar aria-checked="' + !!prova().levar + '"></button>') + '</div>' : '')) +
          (falta.length ? sec('Falta confirmar', '<div class="ez-rows">' + falta.map(function (t) { return '<div class="ez-row"><span class="ez-row-icon">' + icon('circle', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title" style="white-space:normal">' + esc(t) + '</span></span></div>'; }).join('') + '</div><span class="ez-field-hint">' + (d.editando ? 'São as pendências que a marca já tem. Resolva na página da marca, em Pendências.' : 'Nada disso impede a aprovação. Cada item vira uma pendência da marca, para resolver depois.') + '</span>') : '');
      }
      $('#rail').innerHTML = html;
      var i = idx(ps), imp2 = impedimentos();
      $('#rail-foot').innerHTML = (i > 0 ? '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-cad-ir="' + ETAPAS[i - 1][0] + '">' + icon('caret-left') + ETAPAS[i - 1][1] + '</button>' : '<span></span>') +
        (i < ETAPAS.length - 1 ? '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-cad-ir="' + ETAPAS[i + 1][0] + '">Seguir para ' + ETAPAS[i + 1][1].toLowerCase() + icon('caret-right') + '</button>'
          : '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-cad-aprovar' + (imp2.length ? ' disabled' : '') + '>' + icon('check') + 'Aprovar o design system</button>');
      $$('[data-cad-mini]', $('#rail')).forEach(function (box) { var s = sAmostra(box.dataset.cadMini, box.dataset.fundo, box.dataset.fam ? { familia: box.dataset.fam } : null), f = formato(s.formato), sc = Math.min(box.clientWidth / 1080, box.clientHeight / f.h); box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(d, s) + '</span>'; });
      bindRail();
    }
    function bindRail() {
      var rail = $('#rail');
      $$('[data-cad-ir]').forEach(function (b) { b.onclick = function () { irPara(b.dataset.cadIr); }; });
      $$('[data-ir]', rail).forEach(function (b) { b.onclick = function () { irPara(b.dataset.ir); }; });
      var ap = $('[data-cad-aprovar]'); if (ap) ap.onclick = aprovar;
      var lv = $('[data-pv-levar]', rail); if (lv) lv.onclick = function () { prova().levar = !prova().levar; lv.setAttribute('aria-checked', prova().levar); };
      $$('[data-c]', rail).forEach(function (inp) { inp.addEventListener('input', function () { d[inp.dataset.c] = inp.value; inp.removeAttribute('aria-invalid'); if (inp.dataset.c === 'nome') { identidade(); var t = $('[data-titulo]'); if (t && !d.editando) t.textContent = d.nome.trim() || 'Novo cliente'; } pintarArte(); }); });
      $$('[data-trilha]', rail).forEach(function (b) { b.onclick = function () { d.trilha = +b.dataset.trilha; renderRail(); }; });
      $$('[data-canal]', rail).forEach(function (b) { b.onclick = function () { var k = b.dataset.canal, i = d.canais.indexOf(k); if (i >= 0) { if (d.canais.length === 1) { toast('O cliente precisa de pelo menos um canal.', 'info'); return; } d.canais.splice(i, 1); } else d.canais.push(k); renderRail(); }; });
      $$('[data-meta]', rail).forEach(function (b) { b.onclick = function () { d.metaMes = Math.max(1, Math.min(60, d.metaMes + +b.dataset.meta)); renderRail(); }; });
      $$('[data-up]', rail).forEach(function (b) { b.onclick = function () { subir(b.dataset.up); }; });
      $$('[data-medir]', rail).forEach(function (b) { b.onclick = function () { if (b.dataset.medir === 'logo') medir([d.logoOriginal || d.logos.coral], 'da logo'); else medir(d.modelos.map(function (m) { return m.src; }), 'dos modelos'); }; });
      $$('[data-tirar-arq]', rail).forEach(function (b) { b.onclick = function () { d.arquivos.splice(+b.dataset.tirarArq, 1); renderRail(); }; });
      $$('[data-ac-textura]', rail).forEach(function (b) { b.onclick = function () { d.acabamento.textura = b.dataset.acTextura; pintar(); }; });
      $$('[data-tirar-ade]', rail).forEach(function (b) { b.onclick = function () { d.adesivos.splice(+b.dataset.tirarAde, 1); renderRail(); }; });
      $$('[data-tirar-mod]', rail).forEach(function (b) { b.onclick = function () { d.modelos.splice(+b.dataset.tirarMod, 1); if (d.leituraAplicada && d.modelos.length && !d.editando) aplicarLeitura(); else renderRail(); }; });
      $$('[data-aplicar-leitura]', rail).forEach(function (b) { b.onclick = function () { aplicarLeitura(); }; });
      $$('[data-ex]', rail).forEach(function (b) { b.onclick = function () { var e = d.extraidas[+b.dataset.ex]; openMenu(b, [{ label: 'Usar ' + e.hex + ' como' }].concat(PAPEIS_COR.slice(0, 4).map(function (p) { return { nome: p[1], v: p[0], checked: d.cores[p[0]].hex === e.hex }; })), function (it) { setCor(it.v, e.hex, 'Medida · ' + e.de); pintar(); }); }; });
      $$('[data-cor]', rail).forEach(function (inp) { inp.addEventListener('input', function () { setCor(inp.dataset.cor, inp.value, 'Informada'); pintarArte(); var l = inp.closest('.cor-linha'); l.querySelector('.cor-input').style.background = inp.value; l.querySelector('.cor-hex').value = inp.value.toUpperCase(); }); inp.addEventListener('change', function () { renderRail(); }); });
      $$('[data-hex]', rail).forEach(function (inp) { inp.addEventListener('change', function () { var v = inp.value.trim(); if (v[0] !== '#') v = '#' + v; if (!/^#[0-9a-f]{6}$/i.test(v)) { inp.setAttribute('aria-invalid', 'true'); toast('O hex tem seis letras ou números, como #C8501E.', 'info'); return; } setCor(inp.dataset.hex, v, 'Informada'); pintar(); }); });
      bindSegmented(rail, function (k, v) {
        if (k.indexOf('ac-') === 0) { d.acabamento[k.slice(3)] = v; pintar(); }
        if (k === 'origem') { d.modelosOrigem = v; renderRail(); if (v === 'marca' && d.modelos.length) medir(d.modelos.map(function (m) { return m.src; }), 'dos modelos'); }
        if (k === 'tom') { d.tom = v; d.voz.tom = TONS[v]; var t = $('[data-tom-dica]', rail); if (t) t.textContent = TONS[v]; }
      });
      $$('[data-tipo]', rail).forEach(function (b) { b.onclick = function () { var k = b.dataset.tipo, i = -1; d.layouts.forEach(function (l, j) { if (l.id === k) i = j; }); if (i >= 0) d.layouts.splice(i, 1); else d.layouts.push({ id: k, nome: TIPOS[k].nome, uso: TIPOS[k].uso }); renderRail(); }; });
      $$('[data-familia]', rail).forEach(function (b) { b.onclick = function () { d.familia = b.dataset.familia; d.formaNome = FAMILIAS[d.familia].nome; d.layouts.forEach(function (l) { if (!TIPOS[l.id]) l.nome = nomeEstrutura(l.id, d.familia); }); pintar(); }; });
      $$('[data-estrutura]', rail).forEach(function (b) { b.onclick = function () { var id = b.dataset.estrutura, i = -1; d.layouts.forEach(function (l, j) { if (l.id === id) i = j; }); if (i >= 0) d.layouts.splice(i, 1); else { var nova = clone(ESTRUTURAS.filter(function (e) { return e.id === id; })[0]); if (d.formaNome) nova.nome = nomeEstrutura(id, d.familia || 'faixa'); d.layouts.push(nova); } d.layouts.sort(function (a, b) { var ta = TIPOS[a.id] ? 1 : 0, tb = TIPOS[b.id] ? 1 : 0; return ta - tb || (ta ? 0 : a.id < b.id ? -1 : 1); }); renderRail(); }; });
      $$('[data-fonte]', rail).forEach(function (b) { b.onclick = function () { d.fonte = b.dataset.fonte; d.fontesAlternativas = ['Inter', 'Rubik', 'Plus Jakarta Sans', 'Oswald'].filter(function (f) { return f !== d.fonte; }).slice(0, 3); pintar(); }; });
      var fr = $('[data-frases]', rail); if (fr) fr.addEventListener('input', function () { d.voz.frases = fr.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); });
    }
    function subir(tipo) {
      if (tipo === 'logo') lerArquivos('image/*', false, function (fs) {
        var src = fs[0].src; d.logoOriginal = src;
        derivarBranca(src, function (branca, razao) {
          d.logoSubida = true; d.logoOpaca = !branca; d.logoBrancaDerivada = !!branca; d.logos = { coral: src, branca: branca || src };
          d.logoW = Math.round(Math.max(110, Math.min(320, 78 * razao)));
          d.extraidas = d.extraidas.filter(function (e) { return e.de !== 'da logo'; });
          medir([src], 'da logo');
        });
      });
      if (tipo === 'arquivos') lerArquivos('image/*', true, function (fs) { d.arquivos = d.arquivos.concat(fs.map(function (f) { return { nome: f.nome, src: f.src }; })); renderRail(); toast(fs.length + (fs.length === 1 ? ' foto adicionada.' : ' fotos adicionadas.'), 'image'); });
      if (tipo === 'adesivos') lerArquivos('image/*', true, function (fs) { d.adesivos = d.adesivos.concat(fs.map(function (f) { return { nome: f.nome, src: f.src }; })); renderRail(); toast(fs.length + (fs.length === 1 ? ' adesivo adicionado.' : ' adesivos adicionados.') + ' Eles aparecem no editor, em Elementos.', 'image'); });
      if (tipo === 'modelos') lerArquivos('image/*', true, function (fs) { d.modelos = d.modelos.concat(fs.map(function (f) { return { nome: f.nome, src: f.src }; })); renderRail(); lerModelos(!d.editando); });
      if (tipo === 'paleta') lerArquivos('image/*', false, function (fs) { medir([fs[0].src], 'da imagem "' + fs[0].nome + '"'); });
      if (tipo === 'fonte') lerArquivos('.ttf,.otf,.woff,.woff2', false, function (fs) {
        var nome = fs[0].nome.replace(/[-_]/g, ' ');
        fs[0].arquivo.arrayBuffer().then(function (buf) { return new FontFace(nome, buf).load(); }).then(function (face) { document.fonts.add(face); if (d.fontesExtras.indexOf(nome) < 0) d.fontesExtras.push(nome); d.fonte = nome; pintar(); toast('Fonte "' + nome + '" carregada e escolhida.', 'check-circle'); },
          function () { toast('Não deu para ler este arquivo de fonte. Tente TTF, OTF ou WOFF.', 'warning'); });
      });
    }
    /* ---------- a prova: artes de teste montadas com o design system e julgadas antes de aprovar ----------
       Como na skill: cada estrutura nos fundos claro, escuro e de cor, em feed, quadrado e story, com
       título curto e título longo. O que sai fora do padrão volta para a etapa que o corrige, ou vira regra. */
    var MOTIVOS = [['cores', 'Cores', 'cores'], ['logo', 'Logo', 'logo'], ['fonte', 'Fonte', 'voz'], ['forma', 'Forma da marca', 'modelos'], ['titulo', 'Tamanho do título', null], ['foto', 'Foto', 'logo']];
    function quebrar(f) { var p = f.replace(/[.!?]$/, '').trim().split(/\s+/), m = Math.ceil(p.length / 2); return p.length < 2 ? p[0] + '.' : p.slice(0, m).join(' ') + '\n' + p.slice(m).join(' ') + '.'; }
    function prova() { if (!d.prova) d.prova = { rodada: false, hash: '', v: {}, sel: null, levar: false }; return d.prova; }
    function assinaturaDS() { var c = d.cores; return [c.coral.hex, c.caqui.hex, c.areia.hex, c.preto.hex, d.fonte, d.logos.coral ? d.logos.coral.length : 0, d.layouts.map(function (l) { return l.id; }).join(''), d.chamada, d.apoioPadrao, d.formaNome || '', d.familia || '', JSON.stringify(d.acabamento || {}), d.voz.frases.join('/')].join('|'); }
    function fotoDoCliente() { if (!d.arquivos.length) return null; var k = 'c' + (d.editando || d.id) + '0'; if (!FOTOS[k]) FOTOS[k] = { nome: d.arquivos[0].nome, foto: d.arquivos[0].src, recorte: d.arquivos[0].src, marca: d.editando || d.id }; return k; }
    function provaItens() {
      var tem = function (L) { return d.layouts.some(function (l) { return l.id === L && !l.falta; }); };
      var fr = d.voz.frases.slice(0, 3).map(quebrar), t = function (i, padrao) { return fr[i] || padrao; }, out = [];
      var add = function (L, fundo, fmt, titulo, teste, destaque) { var e = ESTRUTURAS.filter(function (x) { return x.id === L; })[0], escuro = L === 'L1' || (TIPOS[L] && TIPOS[L].escuro); out.push({ id: 'pv' + L + fundo + fmt, layout: L, fundo: fundo, formato: fmt, titulo: titulo, destaque: destaque, teste: teste || null, nome: (e ? e.nome.split(' ')[0] : TIPOS[L].nome) + ' · ' + (escuro ? 'foto' : d.cores[fundo].nome.toLowerCase()) }); };
      if (tem('L3')) { add('L3', 'areia', '3:4', t(0, 'Seu título\naqui.')); add('L3', 'preto', '3:4', t(1, 'Uma frase\nda marca.')); add('L3', 'coral', '4:5', 'Chegou.', 'Título curto'); add('L3', 'areia', '9:16', t(2, 'Seu título\naqui.'), 'Story'); add('L3', 'preto', '1:1', 'Um título\nmais longo\npara testar\no espaço.', 'Título longo'); }
      if (tem('L2')) { add('L2', 'areia', '3:4', t(0, 'Seu título\naqui.')); add('L2', 'preto', '4:5', t(1, 'Uma frase\nda marca.')); add('L2', 'areia', '9:16', 'Chegou\na hora.', 'Story'); }
      if (tem('L1')) { add('L1', 'preto', '3:4', 'Chegou\na hora.'); add('L1', 'preto', '9:16', 'Chegou\na hora.', 'Story'); }
      Object.keys(TIPOS).forEach(function (k, i) { if (tem(k)) add(k, i % 2 ? 'preto' : 'areia', k === 'video' ? '9:16' : '3:4', TIPOS[k].exemplo.titulo, null, TIPOS[k].exemplo.destaque); });
      return out;
    }
    function sProva(it) {
      var tp = TIPOS[it.layout], recorte = it.layout === 'L2' || (tp && (tp.foto === 'recorte' || tp.foto === 'avatar'));
      return sAmostra(it.layout, it.fundo, { formato: it.formato, titulo: it.titulo, destaque: it.destaque != null ? it.destaque : it.titulo.split('\n').pop(), foto: recorte ? 'estudio' : (fotoDoCliente() || 'cozinha') });
    }
    function fotoDeExemplo(it) { var tp = TIPOS[it.layout]; if (tp) return !!tp.foto && (tp.foto !== 'foto' || !d.arquivos.length); return it.layout === 'L2' || (it.layout === 'L1' && !d.arquivos.length); }
    function contaProva() { var pv = prova(), its = provaItens(), ok = 0, fora = 0; its.forEach(function (it) { var v = pv.v[it.id]; if (v && v.v === 'ok') ok++; if (v && v.v === 'fora') fora++; }); return { total: its.length, ok: ok, fora: fora, falta: its.length - ok - fora }; }
    function resumoProva() { var pv = prova(), c = contaProva(); return !pv.rodada ? 'Ainda não rodou' : c.ok + ' de ' + c.total + ' dentro do padrão' + (c.fora ? ' · ' + c.fora + ' fora' : '') + (c.falta ? ' · ' + c.falta + ' sem julgar' : ''); }
    function miniProva(it, larg, tetoAlt) { var s = sProva(it), f = formato(s.formato), sc = Math.min(larg / 1080, (tetoAlt || 9999) / f.h); return '<span class="art-frame" aria-hidden="true" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(d, s) + '</span>'; }
    function folhaHTML() {
      var pv = prova(), its = provaItens();
      if (!pv.rodada) {
        var comFoto = its.filter(function (it) { return it.layout !== 'L3'; }).length;
        return '<div class="editor-canvas"><div class="ez-empty prova-vazia">' + icon('squares-four', 'display') + '<p class="ez-empty-title">Rode a prova antes de aprovar</p>' +
          '<p class="ez-empty-text">O eazymidia monta ' + its.length + ' artes de teste com este design system: cada estrutura nos fundos claro, escuro e de cor, em feed, quadrado e story, com título curto e título longo. Você julga uma a uma.</p>' +
          '<button class="ez-button ez-button--primary ez-button--compact" type="button" data-prova-rodar' + (its.length ? '' : ' disabled') + '>' + icon('play') + 'Rodar a prova</button>' +
          '<p class="ez-footnote ez-tertiary">' + (its.length ? (comFoto ? 'No produto, as ' + comFoto + ' artes com foto geram imagem no Magnific, ' + num(comFoto * 180) + ' créditos. No protótipo elas usam fotos de exemplo.' : 'Estas artes são só de texto: não gastam créditos de imagem.') : 'Marque pelo menos uma estrutura em Modelos.') + '</p></div></div>';
      }
      var c = contaProva();
      return '<div class="editor-canvas prova-folha"><div class="prova-grade">' + its.map(function (it) {
          var v = pv.v[it.id] ? pv.v[it.id].v : null;
          return '<button class="prova-item" type="button" data-pv="' + it.id + '" aria-selected="' + (pv.sel === it.id) + '" aria-label="' + esc(it.nome + ', ' + formato(it.formato).nome + (v === 'ok' ? ', dentro do padrão' : v === 'fora' ? ', fora do padrão' : ', sem julgar')) + '">' + miniProva(it, 124) +
            '<span class="prova-rot"><span class="conf-mark' + (v === 'fora' ? ' conf-mark--warn' : v ? '' : ' prova-neutro') + '">' + icon(v === 'ok' ? 'check-circle' : v === 'fora' ? 'warning' : 'circle') + '</span><span class="ez-footnote">' + esc(it.nome) + '</span></span>' +
            '<span class="ez-mechanical">' + esc(formato(it.formato).nome) + (it.teste && it.teste !== 'Story' ? ' · ' + it.teste.toLowerCase() : '') + '</span></button>';
        }).join('') + '</div></div>' +
        '<div class="ez-control-row"><span class="ez-dense">' + (c.ok + c.fora) + ' de ' + c.total + ' julgadas' + (c.fora ? ' · <span class="ag-alerta">' + c.fora + ' fora do padrão</span>' : '') + '</span>' +
        '<button class="ez-button ez-button--quiet ez-button--small" type="button" data-prova-de-novo>' + icon('arrow-clockwise') + 'Rodar de novo</button></div>';
    }
    function provaRail() {
      var pv = prova(), its = provaItens();
      if (!pv.rodada) return '<p class="ez-callout">A prova mostra o design system trabalhando antes de você aprovar. É mais barato achar o defeito aqui do que em trinta posts.</p>' +
        sec('O que a prova testa', '<div class="ez-rows">' + [['Cada estrutura marcada', d.layouts.map(function (l) { return l.nome.toLowerCase(); }).join(', ') || 'nenhuma'], ['Os três fundos', 'claro, escuro e a cor primária'], ['Os formatos', 'feed, quadrado e story'], ['Os extremos do título', 'uma palavra e quatro linhas'], ['As regras que dá para medir', 'contraste, título que não cabe, fonte']].map(function (x) { return '<div class="ez-row"><span class="ez-row-body"><span class="ez-row-title">' + x[0] + '</span><span class="ez-row-context" style="white-space:normal">' + esc(x[1]) + '</span></span></div>'; }).join('') + '</div>');
      var it = its.filter(function (x) { return x.id === pv.sel; })[0] || its[0]; if (!it) return '<p class="ez-callout">Marque pelo menos uma estrutura em Modelos para rodar a prova.</p>';
      var s = sProva(it), cs = conferir(d, s), bad = cs.filter(function (c) { return !c.ok; }), v = pv.v[it.id] || { v: null, motivos: [], nota: '' };
      var ajustes = MOTIVOS.filter(function (m) { return m[2] && v.motivos.indexOf(m[0]) >= 0; }), vistos = {};
      return sec(it.nome + ' · ' + formato(it.formato).nome, '<div class="prova-grande">' + miniProva(it, 372, 400) + '</div>' +
          ((it.teste || fotoDeExemplo(it)) ? '<div class="ez-cluster">' + (it.teste ? '<span class="ez-tag">Teste: ' + esc(it.teste.toLowerCase()) + '</span>' : '') + (fotoDeExemplo(it) ? '<span class="ez-tag">Foto de exemplo</span>' : '') + '</div>' : '')) +
        sec('Conferência automática', bad.length ? '<div class="ez-rows">' + bad.map(function (c) { return '<div class="ez-row"><span class="ez-row-icon">' + icon('warning', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title" style="font-weight:500">' + esc(c.t) + '</span><span class="ez-row-context" style="white-space:normal">' + esc(c.d) + '</span></span></div>'; }).join('') + '</div>' : '<p class="ez-dense ez-secondary">' + cs.length + ' regras medidas, todas dentro.</p>') +
        sec('O seu julgamento', '<div class="aprov-acoes"><button class="ez-pill" type="button" data-pv-v="fora" aria-pressed="' + (v.v === 'fora') + '">Fora do padrão</button><button class="ez-pill" type="button" data-pv-v="ok" aria-pressed="' + (v.v === 'ok') + '">' + icon('check') + 'Dentro do padrão</button></div>' +
          (v.v === 'fora' ? '<span class="ez-field-label">O que está fora</span><div class="ez-pills">' + MOTIVOS.map(function (m) { return '<button class="ez-pill ez-pill--compact" type="button" data-pv-mot="' + m[0] + '" aria-pressed="' + (v.motivos.indexOf(m[0]) >= 0) + '">' + m[1] + '</button>'; }).join('') + '</div>' +
            field('Observação', '<textarea class="ez-input" rows="2" data-pv-nota placeholder="O título nunca passa de três linhas.">' + esc(v.nota) + '</textarea>', 'Escrita como regra, ela pode valer para todas as artes deste cliente.') +
            '<div class="ez-cluster">' + ajustes.filter(function (m) { if (vistos[m[2]]) return false; vistos[m[2]] = 1; return true; }).map(function (m) { var e = ETAPAS.filter(function (x) { return x[0] === m[2]; })[0]; return '<button class="ez-button ez-button--secondary ez-button--small" type="button" data-cad-ir="' + m[2] + '">Ajustar em ' + e[1].toLowerCase() + '</button>'; }).join('') +
            '<button class="ez-button ez-button--outline ez-button--small" type="button" data-pv-regra>' + icon('shield-check') + 'Guardar como regra</button></div>' : '<span class="ez-field-hint">Dentro do padrão passa para a próxima arte sem julgar.</span>'));
    }
    function bindProva() {
      var pv = prova();
      var rodar = function () { pv.rodada = true; pv.hash = assinaturaDS(); pv.v = {}; var its = provaItens(); pv.sel = its[0] ? its[0].id : null; render(); toast(its.length + ' artes de teste montadas. Julgue uma a uma.', 'squares-four'); };
      var r = $('[data-prova-rodar]'); if (r) r.onclick = rodar;
      var n = $('[data-prova-de-novo]'); if (n) n.onclick = rodar;
      $$('[data-pv]').forEach(function (b) { b.onclick = function () { pv.sel = b.dataset.pv; render(); }; });
      var atual = function () { if (!pv.v[pv.sel]) pv.v[pv.sel] = { v: null, motivos: [], nota: '' }; return pv.v[pv.sel]; };
      $$('[data-pv-v]').forEach(function (b) { b.onclick = function () {
        var x = atual(); x.v = x.v === b.dataset.pvV ? null : b.dataset.pvV;
        if (x.v === 'ok') { x.motivos = []; var its = provaItens(), i = its.map(function (y) { return y.id; }).indexOf(pv.sel); var prox = its.slice(i + 1).concat(its.slice(0, i)).filter(function (y) { return !pv.v[y.id] || !pv.v[y.id].v; })[0]; if (prox) pv.sel = prox.id; else toast('Prova julgada: ' + resumoProva().toLowerCase() + '.', 'check-circle'); }
        render();
      }; });
      $$('[data-pv-mot]').forEach(function (b) { b.onclick = function () { var x = atual(), k = b.dataset.pvMot, i = x.motivos.indexOf(k); if (i >= 0) x.motivos.splice(i, 1); else x.motivos.push(k); render(); }; });
      var nota = $('[data-pv-nota]'); if (nota) nota.addEventListener('input', function () { atual().nota = nota.value; });
      var reg = $('[data-pv-regra]'); if (reg) reg.onclick = function () {
        var txt = atual().nota.trim(); if (!txt) { nota.setAttribute('aria-invalid', 'true'); nota.focus(); toast('Escreva a observação como regra, numa frase.', 'info'); return; }
        if (d.regras.indexOf(txt) < 0) d.regras.push(txt);
        toast('Regra guardada no design system. Ela entra na aprovação.', 'shield-check', { label: 'Desfazer', run: function () { var i = d.regras.indexOf(txt); if (i >= 0) d.regras.splice(i, 1); } });
      };
    }
    function aprovar() {
      var novo = !d.editando, id = novo ? d.id : d.editando;
      d.nome = d.nome.trim(); identidade();
      if (novo) d.pendencias = pendencias().map(function (t) { return { t: t, feito: false }; });
      if (novo) { var baseR = ['Texto e logo nunca vêm da imagem gerada: são blocos montados por cima.', 'Preço, data e número só com o valor enviado pelo cliente.'].concat(d.modelos.length && d.modelosOrigem === 'terceiros' ? ['Nenhuma cor, logo, texto ou rosto dos modelos de referência.'] : []); d.regras = baseR.concat(d.regras.filter(function (r) { return baseR.indexOf(r) < 0; })); }
      var pvF = prova(), cF = contaProva(), levar = pvF.rodada && pvF.levar ? provaItens().filter(function (it) { return pvF.v[it.id] && pvF.v[it.id].v === 'ok'; }).map(function (it) { return { titulo: it.titulo, s: sProva(it) }; }) : [];
      if (pvF.rodada) d.provaResumo = { dentro: cF.ok, total: cF.total };
      d.prova = null;
      d.exemplos = d.modelos.length; d.rascunho = false; d.aprovadoEm = '12 de dez.'; d.cad = null;
      d.arquivos.forEach(function (a, i) { var k = 'c' + id + i; if (!FOTOS[k]) FOTOS[k] = { nome: a.nome, foto: a.src, recorte: a.src, marca: id }; });
      if (novo) { CLIENTES.push(id); }
      else { var antiga = MARCAS[id].versao; d.versao = versaoSeguinte(antiga); d.editando = null; Object.keys(d).forEach(function (k) { MARCAS[id][k] = d[k]; }); }
      var m = MARCAS[id]; d = null; abaMarca = 'cores';
      levar.forEach(function (x, i) { var np = postDe(id, 'p' + Date.now() + i, x.titulo.replace(/\n/g, ' ').replace(/\.$/, ''), 'rascunho', Math.min(31, HOJE + 1 + i), '09:00', x.s); POSTS.push(np); });
      location.hash = '#/marcas/' + id;
      toast(novo ? 'Design system da ' + m.nome + ' aprovado.' + (levar.length ? ' ' + levar.length + ' artes da prova entraram em Posts como rascunho.' : ' Já dá para criar posts.') : m.nome + ' agora está na versão ' + m.versao + '.', 'check-circle', novo ? { label: 'Criar o primeiro post', run: function () { novoPost(null, null, null, null, id); } } : null);
    }
    return { abrir: abrir, novo: function () { d = null; abrir(null); } };
  })();

  /* ---------- a página do cliente: o que ele abre pelo link de aprovação ----------
     Fica fora do casco do app: sem lateral, sem conta e sem o campo do Eazy, porque quem abre não é
     usuário do eazymidia. Uma coluna só, pensada para o celular. As respostas voltam para o app. */
  var aprovAberto = null;   /* o post com o pedido de ajuste aberto */
  function primeiroNome(m) { return m.aprovador.split(' ')[0]; }
  function postsParaAprovar(marca) { return POSTS.filter(function (p) { return p.marca === marca && (p.status === 'aguardando' || p.respostaCliente); }).sort(ordemTempo); }
  function saiEm(p) { return 'Sai ' + SEMANA[dow(p.data)] + ', ' + p.data + ' de dez. às ' + p.hora + ' · ' + canaisTxt(p); }
  function telaAprovar(marca, foco) {
    var m = MARCAS[marca]; if (!m) { location.hash = '#/hoje'; return; }
    var ps = postsParaAprovar(marca), falta = ps.filter(function (p) { return p.status === 'aguardando'; }), feitos = ps.filter(function (p) { return p.respostaCliente; });
    var pc = ps.length ? Math.round(feitos.length / ps.length * 100) : 100;
    var cartao = function (p) {
      var s = p.s, pg = s.carrossel ? '<div class="ez-cluster"><span class="ez-footnote ez-secondary">Carrossel de ' + s.paginas.length + ' telas</span>' + s.paginas.map(function (x, i) { return '<button class="ez-pill ez-pill--compact" type="button" data-ap-pg="' + i + '" data-id="' + p.id + '" aria-pressed="' + ((p.verPagina || 0) === i) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' : '';
      return '<article class="ez-card aprov-card" id="ap-' + p.id + '"><div class="aprov-arte" data-ap-arte="' + p.id + '"></div>' + pg +
        '<div class="eaz-linhas"><h2 class="ez-headline">' + esc(p.nome) + '</h2><p class="ez-footnote ez-secondary">' + esc(saiEm(p)) + '</p></div>' +
        '<div class="ez-stack" style="gap:var(--spacing-s)"><p class="ez-section-label ez-secondary">Legenda</p><p class="ez-dense post-sheet-caption">' + esc(s.legenda || 'Este post sai sem legenda.') + '</p>' + (s.hashtags ? '<p class="ez-footnote ez-secondary">' + esc(s.hashtags) + '</p>' : '') + '</div>' +
        (aprovAberto === p.id ?
          '<div class="ez-stack" style="gap:var(--spacing-m)">' + field('O que você quer mudar', '<textarea class="ez-input" rows="3" data-ap-txt placeholder="Troque a palavra, a foto ou a data."></textarea>', 'Escreva do seu jeito. A ' + EMPRESA_NOME + ' recebe na hora e manda o post de novo.') +
          '<div class="aprov-acoes"><button class="ez-button ez-button--quiet" type="button" data-ap="cancelar" data-id="' + p.id + '">Cancelar</button><button class="ez-button ez-button--primary" type="button" data-ap="enviar" data-id="' + p.id + '">Enviar pedido</button></div></div>' :
          '<div class="aprov-acoes"><button class="ez-button ez-button--secondary" type="button" data-ap="ajuste" data-id="' + p.id + '">Pedir ajuste</button><button class="ez-button ez-button--primary" type="button" data-ap="aprovar" data-id="' + p.id + '">' + icon('check') + 'Aprovar</button></div>') +
        '</article>';
    };
    var respondido = function (p) {
      return '<div class="ez-row"><span class="ez-row-icon' + (p.respostaCliente === 'aprovado' ? ' ez-row-icon--brand' : '') + '">' + icon(p.respostaCliente === 'aprovado' ? 'check-circle' : 'chat-circle', 'medium') + '</span><span class="ez-row-body"><span class="ez-row-title">' + esc(p.nome) + '</span>' +
        '<span class="ez-row-context" style="white-space:normal">' + (p.respostaCliente === 'aprovado' ? 'Você aprovou. ' + esc(saiEm(p)) + '.' : 'Você pediu ajuste: "' + esc(p.ajuste ? p.ajuste.texto : '') + '"') + '</span></span>' +
        '<button class="ez-button ez-button--quiet ez-button--small" type="button" data-ap="desfazer" data-id="' + p.id + '">Desfazer</button></div>';
    };
    var html = '<div class="ez-banner aprov-aviso">' + icon('info') + '<span class="ez-grow">Protótipo: esta é a página que ' + esc(m.aprovador) + ' abre pelo link, sem conta. As respostas voltam para o app.</span><button class="ez-button ez-button--secondary ez-button--small" type="button" data-go="#/hoje">Voltar ao app</button></div>' +
      '<header class="aprov-topo"><img class="brand-mark" src="' + m.icone + '" alt=""><div class="eaz-linhas"><p class="ez-footnote ez-secondary">' + EMPRESA_NOME + ' pediu a sua aprovação</p><h1 class="ez-title">Posts da ' + esc(m.nome) + '</h1></div></header>' +
      (ps.length ? '<div class="ez-stack" style="gap:var(--spacing-m)"><p class="ez-callout">' + (falta.length ? 'Olá, ' + esc(primeiroNome(m)) + '. ' + (falta.length === 1 ? '1 post espera' : falta.length + ' posts esperam') + ' a sua resposta. Veja a arte e a legenda de cada um e aprove ou peça ajuste.' : 'Tudo respondido. Obrigado, ' + esc(primeiroNome(m)) + '. A ' + EMPRESA_NOME + ' já recebeu as suas respostas.') + '</p>' +
        '<div class="usage"><div class="ez-cluster"><span class="ez-dense">Respondidos</span><span class="ez-mechanical ez-tnum">' + feitos.length + ' de ' + ps.length + '</span></div><div class="ez-progress ez-progress--brand" role="progressbar" aria-label="Posts respondidos" aria-valuenow="' + pc + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pc + '%"></span></div></div>' +
        (falta.length > 1 ? '<div><button class="ez-button ez-button--secondary ez-button--compact" type="button" data-ap="todos">' + icon('checks') + 'Aprovar os ' + falta.length + ' de uma vez</button></div>' : '') + '</div>' :
        '<div class="ez-card"><div class="ez-empty">' + icon('check-circle', 'display') + '<p class="ez-empty-title">Nada esperando por você</p><p class="ez-empty-text">Quando a ' + EMPRESA_NOME + ' mandar posts novos da ' + esc(m.nome) + ', eles aparecem aqui.</p></div></div>') +
      falta.map(cartao).join('') +
      (feitos.length ? '<section class="ez-stack" style="gap:var(--spacing-s)"><p class="ez-section-label ez-secondary">Já respondidos</p><div class="ez-rows">' + feitos.map(respondido).join('') + '</div></section>' : '') +
      '<p class="ez-footnote ez-tertiary aprov-pe">Você não precisa de conta nem de senha. Este link mostra só os posts da ' + esc(m.nome) + '.</p>';
    main().innerHTML = '<div class="ez-screen aprov">' + html + '</div>';
    /* a arte ocupa a largura da coluna; no story, limita pela altura */
    $$('[data-ap-arte]').forEach(function (box) {
      var p = acharPost(box.dataset.apArte), s = clone(p.s); if (s.carrossel) s.pagina = p.verPagina || 0;
      var f = formato(s.formato), sc = Math.min((box.clientWidth - 16) / 1080, 640 / f.h);
      box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(MARCAS[p.marca], s) + '</span>';
    });
    $$('[data-ap-pg]').forEach(function (b) { b.onclick = function () { acharPost(b.dataset.id).verPagina = +b.dataset.apPg; telaAprovar(marca); var c = document.getElementById('ap-' + b.dataset.id); if (c) c.scrollIntoView({ block: 'nearest' }); }; });
    $$('[data-ap]').forEach(function (b) { b.onclick = function () {
      var acao = b.dataset.ap, p = b.dataset.id ? acharPost(b.dataset.id) : null;
      var redesenhar = function (id) { telaAprovar(marca); var c = id && document.getElementById('ap-' + id); if (c) c.scrollIntoView({ block: 'nearest' }); };
      if (acao === 'aprovar') { p.status = 'aprovado'; p.respostaCliente = 'aprovado'; aprovAberto = null; redesenhar(); toast('Aprovado. A ' + EMPRESA_NOME + ' já foi avisada.', 'check-circle'); }
      if (acao === 'ajuste') { aprovAberto = p.id; redesenhar(p.id); var t = $('[data-ap-txt]'); if (t) t.focus(); }
      if (acao === 'cancelar') { aprovAberto = null; redesenhar(p.id); }
      if (acao === 'enviar') {
        var t2 = $('[data-ap-txt]'), v = t2.value.trim();
        if (!v) { t2.setAttribute('aria-invalid', 'true'); if (!t2.parentElement.querySelector('.ez-field-error')) t2.insertAdjacentHTML('afterend', '<span class="ez-field-error">Diga o que você quer mudar.</span>'); t2.focus(); return; }
        p.status = 'rascunho'; p.respostaCliente = 'ajuste'; p.ajuste = { de: m.aprovador, texto: v, quando: 'agora' }; aprovAberto = null; redesenhar();
        toast('Pedido enviado. Você recebe o post de novo quando estiver ajustado.', 'chat-circle');
      }
      if (acao === 'desfazer') { if (p.respostaCliente === 'ajuste') p.ajuste = null; p.status = 'aguardando'; p.respostaCliente = null; redesenhar(p.id); }
      if (acao === 'todos') {
        var lote = falta.slice(); lote.forEach(function (x) { x.status = 'aprovado'; x.respostaCliente = 'aprovado'; }); aprovAberto = null; redesenhar();
        toast(lote.length + ' posts aprovados.', 'checks', { label: 'Desfazer', run: function () { lote.forEach(function (x) { x.status = 'aguardando'; x.respostaCliente = null; }); if (location.hash.indexOf('#/aprovar') === 0) telaAprovar(marca); } });
      }
    }; });
    if (foco) { var alvo = document.getElementById('ap-' + foco); if (alvo) alvo.scrollIntoView({ block: 'start' }); }
    else main().querySelector('.ez-screen').scrollTop = 0;
  }

  /* ---------- respostas do Eazy (simuladas) ---------- */
  function responderEditor(q) {
    var p = Editor.cur(), s = p.s, ql = q.toLowerCase();
    function prop(nome, feito, icone, fn) { return { nome: nome, feito: feito, icone: icone, run: function () { var before = JSON.stringify(s); fn(); Editor.render(); return function () { p.s = JSON.parse(before); Editor.render(); }; } }; }
    if (/curt|menor|enxug|reduz/.test(ql)) {
      var t1 = s.titulo.split('\n').slice(0, 2).join('\n');
      return { texto: 'O título tem ' + s.titulo.split('\n').length + ' linhas. Para caber com folga, dá para ficar com as duas primeiras e manter o destaque na última palavra.', propostas: [prop('Encurtar para "' + t1.replace('\n', ' ') + '"', 'Título encurtado', 'pencil-simple', function () { s.titulo = t1; if (t1.indexOf(s.destaque) < 0) s.destaque = t1.split('\n').pop(); }), prop('Diminuir a fonte para ' + (s.tamanho - 12) + ' px', 'Fonte diminuída', 'minus', function () { s.tamanho -= 12; })] };
    }
    if (/foto|imagem|troc/.test(ql)) {
      var keys = Object.keys(FOTOS), nx = keys[(keys.indexOf(s.foto) + 1) % keys.length];
      return { texto: 'Posso trocar pela próxima foto da biblioteca ou gerar uma nova no estilo da meew, sem texto, com a pessoa no terço de cima. Gerar custa 180 créditos por foto.', propostas: [prop('Usar "' + FOTOS[nx].nome + '"', 'Foto trocada', 'image', function () { s.foto = nx; if (s.layout === 'L3') s.layout = 'L1'; }), { nome: 'Gerar duas fotos novas', icone: 'sparkle', run: function () { gerarImagem(); } }] };
    }
    if (/story|format|stories/.test(ql)) {
      return { texto: 'O story usa a mesma arte, com 14% livres em cima e embaixo para a interface do Instagram. A foto não é gerada de novo.', propostas: [prop('Mudar para Story', 'Agora em story', 'squares-four', function () { s.formato = '9:16'; s.carrossel = false; })] };
    }
    if (/legenda|texto do post|caption/.test(ql)) {
      return { texto: 'A legenda segue a voz da meew: frase curta, "você", e uma chamada só. A primeira linha tem ' + s.legenda.split('\n')[0].length + ' caracteres, dentro do limite de 125.', propostas: [prop('Trocar as hashtags por 4 do tema', 'Hashtags trocadas', 'tag', function () { s.hashtags = '#meew #iphone #organização #produtividade'; })] };
    }
    if (/la[cç]o/.test(ql)) {
      return { texto: 'O laço é a assinatura da meew. Ele pode fazer gancho, volta ou faixa, em coral, areia, cáqui ou preto.', propostas: [prop('Mudar o laço para faixa', 'Laço em faixa', 'sparkle', function () { s.lacoCaminho = 'faixa'; }), prop('Laço em areia', 'Laço em areia', 'palette', function () { s.lacoCor = 'areia'; })] };
    }
    var issues = conferir(MARCAS[p.marca], s).filter(function (c) { return !c.ok; });
    return { texto: issues.length ? 'Conferi a arte contra o design system da meew. ' + issues.length + (issues.length === 1 ? ' ponto pede' : ' pontos pedem') + ' atenção: ' + issues.map(function (i) { return i.t.toLowerCase(); }).join(', ') + '.' : 'Conferi a arte contra o design system da meew e está tudo dentro do padrão.', propostas: [{ nome: 'Abrir a conferência', icone: 'list-checks', run: function () { Editor.conferencia(); } }, prop('Criar a versão em story', 'Agora em story', 'squares-four', function () { s.formato = '9:16'; s.carrossel = false; })] };
  }
  function responderGeral(q) {
    var tema = q.replace(/^(crie|faça|faca|monte|gere|quero)\s+(um\s+)?(post|arte)\s+(sobre|de|com)?\s*/i, '').replace(/^post sobre\s*/i, '').trim() || q;
    return { texto: 'Abro o editor com um post da meew sobre "' + tema + '", com o título em duas linhas e o destaque na última palavra. Você segue as etapas e revisa antes de ir para aprovação. A versão real escreve o texto com a voz da marca.', propostas: [{ nome: 'Abrir no editor', icone: 'pencil-simple', run: function () { novoPost(null, tema, 'L3'); } }, { nome: 'Abrir com foto', icone: 'image', run: function () { novoPost(null, tema, 'L1'); } }] };
  }

  /* ---------- ações ---------- */
  /* todo post novo nasce no Editor, na etapa Começo */
  function novoPost(dia, tema, layout, hora, marca) {
    closeOverlay();
    Editor.novo({ dia: dia, hora: hora, tema: tema, layout: layout, marca: marca || (clienteAtivo !== 'todos' ? clienteAtivo : 'meew') });
    if (location.hash === '#/editor' || location.hash.indexOf('#/editor/') === 0) { renderNav('editor'); Editor.mostrar(); }
    else location.hash = '#/editor';
  }
  /* miniatura viva da arte, no tamanho do quadro que a recebe */
  function fitMinis(root) {
    $$('[data-mini-post]', root).forEach(function (box) {
      var p = POSTS.filter(function (x) { return x.id === box.dataset.miniPost; })[0]; if (!p) return;
      var s = clone(p.s); s.carrossel = false;
      var f = formato(s.formato), w = box.clientWidth, h = box.clientHeight, sc = Math.min(w / 1080, h / f.h);
      box.innerHTML = '<span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(MARCAS[p.marca], s) + '</span>';
    });
  }
  function acharPost(id) { var c = Editor.cur(); return POSTS.filter(function (x) { return x.id === id; })[0] || (c && c.id === id ? c : null); }
  /* a folha do post: a mesma de qualquer lugar onde ele apareça (galeria, Hoje, agenda, busca) */
  function acoesDoPost(p) {
    var b = function (cls, st, rot, ic) { return '<button class="ez-button ez-button--' + cls + ' ez-button--compact" type="button" data-status="' + st + '" data-id="' + p.id + '">' + (ic ? icon(ic) : '') + rot + '</button>'; };
    if (atrasado(p) && (p.status === 'aprovado' || p.status === 'agendado')) return b('secondary', 'agendar', 'Remarcar', 'calendar-blank') + b('primary', 'publicar', 'Já publiquei', 'check');
    return {
      ideia: '', rascunho: b('primary', 'enviar', 'Enviar para aprovação', 'paper-plane-tilt'),
      aguardando: b('quiet', 'cobrar', 'Copiar link de aprovação', 'link-simple') + b('secondary', 'ajuste', 'Pedir ajuste') + b('primary', 'aprovar', 'Aprovar', 'check'),
      aprovado: b('primary', 'agendar', 'Agendar', 'calendar-plus'),
      agendado: b('secondary', 'agendar', 'Remarcar', 'calendar-blank') + b('primary', 'publicar', 'Marcar como publicado', 'check'),
      publicado: ''
    }[p.status];
  }
  function verPost(id) {
    var p = acharPost(id); if (!p) return;
    var m = MARCAS[p.marca], s = clone(p.s); s.carrossel = false;
    var f = formato(s.formato), sc = Math.min(560 / 1080, 560 / f.h);
    var linha = function (t, v) { return '<div class="ez-row"><span class="ez-row-body"><span class="ez-row-context">' + t + '</span><span class="ez-row-title" style="white-space:normal">' + v + '</span></span></div>'; };
    var quandoOnde = linha('Quando', esc(SEMANA[dow(p.data)] + ', ' + p.data + ' de dez. às ' + p.hora)) + linha('Onde', esc(canaisTxt(p)));
    var ajuste = p.ajuste ? '<div class="ez-banner" style="align-items:flex-start">' + icon('chat-circle') + '<span><strong>' + esc(p.ajuste.de) + ' pediu ajuste</strong>, ' + esc(p.ajuste.quando) + ': "' + esc(p.ajuste.texto) + '"</span></div>' : '';
    if (p.status === 'ideia') {
      openSheet({ title: p.nome, mech: m.nome + ' · ' + quando(p), size: 'narrow',
        body: '<div class="ez-stack"><div class="ez-cluster">' + statusTag(p) + cliNome(m) + '</div><p class="ez-callout">Uma ideia anotada na agenda, ainda sem arte. Ela vira rascunho quando você abrir no editor.</p><div class="ez-rows">' + quandoOnde + '</div></div>',
        foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-status="apagar" data-id="' + p.id + '">' + icon('trash') + 'Apagar</button><button class="ez-button ez-button--primary" type="button" data-go="#/editor/' + p.id + '">' + icon('pencil-simple') + 'Criar a arte</button></div>' });
      return;
    }
    var falhas = conferir(m, p.s).filter(function (c) { return !c.ok; }).length;
    openSheet({
      title: p.nome, mech: m.nome + ' · ' + quando(p), size: 'wide',
      body: '<div class="post-sheet"><div class="post-sheet-art"><span class="art-frame" style="width:' + Math.round(1080 * sc) + 'px;height:' + Math.round(f.h * sc) + 'px;--art-scale:' + sc + '">' + renderArt(m, s) + '</span></div>' +
        '<div class="post-sheet-side"><div class="ez-cluster">' + statusTag(p) + cliNome(m) + '</div>' + ajuste +
        '<div class="ez-rows">' + quandoOnde + linha('Formato e layout', esc(f.nome + (p.s.carrossel ? ', carrossel de ' + p.s.paginas.length : '') + ' · ' + nomeLayout(m, m.pacote ? p.s.modelo : p.s.layout))) +
        linha('Conferência', falhas ? falhas + (falhas === 1 ? ' ponto pede atenção' : ' pontos pedem atenção') : 'Dentro do padrão da ' + esc(m.nome)) +
        (p.status === 'aguardando' ? linha('Aprovação', 'Com ' + esc(m.aprovador) + ', pedido ' + esc(p.pedidoEm || 'hoje') + '. <a class="ez-link" href="#/aprovar/' + p.marca + '/' + p.id + '" data-go="#/aprovar/' + p.marca + '/' + p.id + '">Ver a página do cliente</a>') : '') + '</div>' +
        '<div class="ez-stack" style="gap:var(--spacing-s)"><p class="ez-section-label ez-secondary">Legenda</p><p class="ez-dense post-sheet-caption">' + esc(p.s.legenda || 'Sem legenda ainda.') + '</p><p class="ez-footnote ez-secondary">' + esc(p.s.hashtags) + '</p></div></div></div>',
      foot: '<button class="ez-button ez-button--secondary ez-button--compact" type="button" data-go="#/editor/' + p.id + '">' + icon('pencil-simple') + 'Abrir no editor</button><span class="ez-grow"></span>' + acoesDoPost(p)
    });
  }
  /* quando e onde sai: dia, hora e canais. Serve para agendar e para remarcar. */
  function abrirAgendar(p) {
    var dia = p.data, hora = p.hora, canais = (p.canais || []).slice(), jaAgendado = p.status === 'agendado';
    function corpo() {
      var passo = function (nome, v, k) { return '<div class="ez-cluster" style="justify-content:space-between"><span class="ez-dense ez-secondary">' + nome + '</span><span class="stepper"><button class="ez-icon-button ez-icon-button--compact" type="button" data-ag="' + k + '" data-d="-1" aria-label="Menos">' + icon('minus') + '</button><span class="stepper-value" style="min-width:8.5rem">' + v + '</span><button class="ez-icon-button ez-icon-button--compact" type="button" data-ag="' + k + '" data-d="1" aria-label="Mais">' + icon('plus') + '</button></span></div>'; };
      var outros = POSTS.filter(function (x) { return x !== p && x.data === dia && x.status !== 'ideia'; }).sort(ordemTempo);
      return '<div class="ez-stack">' + passo('Dia', SEM3[dow(dia)].toLowerCase() + ', ' + dia + ' de dez.', 'dia') + passo('Hora', hora, 'hora') +
        '<div class="ez-field"><span class="ez-field-label">Canais</span><div class="ez-pills">' + Object.keys(CANAIS).map(function (c) { return '<button class="ez-pill ez-pill--compact" type="button" data-canal="' + c + '" aria-pressed="' + (canais.indexOf(c) >= 0) + '">' + CANAIS[c] + '</button>'; }).join('') + '</div></div>' +
        (outros.length ? '<div class="ez-field"><span class="ez-field-label">Também neste dia</span><div class="ez-rows">' + outros.map(function (x) { return '<div class="ez-row"><span class="ez-mechanical ez-tnum ez-secondary">' + x.hora + '</span><span class="ez-row-body"><span class="ez-row-title">' + esc(x.nome) + '</span><span class="ez-row-context">' + cliNome(MARCAS[x.marca]) + '</span></span></div>'; }).join('') + '</div></div>' : '') +
        '<p class="ez-field-hint">Com a rede conectada em Canais, o post sai sozinho na hora. Sem conexão, você recebe o aviso e publica à mão.</p></div>';
    }
    openSheet({ title: jaAgendado || atrasado(p) ? 'Remarcar' : 'Agendar', mech: p.nome + ' · ' + MARCAS[p.marca].nome, size: 'narrow', body: corpo(),
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary" type="button" id="ag-ok">' + icon('calendar-check') + (jaAgendado ? 'Remarcar' : 'Agendar') + '</button></div>',
      onOpen: function (ov) {
        function bind() {
          $$('[data-ag]', ov).forEach(function (b) { b.onclick = function () {
            if (b.dataset.ag === 'dia') dia = Math.max(HOJE, Math.min(31, dia + +b.dataset.d)); else hora = horaDe(Math.max(6 * 60, Math.min(22 * 60, hmin(hora) + 30 * +b.dataset.d)));
            $('.ez-sheet-body', ov).innerHTML = corpo(); bind();
          }; });
          $$('[data-canal]', ov).forEach(function (b) { b.onclick = function () { var c = b.dataset.canal, i = canais.indexOf(c); if (i >= 0) canais.splice(i, 1); else canais.push(c); b.setAttribute('aria-pressed', i < 0); }; });
        }
        bind();
        $('#ag-ok', ov).onclick = function () {
          if (!canais.length) { toast('Escolha pelo menos um canal.', 'info'); return; }
          if (dia === HOJE && hmin(hora) < hmin(AGORA)) { toast('Essa hora já passou. Escolha uma hora depois das ' + AGORA + '.', 'info'); return; }
          var antes = { status: p.status, data: p.data, hora: p.hora, canais: p.canais };
          p.data = dia; p.hora = hora; p.canais = canais; p.status = 'agendado'; closeOverlay(); refrescar(p);
          toast('Agendado para ' + quando(p) + ', em ' + canaisTxt(p) + '.', 'calendar-check', { label: 'Desfazer', run: function () { p.status = antes.status; p.data = antes.data; p.hora = antes.hora; p.canais = antes.canais; refrescar(p); } });
        };
      } });
  }
  function gerarImagem() {
    var m = MARCAS.meew;
    openSheet({
      title: 'Gerar imagem', mech: 'Magnific · kit meew · sem texto na imagem',
      body: field('O que a foto mostra', '<textarea class="ez-input" id="gi-p" rows="4">Pessoa falando com o iPhone em situação de rotina, roupa areia ou preta, terço de baixo escuro e vazio.</textarea>', 'O estilo da meew vai junto. Não descreva cores nem fonte.') +
        '<div class="ez-field"><span class="ez-field-label">Quantas variações</span>' + segmented('qtd', [['1', '1'], ['2', '2'], ['4', '4']], '2') + '</div>' +
        '<div class="ez-banner">' + icon('info') + '<span>180 créditos por foto · ' + num(USO.creditos.saldo) + ' disponíveis</span></div>',
      foot: '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary ez-button--compact" type="button" id="gi-ok" style="flex:1">Gerar 2 fotos</button>',
      onOpen: function (ov) {
        var q = 2;
        bindSegmented(ov, function (k, v) { q = +v; $('#gi-ok', ov).textContent = 'Gerar ' + q + (q === 1 ? ' foto' : ' fotos'); });
        $('#gi-ok', ov).onclick = function () {
          var b = $('#gi-ok', ov); b.disabled = true; b.classList.add('ez-button--loading'); b.innerHTML = icon('circle-notch') + 'Gerando';
          b.querySelector('.ez-icon').classList.add('ez-spin');
          setTimeout(function () { USO.creditos.saldo -= 180 * q; closeOverlay(); toast(q + (q === 1 ? ' foto pronta' : ' fotos prontas') + ' na biblioteca. Simulado no protótipo.', 'image'); }, 1600);
        };
      }
    });
  }
  function subirFoto() {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { var k = 'up' + Date.now(); FOTOS[k] = { nome: f.name.replace(/\.[^.]+$/, ''), foto: r.result, recorte: r.result }; if (Editor.active()) { Editor.set('foto', k); var s = Editor.cur().s; s.recorte = false; if (s.layout === 'L3') s.layout = 'L1'; Editor.render(); } toast('Foto adicionada. O recorte da pessoa roda no Magnific.', 'upload-simple'); };
      r.readAsDataURL(f);
    };
    inp.click();
  }
  function exportar() {
    var p = Editor.cur();
    openSheet({
      title: 'Exportar', mech: p.nome, size: 'narrow',
      body: '<div class="ez-field"><span class="ez-field-label">Arquivo</span>' + segmented('arq', [['png', 'PNG'], ['jpg', 'JPG'], ['pdf', 'PDF']], 'png') + '</div>' +
        '<div class="ez-card ez-card--grouped" style="padding:0">' + setting('Incluir a legenda', 'Um arquivo de texto ao lado da imagem.', sw('leg', true)) + setting('Todos os formatos', 'Feed, quadrado e story numa pasta.', sw('todos', false)) + '</div>',
      foot: '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary ez-button--compact" type="button" id="ex-ok" style="flex:1">Baixar</button>',
      onOpen: function (ov) { bindSegmented(ov, function () {}); $$('[data-sw]', ov).forEach(function (b) { b.onclick = function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); }; }); $('#ex-ok', ov).onclick = function () { closeOverlay(); toast('No produto, o PNG sai do Magnific em 1080 px.', 'download-simple'); }; }
    });
  }
  function novaMarca() { closeOverlay(); location.hash = '#/marcas/novo'; }
  /* corrigir o padrão: uma regra nova entra na marca e sobe a versão */
  function novaRegra() {
    var id = (location.hash.split('/')[2]) || '', m = MARCAS[id]; if (!m) return;
    openSheet({ title: 'Nova regra', mech: m.nome + ' · vale para as próximas artes', size: 'narrow',
      body: field('A regra', '<textarea class="ez-input" id="nr-txt" rows="3" placeholder="O título nunca passa de três linhas."></textarea>', 'Escreva o que a arte deve ou não deve fazer. Uma regra por vez.'),
      foot: '<div class="eaz-sheet-foot-split"><button class="ez-button ez-button--quiet" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary" type="button" id="nr-ok">Guardar a regra</button></div>',
      onOpen: function (ov) { var t = $('#nr-txt', ov); t.focus(); $('#nr-ok', ov).onclick = function () {
        var v = t.value.trim(); if (!v) { t.setAttribute('aria-invalid', 'true'); t.focus(); return; }
        var antes = m.versao; m.regras.push(v); m.versao = versaoSeguinte(antes, true); closeOverlay(); abaMarca = 'regras'; telaMarca(id);
        toast('Regra guardada. A ' + m.nome + ' passou da ' + antes + ' para a ' + m.versao + '.', 'shield-check', { label: 'Desfazer', run: function () { m.regras.pop(); m.versao = antes; if (location.hash === '#/marcas/' + id) telaMarca(id); } });
      }; } });
  }
  function openBusca() {
    openSheet({
      title: 'Buscar', mech: 'Posts, marcas e arquivos',
      body: '<div class="ez-search ez-search--hero">' + icon('magnifying-glass', 'medium') + '<input id="bq" placeholder="Apple Watch, privacidade, meew" aria-label="Buscar"></div><div class="ez-rows" id="br"></div>',
      onOpen: function (ov) {
        var q = $('#bq', ov), r = $('#br', ov);
        function run() { var t = q.value.trim().toLowerCase(); var res = POSTS.filter(function (p) { return !t || (p.nome + ' ' + p.s.titulo + ' ' + p.s.apoio).toLowerCase().indexOf(t) >= 0; }).slice(0, 6); r.innerHTML = res.length ? res.map(function (p) { return rowPost(p); }).join('') : '<p class="ez-dense ez-tertiary" style="padding:var(--spacing)">Nenhum post encontrado para "' + esc(q.value) + '". Tente outro termo.</p>'; fitMinis(r); }
        q.oninput = run; run();
      }
    });
  }
  function refrescar(p) {
    if (Editor.active() && Editor.cur() === p) Editor.refresh();
    else route();
  }
  function mudarStatus(p, novo, msg, ic) {
    var antes = p.status;
    p.status = novo; closeOverlay(); refrescar(p);
    toast(msg, ic, { label: 'Desfazer', run: function () { if (p.status !== novo) { toast('O post mudou depois disso. Nada foi desfeito.', 'info'); return; } p.status = antes; refrescar(p); } });
  }
  function acaoStatus(p, acao) {
    if (acao === 'enviar') { p.pedidoEm = 'agora'; p.ajuste = null; p.respostaCliente = null; mudarStatus(p, 'aguardando', 'Enviado para aprovação de ' + MARCAS[p.marca].aprovador + '.', 'paper-plane-tilt'); }
    if (acao === 'aprovar') mudarStatus(p, 'aprovado', 'Post aprovado. Falta agendar.', 'check-circle');
    if (acao === 'agendar') abrirAgendar(p);
    if (acao === 'publicar') mudarStatus(p, 'publicado', 'Marcado como publicado.', 'check-circle');
    if (acao === 'desagendar') mudarStatus(p, 'aprovado', 'Saiu da agenda. Continua aprovado.', 'calendar-x');
    if (acao === 'ajuste') pedirAjuste(p);
    if (acao === 'cobrar') {
      var link = 'eazymidia.com/aprovar/' + MARCAS[p.marca].kit, ver = { label: 'Ver a página', run: function () { closeOverlay(); location.hash = '#/aprovar/' + p.marca + '/' + p.id; } };
      (navigator.clipboard ? navigator.clipboard.writeText('https://' + link) : Promise.reject()).then(function () { toast('Link copiado. Mande para ' + MARCAS[p.marca].aprovador + '.', 'link-simple', ver); }, function () { toast('Link de aprovação: ' + link, 'link-simple', ver); });
    }
    if (acao === 'editor') { closeOverlay(); location.hash = '#/editor/' + p.id; }
    if (acao === 'apagar') { var i = POSTS.indexOf(p); POSTS.splice(i, 1); closeOverlay(); route(); toast('Você apagou "' + p.nome + '".', 'trash', { label: 'Desfazer', run: function () { POSTS.splice(i, 0, p); route(); } }); }
  }
  function pedirAjuste(p) {
    openSheet({
      title: 'Pedir ajuste', mech: p.nome, size: 'narrow',
      body: field('O que precisa mudar', '<textarea class="ez-input" id="aj-txt" rows="4" placeholder="Troque a foto por uma com roupa areia."></textarea>', 'Quem fez o post recebe o pedido e o post volta para rascunho.'),
      foot: '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-close>Cancelar</button><button class="ez-button ez-button--primary ez-button--compact" type="button" id="aj-ok" style="flex:1">Pedir ajuste</button>',
      onOpen: function (ov) {
        var t = $('#aj-txt', ov); t.focus();
        t.addEventListener('input', function () { t.removeAttribute('aria-invalid'); var er = t.parentElement.querySelector('.ez-field-error'); if (er) er.remove(); });
        $('#aj-ok', ov).onclick = function () {
          if (!t.value.trim()) { t.setAttribute('aria-invalid', 'true'); if (!t.parentElement.querySelector('.ez-field-error')) t.insertAdjacentHTML('afterend', '<span class="ez-field-error">Diga o que precisa mudar.</span>'); t.focus(); return; }
          p.ajuste = { de: 'Turra', texto: t.value.trim(), quando: 'agora' }; mudarStatus(p, 'rascunho', 'Ajuste pedido. O post voltou para rascunho.', 'pencil-simple');
        };
      }
    });
  }
  /* abrir outro post dentro do editor */
  function abrirPost(anchor) {
    var ordem = { rascunho: 0, ideia: 1, aguardando: 2, aprovado: 3, agendado: 4, publicado: 5 };
    var lista = POSTS.slice().sort(function (a, b) { return ordem[a.status] - ordem[b.status]; }).slice(0, 8);
    openMenu(anchor, [{ label: 'Abrir no editor' }].concat(lista.map(function (p) { return { nome: MARCAS[p.marca].iniciais + ' · ' + p.nome, v: p.id, checked: Editor.cur() === p }; })).concat(['-', { nome: 'Ver todos em Posts', icone: 'image-square', v: '_posts' }]), function (it) {
      location.hash = it.v === '_posts' ? '#/posts' : '#/editor/' + it.v;
    });
  }
  function maisPost(anchor) {
    var p = Editor.cur();
    openMenu(anchor, [{ nome: 'Duplicar', icone: 'copy', v: 'dup' }, { nome: 'Criar nos outros formatos', icone: 'squares-four', v: 'fmt' }, { nome: 'Exportar', icone: 'download-simple', v: 'exp' }].concat(p.status === 'agendado' ? [{ nome: 'Tirar da agenda', icone: 'calendar-x', v: 'desagendar' }] : []).concat(['-', { nome: 'Apagar post', icone: 'trash', v: 'apagar', danger: true }]), function (it) {
      if (it.v === 'dup') { var c = clone(p); c.id = 'p' + Date.now(); c.nome = p.nome + ' (cópia)'; c.status = 'rascunho'; POSTS.unshift(c); location.hash = '#/editor/' + c.id; toast('Post duplicado.', 'copy'); }
      if (it.v === 'fmt') outrosFormatos();
      if (it.v === 'exp') exportar();
      if (it.v === 'desagendar') acaoStatus(p, 'desagendar');
      if (it.v === 'apagar') openSheet({ title: 'Apagar post', size: 'narrow', body: '<p class="ez-callout">Apagar "' + esc(p.nome) + '"? A arte e a legenda saem da conta.</p>', foot: '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-close>Cancelar</button><button class="ez-button ez-button--danger ez-button--compact" type="button" id="ap-ok" style="flex:1">' + icon('trash') + 'Apagar</button>', onOpen: function (ov) { $('#ap-ok', ov).onclick = function () { var i = POSTS.indexOf(p), copia = p; POSTS.splice(i, 1); Editor.esquecer(p); closeOverlay(); location.hash = '#/posts'; toast('Você apagou 1 post.', 'trash', { label: 'Desfazer', run: function () { POSTS.splice(i, 0, copia); route(); } }); }; } });
    });
  }
  function outrosFormatos() {
    var p = Editor.cur(), m = MARCAS[p.marca];
    var cards = FORMATOS.map(function (f) { var s = clone(p.s); s.formato = f.id; s.carrossel = false; return '<div class="ez-stack" style="gap:var(--spacing-s);align-items:center"><div class="art-frame" data-mini="' + f.id + '" style="width:200px;height:' + Math.round(200 * f.h / 1080) + 'px">' + renderArt(m, s) + '</div><span class="ez-footnote">' + f.nome + '</span></div>'; }).join('');
    openSheet({
      title: 'Outros formatos', mech: 'A mesma arte, sem gerar a foto de novo', size: 'wide',
      body: '<div class="ez-cluster" style="align-items:flex-end;gap:var(--spacing-l)">' + cards + '</div><p class="ez-field-hint">Cada cópia guarda a distância de cada bloco até a borda. No story, 14% ficam livres em cima e embaixo.</p>',
      foot: '<button class="ez-button ez-button--quiet ez-button--compact" type="button" data-close>Fechar</button><button class="ez-button ez-button--primary ez-button--compact" type="button" id="of-ok" style="flex:1">Criar os quatro</button>',
      onOpen: function (ov) { $$('[data-mini]', ov).forEach(function (h) { h.querySelector('.art').style.setProperty('--art-scale', 200 / 1080); }); $('#of-ok', ov).onclick = function () { closeOverlay(); toast('4 formatos criados como rascunho.', 'squares-four'); }; }
    });
  }

  /* cliques com data-act e data-go em qualquer tela */
  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go && !e.target.closest('.ez-month-event')) { e.preventDefault(); closeOverlay(); location.hash = go.dataset.go; return; }
    var fz = e.target.closest('[data-fazer]');
    if (fz) { var fp = acharPost(fz.dataset.id); if (fp) acaoStatus(fp, fz.dataset.fazer); return; }
    var st = e.target.closest('[data-status]');
    if (st) { var sp = acharPost(st.dataset.id); if (sp) acaoStatus(sp, st.dataset.status); return; }
    var ck = e.target.closest('[data-sel]');
    if (ck) { e.preventDefault(); alternarSel(ck.dataset.sel, e.shiftKey); return; }
    var lb = e.target.closest('[data-lote]');
    if (lb) { fazerLote(lb.dataset.lote); return; }
    var po = e.target.closest('[data-post]');
    if (po && sel.on && po.closest('.grid--sel')) { alternarSel(po.dataset.post, e.shiftKey); return; }
    if (po) { verPost(po.dataset.post); return; }
    var a = e.target.closest('[data-act]'); if (!a) return;
    var act = a.dataset.act;
    var acts = {
      'novo-post': function () { novoPost(); },
      'buscar': function () { e.preventDefault(); openBusca(); },
      'desfazer': function () { Editor.undo(); },
      'refazer': function () { Editor.redo(); },
      'ver-conferencia': function () { Editor.conferencia(); },
      'passo-proximo': function () { Editor.proximo(); },
      'passo-anterior': function () { Editor.anterior(); },
      'abrir-post': function () { abrirPost(a); },
      'lote-on': function () { sel.on = true; telaPosts(); },
      'lote-off': function () { limparSel(); telaPosts(); },
      'lote-todos': function () { sel.ids = listaPosts().map(function (p) { return p.id; }); telaPosts(); },
      'lote-nenhum': function () { sel.ids = []; telaPosts(); },
      'lote-mais': function () { maisLote(a); },
      'escrever': function () { Editor.escrever(); },
      'escolher-marca': function () { openMenu(a, [{ label: 'Clientes' }].concat(CLIENTES.map(function (id) { return { nome: MARCAS[id].nome, v: id, checked: Editor.cur().marca === id }; })).concat(['-', { nome: 'Cadastrar cliente', icone: 'plus', v: 'nova' }]), function (it) { if (it.v === 'nova') novaMarca(); else Editor.trocarCliente(it.v); }); },
      'ver-pendencias': function () { e.preventDefault(); abaMarca = 'pendencias'; location.hash = '#/marcas/' + Editor.cur().marca; },
      'exportar': exportar,
      'mais-post': function () { maisPost(a); },
      'outros-formatos': outrosFormatos,
      'gerar-imagem': gerarImagem,
      'subir-foto': subirFoto,
      'subir': function () { toast('O envio de arquivos funciona na versão real.', 'upload-simple'); },
      'nova-marca': novaMarca,
      'reextrair': function () { toast('A extração roda de novo e cria a versão v2 para você revisar.', 'arrows-clockwise'); },
      'nova-regra': novaRegra,
      'copiar-legenda': function () { var s = Editor.cur().s; (navigator.clipboard ? navigator.clipboard.writeText(s.legenda + '\n\n' + s.hashtags) : Promise.reject()).then(function () { toast('Legenda copiada.', 'copy'); }, function () { toast('Não foi possível copiar. Selecione o texto e copie.', 'warning'); }); },
      'reescrever-legenda': function () { toast('O Eazy reescreve na voz da meew na versão real.', 'magic-wand'); },
      'add-pg': function () { var s = Editor.cur().s; s.paginas.push({ titulo: 'Nova tela', destaque: 'tela', apoio: '' }); s.pagina = s.paginas.length - 1; Editor.render(); },
      'del-pg': function () { var s = Editor.cur().s; s.paginas.splice(s.pagina, 1); s.pagina = Math.max(0, s.pagina - 1); Editor.render(); },
      'ag-antes': function () { if (agenda.ini <= 0) { toast('O protótipo mostra só dezembro.', 'info'); return; } agenda.ini -= 7; telaAgenda(); },
      'ag-depois': function () { if (agenda.ini >= 28) { toast('O protótipo mostra só dezembro.', 'info'); return; } agenda.ini += 7; telaAgenda(); },
      'ag-hoje': function () { agenda.ini = 7; telaAgenda(); },
      'ag-cor': function () { openMenu(a, [{ label: 'Colorir a agenda por' }, { nome: 'Cliente', v: 'cliente', checked: agenda.cor === 'cliente' }, { nome: 'Situação', v: 'situacao', checked: agenda.cor === 'situacao' }], function (it) { agenda.cor = it.v; telaAgenda(); }); },
      'filtro-marca': function () { openMenu(a, [{ nome: 'meew', checked: true }, '-', { nome: 'Cadastrar marca', icone: 'plus', v: 'nova' }], function (it) { if (it.v === 'nova') novaMarca(); }); },
      'trocar-empresa': function () { openMenu(a, [{ label: 'Empresas' }, { nome: 'V12X', checked: true }, '-', { nome: 'Criar empresa', icone: 'plus' }], function () { toast('A troca de empresa entra na versão real.', 'buildings'); }); }
    };
    if (acts[act]) acts[act]();
  });

  /* ---------- rotas ---------- */
  var Settings = null;
  function route() {
    closeOverlay(); closeMenu();
    var h = location.hash || '#/hoje', parts = h.replace(/^#\//, '').split('/');
    var r = parts[0];
    Object.keys(MARCAS).forEach(function (k) { if (MARCAS[k].rascunho && !MARCAS[k].nome.trim() && !(r === 'marcas' && parts[1] === k)) delete MARCAS[k]; });
    document.body.classList.toggle('fora', r === 'aprovar');
    if (r === 'aprovar') { telaAprovar(parts[1], parts[2]); return; }
    if (r === 'editor') { renderNav('editor'); if (parts[1]) Editor.open(parts[1]); else Editor.mostrar(); return; }
    if (r === 'config') { renderNav('config'); if (Settings) Settings.render(parts[1] || null); return; }
    if (r === 'buscar') { location.hash = '#/hoje'; openBusca(); return; }
    renderNav(r === 'calendario' ? 'agenda' : r);
    if (r !== 'posts') limparSel();
    if (r === 'posts') telaPosts();
    else if (r === 'agenda' || r === 'calendario') telaAgenda();
    else if (r === 'marcas' && parts[1] === 'novo') Cadastro.novo();
    else if (r === 'marcas' && parts[2] === 'editar') Cadastro.abrir(parts[1]);
    else if (r === 'marcas' && parts[1]) telaMarca(parts[1]);
    else if (r === 'marcas') telaMarcas();
    else if (r === 'biblioteca') telaBiblioteca();
    else { renderNav('hoje'); telaHoje(); }
    main().scrollTop = 0;
  }

  window.App = {
    lerModelo: lerModelo, descreverLeitura: descreverLeitura, registrarPacote: registrarPacote, renderArt: renderArt,
    start: function () { window.addEventListener('hashchange', route); route(); },
    registerSettings: function (s) { Settings = s; },
    esc: esc, icon: icon, $: $, $$: $$, num: num, toast: toast, openSheet: openSheet, closeOverlay: closeOverlay, openMenu: openMenu,
    segmented: segmented, bindSegmented: bindSegmented, sw: sw, setting: setting, field: field, header: header, disc: disc,
    eazyField: eazyField, bindEazy: bindEazy, renderNav: renderNav, main: main, USO: USO, MARCAS: MARCAS, usageBlock: usageBlock
  };
})();
