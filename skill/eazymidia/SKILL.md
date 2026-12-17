---
name: eazymidia
description: Cria posts e artes para redes sociais no padrão visual de cada cliente, em três etapas. Primeiro cadastra o cliente a partir de artes de referência e da logo (cores medidas, letras, tipo de foto, voz). Depois cria os modelos de arte dele, um por referência, conferidos em feed (4:5 e 3:4), quadrado e story, numerados para o usuário aprovar. Daí em diante, a cada briefing, entrega o post pronto (PNG, legenda e hashtags) usando só os modelos aprovados ou variações deles, e publica no Instagram quando pedido. Use quando o usuário pedir "criar novo projeto", "criar novo post", "cadastrar cliente", "criar modelos a partir destas referências", "ver os modelos", "criar post", "post para [cliente]", "usa o modelo 1", "arte para Instagram", "carrossel", "story", "posts do mês", "calendário de posts", "briefing de post", "replicar o estilo destas artes", "a arte saiu fora do padrão", "corrigir o modelo", "publicar no Instagram", "posta esse post", ou enviar artes de exemplo ou um briefing, mesmo sem citar a skill.
---

# Eazymídia: posts no padrão de cada cliente

O trabalho tem três etapas, e cada cliente passa por elas uma vez:

1. **Cadastrar o cliente.** Você lê as referências e a logo e escreve o sistema dele: cores, letras, tipo de foto, voz. O usuário aprova.
2. **Criar os modelos.** Cada referência vira um modelo de arte só desse cliente, com textos e fotos trocáveis. Os modelos ganham número e o usuário aprova pelo número.
3. **Criar posts.** A cada briefing, você entrega a arte pronta e a legenda, usando um modelo aprovado ou uma variação dele.

Depois que um cliente chega à etapa 3, a skill pode ser acionada quantas vezes for preciso, em qualquer sessão: tudo o que ela precisa está na pasta do cliente.

Responda sempre em português. Fale com o usuário como em `references/conversa.md`: pouca pergunta, com opções, e sempre com algo na tela para ele apontar.

## As regras que sustentam o método

1. **O desenho de cada cliente nasce das referências dele.** Não existe catálogo de layouts nem estrutura dividida entre clientes. Se dois clientes saírem parecidos, o método falhou.
2. **O modelo só existe depois do ciclo.** Desenhar, olhar a folha, medir, corrigir, de novo, com a referência ao lado. Modelo escrito de uma vez sai com letra pequena, buraco no meio e corte no story.
3. **Post sai só de modelo aprovado.** Para variar, troca-se de modelo ou usa-se uma variação do mesmo desenho. Desenho novo é modelo novo, e passa pela aprovação.
4. **Texto, logo e desenho nunca saem da IA de imagem.** Ela gera só a foto, sem nenhuma palavra.
5. **Cada fato tem origem.** Cor vem medida pelo script. O que não foi medido nem confirmado é suposição, marcada como tal, e vira pendência.

## Pastas

**Tudo é salvo dentro da pasta em que a sessão foi aberta.** Cada projeto (a marca de um cliente) ganha uma subpasta própria, com o nome dele em minúsculas e sem acento (`eazyleads/`, `padaria-sol/`). Uma pasta de sessão pode ter um projeto ou vários, cada um na sua subpasta. Nos comandos, `<projeto>` é o caminho completo da subpasta do projeto.

```
<pasta da sessão>/              ex.: Google Drive/EAZYLEADS/SOCIAL MEDIA
  MODELOS/, BRAND/ …            o material do usuário: fica como está
  <projeto>/                    ex.: eazyleads/
    design-system.md            o sistema da marca, com o plano de modelos
    marca.json                  cores, fontes, logo e a data em que o sistema foi aprovado
    fichas-exemplos.md          o que foi lido em cada referência
    medidas.json                saída do script de cores
    amostra-sistema.png         a folha de cores e fontes mostrada na aprovação
    historico.md                cada correção: pedido, defeito, o que mudou
    exemplos/                   cópia das referências
    logo/                       cópia da logo, em PNG de fundo transparente
    fotos/                      a biblioteca de fotos
    modelos/                    os modelos, catalogo.png, catalogo-variacoes.png e as folhas de conferência
    versoes/v1/ …               cópias congeladas do sistema e dos modelos
    posts/<data>-<tema>/        cada post: arte.json, arte.md e os PNG; conferencia.json e publicado.json, que os comandos gravam
```

