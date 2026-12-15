/* Respostas de mentira para ensaiar o encanamento sem chave e sem custo.
   O desenho aqui é pobre de propósito e traz defeitos plantados: letra grande demais (para a conferência pegar),
   código proibido e seletor solto (para a trava pegar). Nada disto é resultado do Gemini. */
export function clienteDeEnsaio(id) {
  const pk = '.pk-' + id;
  const modelo = (mid, ruim) => ({
    variacoes: [{ k: 'claro', nome: 'Claro' }, { k: 'escuro', nome: 'Escuro' }],
    campos: [
      { k: 'chapeu', rotulo: 'Chapéu', tipo: 'linha', max: 24, destaque: false, obrigatorio: false, exemplo: 'ensaio do teste', dica: 'Uma linha curta.' },
      { k: 'titulo', rotulo: 'Título', tipo: 'texto', max: 40, destaque: true, obrigatorio: true, exemplo: 'Isto é só\\num *ensaio*\\ndo encanamento', dica: 'Entre asteriscos, a palavra ganha a cor.' },
      { k: 'itens', rotulo: 'Lista', tipo: 'lista', max: 3, destaque: false, obrigatorio: false, exemplo: 'Ler\\nEscrever\\nConferir', dica: 'Até três itens.' }
    ],
    opcoes: [{ k: 'assinatura', rotulo: 'Logo', padrao: true }],
    fotos: mid === 'foto' ? [{ k: 'foto', rotulo: 'Foto de fundo', exemplo: 'mesa', dica: 'Qualquer foto.' }] : [],
    html: (mid === 'foto' ? '<img class="fundo" alt="" src="{{foto:foto}}"><img src="https://exemplo.invalid/x.png">' : '') +
      '<div class="caixa" onclick="alert(1)">{{#chapeu}}<div class="chapeu" data-fit="20" data-campo="chapeu">{{chapeu}}</div>{{/chapeu}}' +
      '<div class="titulo" data-fit="60" data-campo="titulo">{{titulo}}</div>' +
      '{{#itens}}<ul>{{#cada:itens}}<li><b>{{nn}}</b> {{item}}</li>{{/cada}}</ul>{{/itens}}</div>' +
      '{{#assinatura}}<i class="logo"></i>{{/assinatura}}<script>window.x=1</script>',
    css: [
      '@import url("https://exemplo.invalid/a.css");',
      pk + '.md-' + mid + ' .fundo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }',
      pk + '.md-' + mid + ' .caixa { position: absolute; left: 90px; right: 90px; bottom: calc(140px + var(--safe)); padding: 56px; background: var(--claro); color: var(--escuro); display: flex; flex-direction: column; gap: 20px; }',
      pk + '.md-' + mid + '.var-escuro .caixa { background: var(--escuro); color: var(--claro); }',
      '.titulo { font-size: ' + (ruim ? 300 : 110) + 'px; line-height: 1em; max-height: ' + (ruim ? 260 : 420) + 'px; padding: .1em 0; font-weight: 800; }',
      pk + '.md-' + mid + ' .titulo em { color: var(--viva); background: url(https://exemplo.invalid/b.png); }',
      pk + '.md-' + mid + ' .chapeu { font-size: 34px; max-height: 80px; }',
      pk + '.md-' + mid + ' ul { margin: 0; padding: 0; list-style: none; font-size: 34px; line-height: 1.3em; }',
      pk + '.md-' + mid + ' .logo { position: absolute; left: 90px; top: calc(90px + var(--safe)); }',
      pk + '.md-' + mid + '.fmt-11 .titulo { font-size: ' + (ruim ? 260 : 90) + 'px; }'
    ].join('\n'),
    notas: 'Resposta de ensaio.'
  });
  const zero = { ms: 0, entrada: 0, saida: 0, raciocinio: 0, status: 'ensaio' };
  async function pedir({ etapa }) {
    if (etapa === 'leitura') return { uso: zero, dados: {
      arquivos: [{ arquivo: 'MARCA', nome: 'Peça da marca', da_marca: true, nota: 'ensaio' }, { arquivo: 'R01', nome: 'Painel', da_marca: false, nota: 'ensaio' }, { arquivo: 'R02', nome: 'Segunda', da_marca: false, nota: 'ensaio' }],
      paleta: [{ k: 'viva', hex: '#EDAB41', nome: 'Viva', papel: 'Destaque', origem: 'Medido em MARCA' }, { k: 'escuro', hex: '#000000', nome: 'Escuro', papel: 'Texto', origem: 'Medido em MARCA' }, { k: 'claro', hex: '#EAE7DF', nome: 'Claro', papel: 'Fundo', origem: 'Medido em MARCA' }, { k: 'inventada', hex: '#FF00FF', nome: 'Inventada', papel: 'Não devia existir', origem: 'Suposta' }],
      papeis: { primaria: 'viva', secundaria: 'escuro', clara: 'claro', escura: 'escuro' },
      fontes: { titulo: 'Archivo', texto: 'Fonte Que Nao Existe', familias: [{ familia: 'Archivo', pesos: [400, 800], italico: false }, { familia: 'Fonte Que Nao Existe', pesos: [400], italico: true }], nota: 'Ensaio.', alternativas: [] },
      voz: { tom: 'Ensaio.', frases: ['Frase de ensaio.'] }, assinatura: '', imagem: 'Ensaio.',
      pedidos_de_foto: [{ k: 'a', descricao: 'ensaio', pedido: 'ensaio' }], regras: ['Regra de ensaio.'], pendencias: ['Pendência de ensaio.'],
      leitura: { comum: ['ensaio'], varia: ['ensaio'], fora: ['ensaio'] },
      css_base: 'body { --viva: #EDAB41; --escuro: #000000; --claro: #EAE7DF; background: var(--claro); color: var(--escuro); font-family: "Archivo", sans-serif; }\n.solta { color: red; }',
      modelos: [{ id: 'Cartão', nome: 'Cartão de ensaio', uso: 'ensaio', refs: ['R02'], composicao: 'Caixa na base.', tem_foto: false }, { id: 'foto', nome: 'Foto de ensaio', uso: 'ensaio', refs: ['r01', 'MARCA'], composicao: 'Caixa sobre a foto.', tem_foto: true }]
    } };
    const m = etapa.match(/^modelo-(\w+)-v(\d)$/);
    if (m && m[2] === '0') return { uso: zero, dados: modelo(m[1], true) };
    if (m && m[2] === '1') return { uso: zero, dados: { problemas: [{ gravidade: 'grave', onde: '4:5, título', o_que: 'Letra grande demais (ensaio).' }], aprovado: false, mudou: true, modelo: modelo(m[1], false) } };
    if (m) return { uso: zero, dados: { problemas: [], aprovado: true, mudou: false, modelo: { variacoes: [], campos: [], opcoes: [], fotos: [], html: '', css: '', notas: '' } } };
    if (etapa === 'posts') return { uso: zero, dados: { hashtags: '#ensaio', posts: [
      { nome: 'Post de ensaio', modelo: 'cartao', variacao: 'escuro', formato: '1:1', valores: [{ k: 'titulo', texto: 'Texto novo\\n*de ensaio*' }, { k: 'fantasma', texto: 'x' }], legenda: 'Legenda de ensaio.' },
      { nome: 'Outro post', modelo: 'foto', variacao: '', formato: '9:16', valores: [{ k: 'titulo', texto: 'Story\\nde *ensaio*' }], legenda: '' },
      { nome: 'Post sem modelo', modelo: 'naoexiste', variacao: '', formato: '4:5', valores: [], legenda: '' }] } };
    throw new Error('etapa de ensaio desconhecida: ' + etapa);
  }
  return { pedir, modelo: 'ensaio' };
}
