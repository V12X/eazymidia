# eazymidia · protótipo

Protótipo navegável do app, feito com o Eazy Design System sem nada fora dele. Roda só no navegador.

## Abrir

```bash
python3 -m http.server 8765 --directory prototipo
```

Depois abra http://localhost:8765. Abrir o `index.html` direto também funciona.

## Telas

| destino | o que tem |
|---|---|
| Hoje | a fila de trabalho de quem atende vários clientes: os números do dia, "Para fazer agora" em ordem de urgência com a ação em cada linha, o que sai hoje, o que espera aprovação e o andamento de cada cliente no mês |
| Editor | seção própria do menu, onde todo post nasce. Sete etapas em ordem: Começo (marca, assunto, formato, carrossel, dia), Layout, Texto, Imagem, Elementos, Legenda e Revisar. Cada etapa tem "Seguir para..." no pé, e as abas numeradas deixam voltar a qualquer uma. Arte ao vivo, desfazer e refazer, conferência ao pé da arte. Na revisão, a ação do status: enviar, aprovar ou pedir ajuste, agendar. "Abrir post" traz outro post para o editor |
| Posts | a galeria: todas as artes, com filtro por estado. Tocar num post abre a folha dele (arte grande, formato, layout, conferência, legenda) com as ações de aprovação e "Abrir no editor". A mesma folha abre de Hoje, do calendário e da busca. **Ações em lote:** "Selecionar" (ou a caixa no canto do cartão, ou ⌘A) liga a seleção; `shift` marca o intervalo; Esc sai. A barra mostra só o que vale para a seleção, com a contagem: enviar, aprovar, agendar (no dia de cada um ou um a cada N dias), remarcar (todos andam juntos), copiar um link de aprovação por cliente, marcar como publicado, duplicar e apagar. O que não se aplica fica como estava e o aviso diz quantos; tudo tem Desfazer |
| Agenda | a semana em faixas de hora (padrão), o mês e a lista. Cada cliente tem uma cor; a agenda também pode ser colorida por situação. Arrastar remarca; tocar num espaço vazio cria um post ou anota uma ideia; o Eazy monta a pauta da semana |
| Marcas | os clientes e o design system de cada um: cores e fonte, logo, layouts, modelos, imagem e voz, regras, pendências. "Cadastrar cliente" abre o cadastro em etapas (ver abaixo); "Editar o design system" reabre o cadastro e, ao aprovar, sobe a versão; "Nova regra" guarda uma correção do padrão |
| Biblioteca | fotos geradas, recortes e arquivos da marca |
| Página do cliente | o que o cliente abre pelo link de aprovação (`#/aprovar/meew`, `/padaria`, `/lume`): fora do app, sem conta, em uma coluna feita para o celular. Cada post com a arte, o dia, os canais e a legenda; Aprovar ou Pedir ajuste com o comentário; "Aprovar os N de uma vez"; Desfazer. As respostas voltam para o app na hora |
| Configurações | a grade única da família Eazy (ver abaixo) |

O campo do Eazy fica no pé de toda tela. No editor ele propõe ajustes ("título mais curto", "troque a foto", "story", "laço"), e cada proposta aplica com um toque e tem Desfazer.

## Modelos gerados das referências (caminho novo)

O desenho de cada cliente passa a ser um dado gerado, não uma escolha num catálogo. Uma IA de visão lê as referências e a logo, escreve o design system e cria os modelos daquele cliente, com desenho livre. Dois clientes nunca dividem um modelo. O motor só preenche os campos, troca a foto e encaixa o texto.

Isso substitui as famílias, as estruturas prontas e a leitura por medida, descritas mais abaixo. Elas continuam no protótipo só até os primeiros clientes gerados serem aprovados.

**Como entra no protótipo:** cada cliente gerado é um arquivo `assets/marcas/<id>/pacote.js`, carregado no `index.html` antes de `App.start()`, que chama `App.registrarPacote({...})`. No protótipo o pacote é escrito na conversa, a partir das referências; no produto, é a resposta do serviço de leitura ao fim do cadastro.

**O que um pacote tem:**