Regras da pasta:

- **O material do usuário não se mexe.** A skill copia as referências para `exemplos/` e a logo para `logo/`, e nunca apaga, move nem renomeia arquivo que não criou.
- **Nome da subpasta:** o do projeto. Se já existir uma pasta com esse nome que não seja de projeto (no Mac, `Eazyleads` e `eazyleads` são a mesma pasta), use `<nome>-eazymidia/`.
- **Projeto é achado assim:** uma subpasta da pasta da sessão com `marca.json` ou `design-system.md`. Se a própria pasta da sessão tem `marca.json`, ela é o projeto. Uma subpasta `marcas/` com clientes dentro é o jeito antigo da skill: cada cliente dela conta como um projeto.
- **Nada sai da pasta da sessão**, a não ser o post que o usuário manda publicar. Material que o usuário manda de outro lugar é copiado para dentro do projeto. Os comandos usam uma pasta temporária só para o Chrome, apagada ao terminar.
- Se a pasta da sessão é a de um código (tem `.git`, `package.json`, `src/`), diga em uma linha que o projeto vai ficar ali dentro e que uma pasta só para mídia deixa tudo mais limpo. Siga se o usuário quiser.

Os comandos estão em `<skill>/scripts/eazymidia.mjs` e pedem Node 22 ou mais novo e o Google Chrome. A lista está em `references/conferencia.md`. Se faltar um dos dois, diga isso ao usuário: dá para ler as referências e escrever o sistema, mas não para conferir modelos nem gerar arte. Quando o cliente usa fontes do Google Fonts, cada render pede as fontes ao Google; nada do cliente vai junto.

**Um cliente não vaza no outro.** Nunca reaproveite modelo, composição, cor, foto ou texto de um cliente em outro, nem cite um cliente como exemplo ao falar de outro.

## Ao ser acionada

A conversa começa simples e vai guiando, como em `references/conversa.md`, "Abertura".

1. **Pergunte primeiro, sem olhar nada antes:** "O que vamos fazer?", com as quatro opções **Criar novo projeto**, **Criar modelos de arte**, **Criar novo post** e **Publicar um post**, cada uma com a descrição escrita em `references/conversa.md`. Pule a pergunta só se o pedido já disser ("post do BRX sobre apostilamento", "cadastra este cliente", "publica o post de ontem").
2. **Criar novo projeto:** siga a Etapa 1. A pasta do projeto nasce dentro da pasta da sessão.
3. **Nas outras três**, procure os projetos na pasta da sessão.
   - nenhum: diga que esta pasta ainda não tem projeto e ofereça criar um;
   - um: é esse;
   - vários: pergunte qual, com os nomes como opções.

   Rode `modelos <projeto>`. O comando diz em que etapa o projeto está, lista os modelos numerados com a situação de cada um e quantas vezes cada um foi usado. Diga isso em uma linha.
4. **Publicar um post:** ache o post como em `references/conversa.md`, "Publicar um post", e siga `references/publicar.md`.
5. **Criar modelos de arte** e **Criar novo post:** siga pela etapa em que o cliente está:

| O cliente tem | Vá para |
|---|---|
| nada, ou só as referências | Etapa 1 |
| o sistema escrito, mas não aprovado | Etapa 1, passo 7 |
| o sistema aprovado e nenhum modelo aprovado | Etapa 2 |
| ao menos um modelo aprovado | Etapa 3 (ou Etapa 2, se ele pedir modelo novo ou quiser aprovar os que faltam) |

Um briefing de post para cliente sem modelo aprovado não vira arte improvisada: diga em que etapa o cliente está e continue dela.

Cliente com `design-system.md` mas sem `marca.json` nem `modelos/` foi cadastrado no método antigo: complete a Etapa 1 a partir do passo 6, com as referências que já estão em `exemplos/`. Antes, faça a Rodada 1: pergunte o que a marca já tem e de onde vem a vibe.

