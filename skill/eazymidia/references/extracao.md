# Leitura: das referências ao sistema e ao plano de modelos

A leitura produz duas coisas. O **design system** diz o que é da marca e vale em toda arte: cores, letras, logo, tipo de foto, voz, regras. O **plano de modelos** diz que desenhos a marca vai ter, um por referência. Descrição vaga ("visual moderno e limpo") não serve para nenhuma das duas. Medida serve ("título em caixa alta, peso 900, maiúscula com 14% da largura da arte, encostado à esquerda").

## 1. Antes de olhar: medir

Rode `scripts/medir_cores.py` na pasta de exemplos. Leia a saída antes de abrir as imagens:

- **Proporções**: os formatos que a marca usa de fato.
- **Cores do conjunto**: a coluna "exemplos" diz em quantas artes a cor aparece. Cor presente em quase todas é da marca. Cor que aparece em uma só costuma vir da foto.
- **Fundo provável**: a cor dominante na moldura externa de cada arte.

Texto fino ocupa pouca área e pode ficar abaixo do corte de 1%. Se a cor do título não aparecer na lista, rode de novo com `--min 0.3` no exemplo em questão.

O script junta cores muito próximas (distância 5) e mantém separadas as que o olho distingue, como branco e creme. Em arte com degradê ou foto, isso espalha uma mesma cor em várias linhas: rode com `--delta 10` para juntá-las.

Em arte com foto de página inteira, as cores medidas descrevem a foto. A cor da marca está nos elementos por cima (faixa, selo, título): meça com `--min 0.3` e cruze com as artes de fundo chapado.

Quando as referências são de terceiros, meça as cores no material da própria marca (logo, peça institucional, site), não nelas.

Meça sempre por este script. Captura de tela traz o perfil de cor do monitor, e o mesmo pixel lido sem converter dá outro hex (um âmbar `#F9A718` vira `#EDAB41`). O script converte para sRGB, que é como o navegador e a arte entendem a cor.

## 2. Uma ficha por referência

Leia cada imagem com `Read` e registre em `fichas-exemplos.md`, uma seção por arquivo:

| Campo | O que anotar |
|---|---|
| Arquivo e formato | nome, tamanho, proporção (do script) |
| De quem é | da própria marca, ou de terceiros (de quem). Se for de terceiros: o que nela é identidade alheia e não pode entrar (símbolo, mascote, logo, foto, frase) |
| Tipo de post | promoção, educativo, institucional, depoimento, data, produto, opinião |
| **Ideia do desenho** | uma frase que diga o que faz esta arte ser este desenho. "Cartão torto sobre foto de mesa, com o texto justificado em duas colunas" |
| **Escala do título** | altura da letra maiúscula em % da largura da arte, e o que isso dá em 1080 px. Quantas linhas, quanto da largura ocupa |
| **Vozes de letra** | cada voz: estilo (grotesca, serifa, condensada, manuscrita), peso, caixa, espaçamento, entrelinha aparente. O que a ênfase faz (troca de peso, de cor, itálico, faixa atrás) |
| **Ocupação e respiro** | o que enche a arte e onde fica o vazio. O vazio é de que tamanho |
| **Gesto gráfico** | forma, faixa, retícula, fio, inclinação (em graus), numeração. Com o peso do traço |
| Fundo | cor chapada (hex medido), foto inteira, textura |
| Imagem | foto ou ilustração; assunto; enquadramento; luz; tratamento (recorte, retícula, filtro) |
| Logo | versão, canto, largura em % da arte, respiro |
| Margens | distância do conteúdo à borda, em % |
| Texto da arte | o que está escrito, para a voz |

Os quatro campos em negrito são os que viram o modelo. Sem eles, o modelo sai genérico.

## 3. Consolidar

Compare as fichas e separe:

- **O que as referências têm em comum.** Vai para o design system e para o `base.css`: as cores, as vozes de letra, o jeito da ênfase, a assinatura, a margem, o tipo de foto.
- **O que muda de uma para outra.** É o que distingue os modelos: o fundo, o gesto gráfico, o tamanho do título, a posição do texto.
- **O que fica de fora.** Identidade de terceiros, exceções sem padrão, o que a marca não tem como sustentar (uma foto de estúdio que ela não vai produzir).

Regra de frequência para o que entra no sistema: aparece em pelo menos 60% das referências, é regra; aparece num grupo coerente, é característica daquele grupo de modelos; aparece em uma ou duas sem padrão, é exceção e fica na ficha.