| Parte | Conteúdo |
|---|---|
| `paleta`, `papeis` | as cores lidas, com nome livre, e qual faz cada papel |
| `fontes` | fonte do título e do texto, e o endereço para carregá-las |
| `logos` | a logo para fundo claro e para fundo escuro |
| `voz`, `imagem`, `regras` | como a marca fala, o estilo das fotos e as regras |
| `referencias`, `leitura` | as imagens enviadas e o que elas têm em comum, o que varia e o que ficou de fora |
| `css` | o CSS dos modelos, todo sob `.pk-<id>` |
| `modelos` | cada modelo: `nome`, `uso`, `de` (de qual referência veio), `campos`, `opcoes`, `fotos`, `variacoes` e o `html` |
| `fotos`, `posts` | as fotos do cliente e os posts de exemplo |

**No `html` de um modelo:** `{{campo}}` escreve o texto (com `*asteriscos*` virando destaque), `{{#campo}}...{{/campo}}` só aparece se o campo tiver texto, `{{#cada:lista}}...{{/cada}}` repete por linha (com `{{item}}`, `{{n}}`, `{{nn}}` e as partes `{{a}}` a `{{d}}` separadas por barra), `{{foto:nome}}` e `{{logo:clara}}` trazem as imagens. Um bloco com `data-fit="48"` e `max-height` encolhe a letra até 48 px para caber.

**No editor:** a etapa Layout vira Modelo e mostra só os modelos do cliente; Texto mostra os campos que o modelo pede; Imagem, as fotos que ele usa; Elementos, o que ele deixa ligar e desligar. A conferência mede o tamanho de cada texto e se tudo coube.

**Primeiro cliente gerado:** a JET (`assets/marcas/jet/pacote.js`). São dez modelos saídos de 12 referências de outro estúdio, usadas só como linguagem, mais uma peça e a logo da própria JET, de onde vêm as cores, a faixa inclinada e a assinatura. As fotos (`assets/marcas/jet/fotos/`) foram geradas no Magnific no estilo lido: seis cenas, mais uma versão da foto da parede com a parede estendida para a frase caber no alto.

**O que falta:** o cadastro ainda não chama a leitura sozinho, e falta um segundo cliente gerado para comparar.

## Do material do cliente ao design system

O cadastro do cliente (`#/marcas/novo`) faz dentro do app o que a skill faz na conversa. Oito etapas, com uma arte de amostra ao vivo do lado esquerdo que muda a cada escolha:

1. **Cliente:** nome, segmento, site, quem aprova, a cor na agenda, os canais e os posts por mês.
2. **Logo e arquivos:** a logo enviada entra na arte na hora; a versão branca é derivada dela (só com fundo transparente) e fica marcada para confirmar. Fotos do cliente vão para a biblioteca.
3. **Cores:** medidas da logo, de uma imagem enviada ou dos modelos da própria marca, ou escolhidas à mão. Cada cor ganha um papel (primária, secundária, fundo claro, fundo escuro, neutro) e a tabela de contraste se refaz.
4. **Modelos:** as referências enviadas e a origem delas. Cada modelo é lido na hora (ver "Leitura dos modelos", abaixo) e o design system é montado com o que eles têm em comum. De terceiros (Pinterest, outras marcas) entra só a estrutura; da própria marca, também as cores, medidas ao marcar a origem. Sem modelos, dá para começar pelas estruturas prontas. Aqui também se escolhe a **família das artes**, o desenho que acompanha a marca: Faixa (curva), Bloco (cor chapada), Moldura (linha fina) ou Arco (círculos). Cada família tem as três estruturas: texto, pessoa e foto.
5. **Acabamento:** o tratamento da foto, a textura, os enfeites e os adesivos do cliente. Vale para todas as artes dele (ver "Acabamento", abaixo).
6. **Fonte e voz:** fonte da lista ou arquivo enviado, tom, frases da marca, chamada, fecho da legenda e hashtags.
7. **Prova:** as artes de teste montadas com o design system: cada estrutura marcada, nos fundos claro, escuro e da cor primária, em feed, quadrado e story, com título de uma palavra e de quatro linhas, usando as frases da marca quando existem. Cada arte passa pela conferência automática (contraste, título que não cabe, fonte) e recebe o seu julgamento: dentro ou fora do padrão. Na arte fora do padrão você marca o motivo, vai direto à etapa que corrige e pode guardar a observação como regra. Se o design system muda depois, a prova pede outro olhar.
8. **Revisar e aprovar:** o resumo, o que impede a aprovação (uma arte da prova fora do padrão impede) e o que falta confirmar (vira pendência da marca). As artes aprovadas na prova podem entrar em Posts como rascunho, uma por dia.

