# Conversa: como perguntar, mostrar e receber resposta

Quem usa a skill quer cadastrar um cliente uma vez e depois pedir posts sem pensar no método. A conversa precisa caber nisso: pouca pergunta, em palavras do dia a dia, e sempre com algo na tela para a pessoa apontar.

## Regras de pergunta

1. **Não pergunte o que dá para ler.** Antes de perguntar, veja o que o pedido, as referências, a pasta do cliente e o comando `modelos` já dizem.
2. **Uma rodada só.** Junte o que falta e pergunte de uma vez, no máximo quatro perguntas. Se ainda faltar algo depois, siga com o que tem e marque como pendência.
3. **Pergunta com opções.** Use `AskUserQuestion` com duas a quatro opções, a recomendada primeiro. A pessoa escolhe com um clique e sempre pode escrever outra coisa.
4. **Mostre antes de perguntar.** Aprovação se pede com a folha na tela (o catálogo, a arte), nunca com uma descrição.
5. **Palavras do cliente.** Diga "modelo", "variação", "foto", "texto". Não diga campo, JSON, variável, `data-fit`, nome de arquivo ou de comando. O caminho de um arquivo só aparece quando a pessoa precisa abri-lo.
6. **Modelo se chama pelo número, variação pela letra.** "Modelo 3", "3b". O nome vem junto na primeira vez ("modelo 3, Pergunta em faixas").
7. **Diga em que etapa está e o que vem depois**, em uma linha, a cada parada.
8. **Um pedido de decisão por vez**, na última linha da mensagem.

## Abertura

A primeira mensagem é uma pergunta, antes de qualquer leitura de pasta ou de arquivo:

> **O que vamos fazer?** · Criar novo projeto · Criar novo post

Use `AskUserQuestion`, com a explicação curta em cada opção ("cadastrar uma marca a partir das artes e da logo"; "um post de um projeto que já tem modelos"). Pule a pergunta só quando o pedido já disser o que fazer.

Daí em diante, cada resposta leva ao próximo passo, sempre com uma linha dizendo onde está e o que vem depois.

**Criar novo projeto**

1. Pergunte, em texto: "Qual o nome do projeto e o que ele faz? Se tiver site ou @, manda junto."
2. Com o nome, olhe a pasta da sessão e diga o que achou: "Achei 11 artes em MODELOS e a logo em BRAND. Vou criar a pasta **eazyleads/** aqui dentro e salvar tudo nela."
3. Peça só o que faltou (o pedido de material abaixo) e faça a rodada de perguntas da Etapa 1.

**Criar novo post**

1. Procure os projetos na pasta da sessão (SKILL.md, "Pastas").
   - Nenhum: "Esta pasta ainda não tem projeto." Opções: Criar novo projeto aqui · Vou abrir a pasta certa.
   - Vários: "Para qual projeto?", com os nomes como opções.
   - O projeto citado no pedido não está nesta pasta: diga isso e ofereça as mesmas duas opções.
2. Rode `modelos` e diga em uma linha onde o projeto está: "A Padaria Sol tem 6 modelos aprovados e 2 em revisão. Último post: 12/12, modelo 4."
3. Projeto sem modelo aprovado não recebe post: diga em que etapa ele está e continue dela.
4. Projeto pronto: peça o briefing ("Sobre o que é o post?") e, na mesma rodada, o formato e, se a pessoa quiser escolher, o modelo pelo número. Depois disso, siga "Etapa 3" abaixo.

## Etapa 1: cadastrar o cliente

**Pedido de material**, em uma mensagem só:

> Para cadastrar, preciso de:
> 1. o nome do cliente e o que ele faz;
> 2. as artes de referência (de 5 a 20);
> 3. a logo, em PNG de fundo transparente;
> 4. o site ou o @, se tiver.
>
> Pode pôr tudo nesta pasta ou mandar o caminho de outra. O que eu criar fica salvo na pasta do projeto, aqui dentro. Se as fontes da marca existirem em arquivo, mande também.

Se a pasta já tem o material, não peça de novo: diga o que achou nela e peça só o que falta.

**Perguntas depois de olhar o material** (só as que as referências não respondem):

| Pergunta | Opções |
|---|---|
| Essas referências são do próprio cliente ou de outras marcas que ele gosta? | São dele · São de outras marcas, como inspiração · Tem das duas |
| Que tipos de post ele publica? (várias) | Promoção e oferta · Dica e conteúdo · Institucional e bastidor · Depoimento e resultado |
| De onde vêm as fotos? | Fotos reais do negócio · Geradas no estilo das referências · As duas |
| Em que formatos? (várias) | Feed 4:5 · Quadrado · Story |

**Aprovação do sistema.** Mostre a amostra do sistema (a folha com as cores, a logo sobre cada cor e as propostas de fonte numeradas, escritas com uma frase do cliente). Abaixo dela, o plano de modelos (nome, de qual referência sai, para que serve) e o que ficou como suposição. Depois pergunte, uma coisa por vez:

