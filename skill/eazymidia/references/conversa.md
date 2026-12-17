# Conversa: como perguntar, mostrar e receber resposta

Quem usa a skill quer cadastrar um cliente uma vez e depois pedir posts sem pensar no método. A conversa precisa caber nisso: pouca pergunta, em palavras do dia a dia, e sempre com algo na tela para a pessoa apontar.

## Regras de pergunta

1. **Não pergunte o que dá para ler.** Antes de perguntar, veja o que o pedido, as referências, a pasta do cliente e o comando `modelos` já dizem. A exceção é o que a marca já definiu: isso se pergunta antes (regra 9).
2. **Poucas rodadas.** Junte o que falta e pergunte de uma vez, no máximo quatro perguntas por rodada. O cadastro tem duas rodadas (o que a marca já tem; o que o material não responde) e um de acordo na direção. Fora isso, uma rodada. Se ainda faltar algo depois, siga com o que tem e marque como pendência.
3. **Pergunta com opções.** Use `AskUserQuestion` com duas a quatro opções, a recomendada primeiro. A pessoa escolhe com um clique e sempre pode escrever outra coisa.
4. **Mostre antes de perguntar.** Aprovação se pede com a folha na tela (o catálogo, a arte), nunca com uma descrição.
5. **Palavras do cliente.** Diga "modelo", "variação", "foto", "texto". Não diga campo, JSON, variável, `data-fit`, nome de arquivo ou de comando. O caminho de um arquivo só aparece quando a pessoa precisa abri-lo.
6. **Modelo se chama pelo número, variação pela letra.** "Modelo 3", "3b". O nome vem junto na primeira vez ("modelo 3, Pergunta em faixas").
7. **Diga em que etapa está e o que vem depois**, em uma linha, a cada parada.
8. **Um pedido de decisão por vez**, na última linha da mensagem.
9. **A marca é do usuário.** O que ele já definiu (fonte, cor, ícone, manual) e a vibe que ele quer passar se perguntam antes de você ler, medir ou propor. Nunca troque o que ele informou por uma escolha sua.

## Abertura

A primeira mensagem é uma pergunta, antes de qualquer leitura de pasta ou de arquivo:

> **O que vamos fazer?**

Use `AskUserQuestion` com as quatro opções, nesta ordem e com estes textos (quatro é o máximo que a pergunta aceita; não tire nem junte nenhuma):

| Opção | Descrição |
|---|---|
| Criar novo projeto | Cadastrar um cliente: a marca, as referências e a aprovação do sistema visual. Ex.: "cria um projeto para a Padaria Sol" |
| Criar modelos de arte | Montar os modelos numerados de um cliente já cadastrado, que você aprova pelo número. Ex.: "cria os modelos da Padaria Sol" |
| Criar novo post | Fazer a arte e a legenda de um cliente que já tem modelos aprovados, sem publicar. Ex.: "post da Padaria Sol sobre o pão da manhã" |
| Publicar um post | Pôr no Instagram um post pronto, de hoje ou de outra sessão. Mostro a conta, a arte e a legenda, e só publico depois do seu sim. Ex.: "publica o post de ontem da Padaria Sol" |

Pule a pergunta só quando o pedido já disser o que fazer.

Daí em diante, cada resposta leva ao próximo passo, sempre com uma linha dizendo onde está e o que vem depois.

**Criar novo projeto**

1. Pergunte, em texto: "Qual o nome do projeto e o que ele faz? Se tiver site ou @, manda junto."
2. Com o nome, veja só os nomes das pastas e arquivos da sessão (sem abrir nem ler) e faça a Rodada 1 abaixo. Diga numa linha o que viu: "Vi as pastas BRAND, SITE e MODELOS. Vou criar **eazyleads/** aqui dentro e salvar tudo nela."
3. Siga a Etapa 1 abaixo, na ordem.

**Criar modelos de arte**

1. Ache o projeto como em "Criar novo post", passos 1 e 2.
2. Sistema ainda não aprovado: diga isso e continue o cadastro, porque os modelos saem dele.
3. Sistema aprovado: siga a Etapa 2 abaixo. Se já há modelos, pergunte: aprovar os que estão em revisão, ou criar um novo a partir de uma referência.

**Publicar um post**

1. Ache o projeto como em "Criar novo post", passo 1.
2. Veja os posts dele em `posts/` (ou `artes/`, nos projetos antigos), do mais novo para o mais antigo, e separe os que ainda não saíram: os que não têm `publicado.json`, ou têm sem nenhuma linha `"estado": "publicado"`. Arte de teste não entra.
   - Nenhum: "A Padaria Sol não tem post esperando para sair." Opções: Criar novo post · Publicar de novo um que já saiu.
   - Um, ou o que o pedido já disse: é esse.
   - Vários: "Qual post?", com o tema e a data de até quatro, os mais novos.
3. Siga "Publicar", no fim da Etapa 3 abaixo.

**Criar novo post**

1. Procure os projetos na pasta da sessão (SKILL.md, "Pastas").
   - Nenhum: "Esta pasta ainda não tem projeto." Opções: Criar novo projeto aqui · Vou abrir a pasta certa.
   - Vários: "Para qual projeto?", com os nomes como opções.
   - O projeto citado no pedido não está nesta pasta: diga isso e ofereça as mesmas duas opções.