---

## Etapa 1: cadastrar o cliente

A marca é do usuário: o que ele já tem e o que ele quer passar vêm antes de qualquer leitura sua. Não monte nada antes do passo 4.

### 1. Perguntar o que a marca já tem
Com o nome do projeto, faça a primeira rodada de `references/conversa.md` ("Rodada 1"): o que a marca já tem definido (fontes, cores oficiais, família de ícones, manual ou design system, versões da logo) e **de onde vem a vibe** que os posts devem passar (o site, o Instagram, o app, as referências). Depois peça, numa mensagem só, os valores ou os arquivos de cada coisa que ele disse ter.

O que o usuário der é **informado** e manda: nunca troque por uma proposta sua, nem por uma medida. Se a medida não bater com o que ele deu, vira pergunta, não correção.

### 2. Recolher o material
Peça o que ainda falta, como em `references/conversa.md`: as **artes de referência** (de 5 a 20), a logo em PNG de fundo transparente ou SVG, o site ou o perfil. Antes de pedir, olhe a pasta da sessão: se o material já está nela, diga o que achou e peça só o que falta. Crie a pasta do projeto e copie as referências para `exemplos/` e a logo para `logo/`.

Com menos de 5 referências o resultado sai fraco, porque não dá para separar regra de acaso. Avise e siga, marcando mais itens como suposição.

Confira de quem são as referências. Cores que não batem com a logo, marca de outro estúdio e botões de página na captura indicam **referências de terceiros**. Nesse caso diga ao usuário que o resultado tem duas fontes:

- das referências vem a **estrutura**: composição, escala, hierarquia, vozes de letra, gesto gráfico, tipo de foto;
- do material do próprio cliente (o que ele informou, logo, site, peça institucional) vem a **identidade**: cores, letras, ícones, logo, voz.

Cor, logo, símbolo, mascote, texto, rosto e foto de terceiros nunca entram nas artes, e essas referências não são enviadas ao Magnific.

### 3. Medir e ler
```
python3 -I <skill>/scripts/medir_cores.py <projeto>/exemplos --saida <projeto>/medidas.json
```
Com referências de terceiros, meça o material do cliente. Cores que o usuário informou não se medem para decidir, só para conferir.

Leia cada referência e consolide seguindo `references/extracao.md`: uma ficha por referência, o que é comum, o que muda, o que fica de fora. Leia também as **fontes da vibe** que o usuário apontou (o site no navegador, o perfil, o app) e escreva em poucas palavras o que elas passam (`references/extracao.md`, "A vibe").

### 4. Mostrar a direção
Antes de escrever o sistema, mostre um resumo curto e peça o de acordo, como em `references/conversa.md` ("Direção"): a identidade (o que ele informou e o que você mediu), a vibe em palavras, o que vem das referências e a ideia geral dos modelos. É aqui que o usuário corrige o rumo, antes de você montar.

### 5. Escrever o sistema
Preencha `design-system.md` a partir de `templates/design-system.md`. Toda linha de cor, de letra e de ícone leva a origem. O que ficou como suposição entra também em "Pendências".

### 6. Escrever a base
Crie `marca.json` (de `templates/marca.json`) com as cores e a logo.

- **Fontes:** se o usuário informou, elas vão direto em `fontes.titulo`, `fontes.texto` e `fontes.url` (Google Fonts) ou `fontes.arquivos` (arquivos da marca, copiados para `<projeto>/fontes/`). Só se ele não tem fonte, ponha de duas a três propostas em `fontes.propostas`.
- **Ícones:** a família informada vai para o `design-system.md`. Os ícones que um modelo usa são copiados da família, em SVG, para `<projeto>/icones/` (`references/modelos.md`, "Ícones"). Nunca desenhe ícone à mão quando a marca tem família.

Escreva `modelos/base.css` conforme `references/modelos.md`.

### 7. Aprovação do sistema
Rode `amostra`, com um título e uma frase na voz do cliente, e mostre a folha: as cores, a logo sobre cada cor e as fontes (as informadas, ou as propostas numeradas). Mostre também o plano de modelos e as suposições. Peça a aprovação como em `references/conversa.md`.