Só depois de aprovado o cliente aparece no editor, nos filtros e na agenda. Cadastro interrompido fica em Marcas como "Em cadastro".

## Leitura dos modelos

Ao subir os modelos, cada imagem é medida no navegador e a leitura aparece embaixo da miniatura. O que os modelos têm em comum vira o design system do cliente: a família das artes, as estruturas e os tipos marcados, o fundo da amostra e o tratamento da foto. Um aviso mostra o que foi montado e tem Desfazer.

| o que é medido | como | vira |
|---|---|---|
| Formato | proporção da imagem | a leitura mostra 1:1, 4:5, 3:4 ou 9:16 |
| Fundo | a maior cor chapada, ou a foto quando ela toma a arte | fundo claro, escuro ou de cor na amostra |
| Onde fica a foto | as manchas que não são cor chapada: de fundo, em cima, ao lado, em quadro, recortada, duas, várias | a estrutura ou o tipo mais próximo (foto ao lado vira "Você sabia?", foto em cima vira "Notícia", duas fotos viram "Comparação" ou "Antes e depois") |
| Desenho das formas | o contorno das manchas de cor e da caixa da foto: reto, diagonal, curva, círculo, linha fina de moldura | a família: Bloco, Faixa, Arco ou Moldura |
| Tratamento da foto | cor nos pixels da foto | natural, preto e branco ou duas cores, no Acabamento |
| Cores | as cores chapadas, só nos modelos da própria marca | os papéis em Cores |

O que a leitura não faz, e por quê:

- **Não lê a fonte, o texto nem o assunto do post.** Não sabe se a arte é oferta, dica ou evento: marca a estrutura pelo desenho e deixa os tipos de conteúdo para você marcar.
- **Escolhe a estrutura mais próxima entre as do motor.** Não copia a disposição do modelo peça por peça.
- **Erra em três casos conhecidos:** foto escura sobre fundo escuro (a borda da foto some), forma com degradê (é lida como foto) e imagem com várias artes juntas, como a captura de um painel do Pinterest. Suba uma arte por imagem.
- Nos testes, com 28 imagens de estruturas diferentes, 4 saíram com alguma medida errada, todas nos três casos acima. Por isso a leitura fica à vista em cada miniatura e tudo o que ela marcou pode ser trocado à mão.
- Na edição de um cliente já aprovado, a leitura aparece mas só entra no design system pelo botão "Aplicar ao design system".

No produto, quem lê os modelos é um modelo de visão, que também entende o conteúdo. A medida do protótipo cobre a parte geométrica.

## Tipos de post e blocos de conteúdo

Além das três estruturas de marca (texto, pessoa e foto), o motor de artes tem dezessete **tipos de post**. Cada tipo é uma receita: um esqueleto (onde ficam a foto e o painel) e os blocos de conteúdo que ele usa. O desenho segue a família e as cores do cliente.

| tipo | blocos |
|---|---|
| Oferta | chapéu, título, lista, preço (de, por, parcelas, nota), contato, foto com painel ao lado |
| Produto com preço | chapéu, título, selo, o produto recortado, preço num disco, contato |
| Ficha com foto | selo, título sobre a foto, barra de destaque, lista em duas colunas, local, logo |
| Notícia | foto em cima, etiqueta, manchete, site e logo no pé |
| Você sabia? | chapéu, título, um parágrafo, foto com painel ao lado |
| Lista de dicas | chapéu, título, lista com ponto, número ou letra |
| Frase | aspas, a frase, quem disse |
| Pergunta e resposta | cartão com a foto num círculo, a hashtag da série e a pergunta |
| Evento ou live | data e hora, título, a pessoa recortada, selo de live, local |
| Capa de vídeo | foto, faixa com o título, botão de tocar |
| Tabela de ofertas | chapéu, título, duas ou três ofertas lado a lado (nome e preço), contato, foto com painel ao lado |
| Programação | chapéu, título, até quatro dias: o dia, a atração e o horário |
| Antes e depois | duas fotos dividindo a arte, as etiquetas no alto, título opcional, logo |
| Comparação | título, duas fotos em quadro com o "VS" no meio, uma legenda em cada |
| Colagem de fotos | três fotos empilhadas com o corte da família, chapéu, título e apoio no painel |
| Balão de pergunta | a pergunta dentro de um balão de fala, a hashtag da série |
| Capa com a logo | foto escurecida, a logo grande no centro, uma frase |