2. Rode `modelos` e diga em uma linha onde o projeto está: "A Padaria Sol tem 6 modelos aprovados e 2 em revisão. Último post: 12/12, modelo 4."
3. Projeto sem modelo aprovado não recebe post: diga em que etapa ele está e continue dela.
4. Projeto pronto: peça o briefing ("Sobre o que é o post?") e, na mesma rodada, o formato e, se a pessoa quiser escolher, o modelo pelo número. Depois disso, siga "Etapa 3" abaixo.

## Etapa 1: cadastrar o cliente

A ordem importa: primeiro o que o usuário já tem e quer, depois a sua leitura. Você só lê, mede e propõe depois da Rodada 1.

**Rodada 1: o que a marca já tem** (logo depois do nome, antes de ler qualquer material):

| Pergunta | Opções |
|---|---|
| O que a marca já tem definido? (várias) | Fontes · Cores oficiais · Família de ícones · Manual ou design system |
| De onde vem a vibe que os posts devem passar? (várias) | O site · O Instagram · O app ou produto · As referências desta pasta |
| As referências são da própria marca ou de outras, como inspiração? | São dela · São de outras marcas · Tem das duas |

Na mensagem seguinte, peça de uma vez o valor ou o arquivo de cada coisa marcada, e o que falta do material:

> Me passa o que você já tem:
> - **fontes**: o nome de cada uma (título e texto) ou os arquivos;
> - **cores**: os hex, e qual é a principal;
> - **ícones**: a família (por exemplo Lucide, Phosphor, Material Symbols) e o estilo, se tiver (linha, preenchido);
> - **manual**: onde está o arquivo;
> - **vibe**: o endereço do site ou do perfil, e se quiser, em poucas palavras o que os posts devem passar.
>
> Se estiver numa pasta daqui, é só dizer qual. O que eu criar fica salvo na pasta do projeto, aqui dentro.

Só a parte que se aplica entra na mensagem. Se a pessoa não tem nada definido, diga que você propõe e ela aprova na amostra.

**Pedido de material**, se ainda faltar: as artes de referência (de 5 a 20), a logo em PNG de fundo transparente, o site ou o @. Se a pasta já tem o material, não peça de novo: diga o que achou nela.

**Rodada 2: o que o material não responde** (depois de ler as referências e as fontes da vibe; só as que faltam):

| Pergunta | Opções |
|---|---|
| Para quem a marca fala? | as opções que o material sugerir |
| Que tipos de post ela publica? (várias) | Promoção e oferta · Dica e conteúdo · Institucional e bastidor · Depoimento e resultado |
| De onde vêm as fotos? | Fotos reais do negócio · Geradas no estilo das referências · As duas |
| Em que formatos? (várias) | Feed 4:5 · Feed 3:4 (aparece inteiro na grade do perfil) · Quadrado · Story |

**Direção** (antes de escrever o sistema). Mostre, em poucas linhas:

> **Identidade:** Fraunces no título e Inter no texto, vinho e creme, ícones Phosphor em linha (o que você me passou).
> **Vibe:** do site: quente, artesanal, fotos de perto com luz de manhã, frases curtas e carinhosas.
> **Das referências:** só a estrutura: título grande sobre foto, faixa com o preço, lista de itens em cartão.
> **Modelos:** uns 7, um por desenho das referências.

E pergunte: "É esse o rumo?" · Pode montar · Quero ajustar. Só escreva o sistema com o "pode montar". Se a pessoa ajustar, corrija o resumo e mostre de novo.

**Aprovação do sistema.** Mostre a amostra do sistema (a folha com as cores, a logo sobre cada cor e as fontes, escritas com uma frase do cliente: as que ele informou, ou as propostas numeradas). Abaixo dela, o plano de modelos (nome, de qual referência sai, para que serve) e o que ficou como suposição. Depois pergunte, uma coisa por vez:

| Pergunta | Opções |
|---|---|
| As cores estão certas? | Estão · Tenho os valores oficiais · Uma delas está errada |
| Qual das propostas de fonte? (só se a marca não tinha fonte; pelo número da amostra) | Proposta 1 · Proposta 2 · Proposta 3 · Vou enviar os arquivos da marca |
| As fontes ficaram certas? (se a marca já tinha fonte) | Estão · O peso do título está errado · Saiu outra fonte |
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

**Publicar.** Quando a pessoa pede para publicar, rode o ensaio e mostre, junto da arte e da legenda inteira:

> Vai para o **feed de @conta**, agora. Publico?

Um "ficou ótimo" à arte não é um sim a esta pergunta. Depois de publicar, responda com o link. O resto está em `references/publicar.md`.

**Ajustes depois da entrega.** "Troca o título para…", "foto mais clara", "sobe o texto": mude só o que foi pedido e mostre de novo. Se o pedido muda o desenho ("título sempre maior"), avise que isso altera o modelo para todos os próximos posts e peça o de acordo antes.

## Ver os modelos

A qualquer momento, "ver os modelos" mostra o catálogo numerado. "Ver as variações" mostra a folha com cada variação e a letra dela. Junto, uma linha por modelo com o uso e quantas vezes foi usado.