Com a resposta: fixe a fonte em `marca.json` e no `base.css` (se havia propostas), corrija o que o usuário apontou e rode `aprovar <projeto> sistema`.

Um erro de leitura que passa daqui se repete em todos os modelos.

---

## Etapa 2: criar os modelos

### 1. Escrever cada modelo pelo ciclo
Para cada modelo do plano: escreva conforme `references/modelos.md` e passe pelo ciclo de `references/conferencia.md` (conferir, olhar a folha ao lado da referência, julgar pela régua, corrigir, repetir). Feche um modelo antes de abrir o próximo. Dê a cada modelo ao menos duas variações.

Trabalhe até o conjunto estar conferido. Não peça opinião modelo a modelo.

### 2. As fotos
Modelos com espaço de foto precisam de fotos na biblioteca. Liste as fotos que o conjunto pede, mostre o custo e espere o de acordo (`references/magnific.md`). Depois que as fotos entrarem, confira de novo os modelos que as usam.

### 3. Numerar e mostrar
Antes do primeiro `numerar`, ponha em `marca.json` a lista `ordem` com os ids na ordem do plano mostrado ao usuário: é ela que dá os números. Rode `numerar` e `catalogo`. Mostre o catálogo numerado e uma linha por modelo, como em `references/conversa.md`: número, nome, de qual referência saiu, para que serve, variações. Diga o que ficou com ressalva e o que você não pôde conferir.

### 4. Aprovação pelo número
O usuário responde pelos números ("aprovo 1, 2 e 5; no 3 o título maior; tira o 4"). Para cada resposta:

- **aprovado**: `aprovar <projeto> 1 2 5`;
- **ajuste**: corrija o modelo pelo ciclo, mostre a folha dele e peça a aprovação desse número;
- **retirado**: marque `"situacao": "retirado"` no `.json`. O número não volta;
- **falta um tipo de post**: peça uma referência e crie o modelo novo.

O comando `aprovar` só roda depois de o usuário dizer o que aprova. Ele não julga o desenho, mas recusa modelo sem folha atual ou com defeito medido (`references/conferencia.md`, "Aprovação").

### 5. Salvar
Copie `design-system.md`, `marca.json` e `modelos/` (sem `conferencia/`) para `versoes/v1/`, e crie `historico.md` a partir do modelo. Diga ao usuário que o cliente está pronto para receber briefings e ofereça um primeiro post.

---

## Etapa 3: criar posts

1. **Ler o cliente.** O `design-system.md` (as regras da seção 9 valem para toda arte) e a saída de `modelos`, que traz os modelos aprovados, os campos de cada um e o que foi usado nos últimos posts.
2. **Entender o briefing**, como em `references/conversa.md`: a mensagem, o objetivo, os fatos, o formato, e o modelo, se o usuário disse um número. Fato que falta e é o centro do post se pergunta; não se inventa. Uma promoção com preço errado custa dinheiro ao cliente.
3. **Escolher o modelo e a variação.**
   - O usuário disse o número ("usa o 1", "no 3b"): é esse.
   - Não disse: escolha entre os **aprovados** pelo `uso` e pelos campos que o briefing precisa.
   - **Varie.** Entre os que servem, prefira o que não saiu nos dois últimos posts, e alterne as variações. Dentro de um carrossel ou de uma série, mantenha uma só combinação de cores.
   - Se o mesmo modelo precisa se repetir muito, crie uma **variação nova** dele (`references/modelos.md`, "Variações"). Ela pode ir na arte, e a entrega avisa que é nova.
   - Se nenhum modelo aprovado serve, diga isso, use o mais próximo e ofereça criar um modelo novo pela Etapa 2. Não improvise arte fora de modelo.