- No editor, a etapa Layout lista os tipos que o cliente usa e a etapa Texto mostra os campos de cada tipo. Trocar de tipo preenche os blocos vazios com um conteúdo de exemplo.
- Em Tipografia há duas opções novas, para qualquer arte: título em caixa alta e tarja atrás do destaque. A fonte condensada Oswald entra no menu de fontes.
- No cadastro do cliente, a etapa Modelos tem "Tipos de post", com miniaturas já nas cores dele. A prova monta uma arte de cada tipo marcado.
- A conferência ganhou três checagens: lista vazia ou com mais de 6 itens, preço faltando, e o aviso de que o tipo pede foto recortada.
- Tabela de ofertas e programação se escrevem uma linha por item, com as partes separadas por barra (`Escova e maquiagem | 269,00`; `Quinta 25 | Nome da atração | das 19h à 1h`). A conferência avisa oferta sem preço, mais de 3 ofertas e mais de 4 dias.
- Os tipos com duas ou três fotos mostram, na etapa Imagem, um seletor para cada foto a mais. A conferência avisa quando as fotos estão repetidas.
- A meew ficou como estava, com as estruturas do design system dela. Os clientes de exemplo usam alguns tipos, com posts de exemplo.

## Vários clientes, agenda e situação

- **Cliente como cor.** Cada cliente recebe uma das oito trilhas de cor da Agenda do design system (`--agenda-pessoa-1..8`), com a sigla ao lado. A cor aparece no filtro, na agenda, na galeria, em Hoje e no editor. O filtro de cliente vale para Hoje, Agenda e Posts ao mesmo tempo.
- **Clientes de exemplo.** A meew é real. A Padaria Central e o Studio Lume são clientes de exemplo, com paleta, logo e posts inventados só para o protótipo mostrar a rotina de vários clientes.
- **Todo post tem dia, hora e canais** (Instagram, Facebook, LinkedIn).
- **Situações:** ideia, rascunho, aguardando aprovação, aprovado, agendado e publicado. "Atrasado" e "Ajuste pedido" são calculados. Os selos seguem o design system: tinta para o estado comum; matiz só onde a Agenda da Eazy usa (aguardando em `status-aguardando`, atrasado em `status-aberto`, agendado no verde de "confirmado").
- **Ideia** é um lembrete na agenda, sem arte. Vira rascunho ao abrir no editor.
- **Agendar** pede dia, hora e canais, e mostra o que mais sai naquele dia. O protótipo vive em sábado, 12 de dezembro de 2026, às 10h30.

## Configurações

Seguem a grade que o Eazyleads, o Eazy Prospect e o Eazyspace alinharam em 01/12/2026, na mesma ordem e com os mesmos nomes:

- **À esquerda, a pessoa:** Sua conta (Perfil, Segurança, Alertas, Entrar com um convite), Time, IA, Preferências.
- **À direita, a empresa:** Plano e uso, Sua empresa, Criação (a seção própria do eazymidia), Canais e Avançado, que começa fechado.

Também seguem o modelo da família:

- **Convites:** código com papel, Copiar e Mandar no WhatsApp, códigos em aberto e convite por e-mail. Os papéis foram adaptados ao produto: Editor, Aprovador e Administrador.
- **Conexões:** seguem o modelo do Eazy Prospect, com a conexão no lugar, sem janela, e um Desconectar que pede confirmação na própria linha.

A marcação e o estilo vêm do código do Eazy Prospect (`ConfiguracoesHub.tsx` e `styles/eaz-conta.css`). O CSS foi copiado para `assets/ds/eaz-conta.css` sem mudanças. A única diferença fica em `app.css`: no Time, as colunas do papel e do último acesso são mais estreitas e a etiqueta de duas etapas quebra linha. Na grade da família, numa coluna de 540 px, o nome cortava e a etiqueta invadia a coluna do papel. Vale levar a correção para os outros produtos.

## Acabamento

O que tira das artes o ar de modelo pronto. Três escolhas ficam no design system do cliente e valem para todas as artes; a quarta é de cada post.