Se as referências misturam fases diferentes da marca (identidade antiga e nova), pergunte qual vale antes de consolidar. Média de duas identidades não é nenhuma das duas.

## 4. O plano de modelos

Agrupe as referências pelo desenho. Duas são do mesmo grupo quando a ideia do desenho é a mesma, ainda que cor e foto mudem. Cada grupo vira um modelo.

| id | Nome | De | Ideia do desenho | Serve para | Foto |
|---|---|---|---|---|---|
| `cartao` | Cartão sobre a foto | 05-xxx.png | cartão torto sobre foto de mesa, texto justificado | frase de posição, bastidor | sim |

- Não há número certo de modelos. Dez referências com dez desenhos dão dez modelos. Dez referências com três desenhos dão três.
- Dois modelos não podem ter a mesma composição. Se só a cor muda, é variação de um modelo.
- O conjunto precisa cobrir os tipos de post que a marca publica. Se faltar um tipo (a marca faz promoção e nenhuma referência é de promoção), diga ao usuário e peça uma referência, em vez de inventar um desenho sem origem.
- Quando há uma peça da própria marca entre referências de terceiros, ela vira um modelo e dá o tom dos outros (a faixa, a assinatura, a inclinação).

O plano entra na seção 5 do `design-system.md` e é mostrado ao usuário na revisão, antes de qualquer modelo ser escrito.

## 5. Origem de cada fato

| Marca | Quando usar |
|---|---|
| **medido** | saiu do script (hex, proporção) |
| **visto N/M** | observado em N das M referências |
| **informado** | o usuário disse, ou está no manual de marca |
| **suposto** | inferência sem confirmação; entra também em Pendências |

Valor informado vence valor medido: se o manual diz `#0A3D62` e o script mediu `#0B3E63`, vale o manual (a diferença é compressão do arquivo).

## 6. Tipografia

É a parte mais fraca da leitura. Faça assim:

1. Descreva cada voz com precisão (ficha).
2. **Se o usuário informou as fontes da marca, use essas** e pule o passo 3: elas são **informado**. Confira só que a família existe e tem os pesos que o desenho pede; se faltar um peso, pergunte.
3. Sem fonte informada, proponha de duas a três famílias próximas para cada voz, de uso livre, que existam no Google Fonts ou que o usuário tenha em arquivo. Confira que a família existe e tem os pesos que o desenho pede antes de escrever o endereço em `marca.json`.
4. Marque como **suposto** e leve à revisão do usuário. Se ele tiver o arquivo da fonte, ele entra em `fontes/` e a fonte passa a **informado**.

Nunca afirme o nome de uma fonte só por ter olhado a imagem.

## 7. Estilo de imagem

Descreva em palavras o que se repete nas fotos ou ilustrações: assunto, enquadramento, luz, paleta, clima, tratamento, e o que nunca aparece. Esse texto orienta a geração das fotos. Se a marca usa fotos reais do negócio, registre isso como regra: a geração entra só para fundo, textura ou cena de apoio.

## 8. A vibe

A vibe é o que o post faz a pessoa sentir antes de ler. Ela vem das fontes que o usuário apontou na Rodada 1 (o site, o perfil, o app), e pesa mais do que as referências quando ele diz que é dali que vem.

Para cada fonte da vibe, abra e olhe de verdade (o site no navegador, rolando a página inteira) e anote:

- **clima**: escuro ou claro, calmo ou intenso, sério ou leve;
- **cor em uso**: qual cor domina, qual aparece só em detalhe, se há brilho, degradê ou textura;
- **foto e imagem**: pessoa, produto, tela, 3D, ilustração; luz e enquadramento;
- **ritmo**: muito respiro ou muita coisa junta, blocos grandes ou pequenos;
- **texto**: tamanho dos títulos, tom das frases, o que se repete.

Escreva a vibe em três a cinco palavras e uma frase ("escuro, limpo, brilho verde: o produto na frente e frases curtas para quem vende") e leve à Direção. No `design-system.md`, ela fica em "Marca", com a origem. O que a vibe pede vira regra do sistema (cor dominante, tipo de foto, ritmo), e os modelos são conferidos contra ela: um modelo fiel à referência que não passa a vibe da marca não está pronto.

Do site e do perfil vale o mesmo que das referências: cor, letra e foto do próprio cliente podem entrar; marca, texto e foto de terceiros que apareçam neles, não.