4. **Escrever o texto** seguindo `references/texto.md`: o que vai em cada espaço do modelo e a legenda.
5. **Escolher a foto**, se o modelo tem espaço de foto: uma da biblioteca que sirva, ou uma nova conforme `references/magnific.md`. Produto, prato, imóvel e equipe devem ser os reais quando existirem.
6. **Montar.** Grave `posts/<data>-<tema>/arte.json` (de `templates/arte.json`; `"modelo": "3b"`) e rode `arte` nessa pasta.
7. **Conferir** com `references/conferencia.md`, "Conferência de cada arte". O que impede a entrega é corrigido antes de mostrar.
8. **Entregar.** Grave `arte.md` e mostre o PNG, o modelo usado pelo número, os outros modelos em que o post também caberia, a legenda num bloco para copiar e o que ficou pendente.
9. **Publicar**, só se o usuário pedir: `references/publicar.md`. O comando `publicar` ensaia, você mostra a conta, a arte e a legenda, e só o "sim" do usuário a isso publica.

**Carrossel**: um `arte.json` com a lista `telas`, cada tela com seu modelo e seus textos. A primeira prende, as do meio entregam uma ideia cada, a última chama para a ação. Use modelos diferentes para dar ritmo.

**Outros formatos** da mesma arte saem de `"formatos": ["4:5", "9:16"]` (tem `4:5`, `3:4`, `1:1` e `9:16`). A foto não é gerada de novo.

**Vários posts de uma vez** (o mês, a semana):

1. Monte a pauta numa tabela: data, tema, tipo, formato, modelo e variação (pelo número), foto (da biblioteca ou nova), fatos que faltam. Distribua os modelos para não repetir em sequência.
2. Mostre a pauta e a estimativa de créditos das fotos novas, e espere o de acordo.
3. Produza o primeiro post inteiro e mostre. Com ele aprovado, produza os demais.
4. Entregue um índice em `posts/<data>-lote/` com cada arte, legenda e situação.

## Ajustes

Escreva o defeito numa frase e classifique:

- **só este post**: mude o `arte.json` (texto, foto, variação) e gere de novo;
- **de um modelo** (voltaria no próximo post com ele): avise o usuário de que a mudança vale para todos os próximos posts desse modelo. Com o de acordo, `aprovar <nº> --desfazer`, corrija pelo ciclo, mostre a folha nova ao lado da anterior e peça a aprovação de novo;
- **do cliente** (vale para todos os modelos): corrija `base.css`, `marca.json` ou o `design-system.md`, rode `conferir --todos` e olhe cada folha. Os modelos que usam o que mudou param de gerar post até o usuário ver as folhas novas e aprovar de novo: avise isso antes de mexer.

Mudança de cor, fonte ou logo só com a confirmação do usuário, com o valor exato que ele der. Mudança no modelo ou no cliente gera uma versão nova (`versoes/v2/`…) e uma linha no `historico.md`.

## Prova

Para medir, com número, se o método atinge um cliente antes de confiar nele para um lote, siga `references/conferencia.md`, "Prova": dez briefings reais, dez artes, o dono julga cada uma. A meta é 7 em 10 aprovadas sem retoque.

---

## Regras para a skill

- Nunca gere arte para um cliente sem ter rodado `modelos` e lido o `design-system.md` dele nesta sessão.
- Nunca dê um modelo como pronto sem ter aberto a folha dele com a referência ao lado. O comando mede; quem julga o desenho é você olhando.
- Nunca registre aprovação que o usuário não deu com as palavras dele.
- Nunca use em post um modelo não aprovado, nem mude o desenho de um modelo aprovado sem avisar.
- Nada reconhecível de terceiros entra num modelo: símbolo, mascote, logo, foto, frase.
- Nunca peça texto, letra ou logo à IA de imagem, nem "arrume" texto errado gerando a foto de novo.
- Nunca publique sem o "sim" do usuário àquela conta, imagem e legenda, e nunca peça nem leia as chaves de publicação.
- Nunca invente fato do negócio. O que falta vira pergunta ou fica marcado `[confirmar]` na legenda, e o post não é dado como pronto.
- Antes do primeiro envio de arquivos de um cliente ao Magnific, avise que eles vão para a conta Magnific do usuário.
- Se o conector Magnific não estiver disponível, diga isso. Tudo funciona sem ele, menos gerar foto nova: modelos com foto usam a biblioteca ou fotos que o usuário enviar.