| o quê | opções | onde |
|---|---|---|
| Foto | natural, preto e branco, duas cores (preto e branco com a cor primária por cima) | cadastro, etapa Acabamento |
| Textura | nenhuma, papel, grão, retícula, linhas: uma camada por cima da arte inteira | cadastro, etapa Acabamento |
| Enfeites | nenhum, rabiscos, pontos, ondas: desenhos nos cantos, nas cores da marca, atrás do texto | cadastro, etapa Acabamento |
| Adesivo | selo de explosão, coração e alerta (prontos, nas cores da marca) e os que o cliente enviou | editor, etapa Elementos: qual, o canto e o tamanho |

- Em duas cores, a pessoa recortada das estruturas de marca continua em preto e branco, na frente da cor. A logo e os adesivos nunca mudam de cor.
- Os adesivos do cliente são imagens em PNG sem fundo, enviadas no cadastro: mascote, selo, ilustração, elemento 3D. É por aqui que entram as peças que o motor não desenha.
- Bebas Neue e DM Serif Display entram no menu de fontes, ao lado de Inter, Rubik, Plus Jakarta Sans e Oswald.
- Mudar o acabamento depois da prova pede outro olhar nas artes, como qualquer mudança no design system.
- A meew ficou sem acabamento, como no design system dela. A Padaria Central usa papel e rabiscos; o Studio Lume, foto em duas cores e pontos.

O que continua fora: papel rasgado e fita, formas orgânicas com contorno desenhadas pelo motor, e ilustração, mascote ou elemento 3D criados aqui dentro. Essas peças só entram como adesivo enviado, ou geradas no Magnific fora do protótipo.

## O que é simulado

- A geração de imagem e as respostas do Eazy, incluída a pauta da semana.
- As fotos da prova: no produto, as artes com foto gerariam imagem no Magnific; aqui usam a foto enviada pelo cliente, se houver, ou fotos de exemplo.
- O que o motor de artes ainda não faz: papel rasgado e fita, formas orgânicas com contorno, e criar ilustração, mascote ou elemento 3D (entram como adesivo enviado pelo cliente). O adesivo fica num dos quatro cantos, não em posição livre, e é um por arte.
- Nada fica salvo ao recarregar a página, incluídos os clientes cadastrados.
- A publicação nas redes: "Marcar como publicado" é manual.
- O link de aprovação é de mentira: no protótipo a página do cliente abre dentro do app, com um aviso no topo e o botão "Voltar ao app".
- Conectar a Meta, o LinkedIn e o Google Drive.
- Exportar.
- Os números de uso, os outros membros do time e o histórico, que são exemplo.

Funciona de verdade:

- Todos os ajustes do editor, desfazer e refazer (⌘Z, ⌘⇧Z) e a conferência contra as regras da marca, com o atalho Ajustar para a aba certa.
- O ciclo do post: ideia, rascunho, aguardando, aprovado, agendado, publicado, com Desfazer em cada passo. Mexer num post aprovado ou agendado o devolve ao rascunho.
- As ações em lote da galeria, com prévia das datas novas antes de agendar ou remarcar.
- O cadastro do cliente: subir logo, fotos, modelos, adesivos e fonte (arquivos de verdade), medir as cores da imagem, ler os modelos e montar o design system a partir deles, derivar a logo branca, a amostra ao vivo, aprovar, editar com nova versão e guardar regra nova.
- A página do cliente: aprovar, pedir ajuste e desfazer. O que o cliente responde aparece em Hoje, na agenda e no editor.
- A agenda: as três visões, o filtro por cliente, a cor por cliente ou por situação, arrastar para remarcar, criar post ou ideia num espaço vazio.
- Subir uma foto do computador para dentro da arte.
- A troca de tema.

## O que o design system ainda não tem

- **Símbolo do eazymidia:** não existe. A lateral mostra um espaço tracejado no lugar. O guia de marca pede um símbolo novo a partir do balão, nas quatro versões.
- **Ícones:** os de redes sociais (Instagram, LinkedIn) não estão entre os 119 da folha. Foram usados glifos genéricos (`share-network`, `briefcase`).

## Arquivos

- `index.html`, `app.css`, `app.js`, `settings.js`: o protótipo.
- `assets/ds/`: cópia de `tokens.css`, `bundle.css` e da fonte Inter, de `eazylead/design-system`.
- `assets/eazy/`: as artes do rosto do Eazy.
- `assets/marcas/meew/`: a logo, as fotos da prova e as miniaturas dos posts.