| Pergunta | Opções |
|---|---|
| As cores estão certas? | Estão · Tenho os valores oficiais · Uma delas está errada |
| Qual das propostas de fonte? (pelo número da amostra) | Proposta 1 · Proposta 2 · Proposta 3 · Vou enviar os arquivos da marca |
| O plano de modelos cobre o que ele publica? | Cobre, pode criar · Falta um tipo de post · Tire um deles |

Com o sistema aprovado, registre e diga: "Sistema aprovado. Próxima etapa: criar os N modelos. Eu mostro todos juntos, numerados, quando estiverem conferidos."

## Etapa 2: criar os modelos

Trabalhe sem interromper até ter o catálogo. Não mostre modelo pela metade nem peça opinião a cada um.

**Apresentação.** Mostre o catálogo numerado e, abaixo, uma linha por modelo:

> **1 · Manifesto** — saiu da referência 4. Para opinião forte e abertura de carrossel. Variações: a âmbar, b creme.

Diga também, sem rodeio, o que ficou com ressalva ("no 7, o título cabe em até 3 linhas; acima disso encolhe") e o que você não pôde conferir (fonte, voz).

**Como a pessoa responde.** Peça a resposta pelos números e aceite texto livre:

> Diga o que aprovar e o que mudar, pelo número. Por exemplo: "aprovo 1, 2 e 5; no 3 o título maior; tira o 4".

Entenda assim:

| A pessoa diz | O que fazer |
|---|---|
| "aprovo todos", "pode seguir" | registrar a aprovação de todos |
| "aprovo 1, 2, 5" | registrar só esses; os outros seguem em revisão |
| "no 3, título maior" | corrigir o 3 pelo ciclo, mostrar só a folha do 3, pedir a aprovação dele |
| "tira o 4" | retirar o 4 (o número não volta a ser usado) |
| "quero o 2 também em preto" | criar a variação, mostrar, pedir a aprovação |
| "falta um para promoção" | pedir uma referência para esse tipo e criar o modelo novo |
| "não gostei" sem dizer de quê | perguntar "De qual número, e o que incomoda?" |

Aprovação é palavra da pessoa. Silêncio, "ok" a outra pergunta ou elogio genérico não registram aprovação.

Ao fechar: "Modelos 1, 2, 3, 5 e 6 aprovados. A partir de agora é só mandar o briefing de cada post. Para rever os modelos, peça 'ver os modelos'."

## Etapa 3: criar posts

**O briefing.** A pessoa manda do jeito que quiser: uma frase, um texto colado, um áudio transcrito. Tire dele:

| O que | Se faltar |
|---|---|
| a mensagem (o que o post precisa dizer) | é a única coisa que sempre se pergunta |
| o objetivo (vender, informar, engajar, institucional) | deduza do texto |
| os fatos (preço, data, endereço, condição, nome) | pergunte se forem o centro do post; senão, deixe fora |
| o formato | feed 4:5, salvo o cliente usar outro por padrão |
| o modelo ("usa o 1", "no 3b") | escolha você, e diga qual |
| a foto ("com a foto da equipe") | escolha da biblioteca, ou proponha gerar |

Com briefing completo, não pergunte nada: produza e mostre. Com lacuna, uma rodada de perguntas, com opções.

**Como a pessoa pede o modelo.**

| A pessoa diz | O que fazer |
|---|---|
| "post sobre X" | escolher o modelo aprovado que serve e variar em relação aos últimos |
| "usa o modelo 1" | usar o 1, na variação menos usada recentemente |
| "no 3b" | usar exatamente o 3b |
| "o mesmo do último" | repetir modelo e variação do último post |
| "outro modelo", "não gostei desse" | refazer com outro modelo aprovado que sirva, sem mudar o texto |
| "outra cor", "varia" | mesma arte, outra variação do mesmo modelo |
| "quero diferente de todos" | propor uma variação nova de um modelo aprovado; desenho novo é a etapa 2 |

**A entrega.** Mostre a arte e, em poucas linhas:

> **Modelo 3b · Pergunta em faixas, preto.** Feed 4:5.
> Também cabe no 1 e no 6, se quiser ver.
>
> ```
> legenda pronta para copiar, com as hashtags
> ```
>
> Falta confirmar: o horário de sábado.

Quando a arte usa uma variação nova, diga: "Usei uma variação nova, a 3c (creme com faixa preta). Se gostar, eu deixo aprovada para os próximos."

**Ajustes depois da entrega.** "Troca o título para…", "foto mais clara", "sobe o texto": mude só o que foi pedido e mostre de novo. Se o pedido muda o desenho ("título sempre maior"), avise que isso altera o modelo para todos os próximos posts e peça o de acordo antes.

## Ver os modelos

A qualquer momento, "ver os modelos" mostra o catálogo numerado. "Ver as variações" mostra a folha com cada variação e a letra dela. Junto, uma linha por modelo com o uso e quantas vezes foi usado.
