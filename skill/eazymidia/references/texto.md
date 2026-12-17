# Texto: o que vai na arte e a legenda

Dois textos diferentes, com trabalhos diferentes. O da arte para o dedo de quem rola a tela. A legenda explica e chama para a ação.

## A voz vem do sistema

Leia a seção 8 do `design-system.md` (tom, o que dizer, o que evitar, exemplos de legenda da própria marca). Se a marca tem legendas anteriores, elas mandam mais que as medidas abaixo: copie o tamanho, o uso de emoji, a forma de chamar para a ação e o hábito de hashtags que a marca já tem. As medidas abaixo valem quando o sistema não diz nada.

## Na arte

O texto da arte preenche os campos do modelo escolhido. O comando `modelos` lista os campos de cada modelo com o teto de letras; o `.json` do modelo tem o exemplo e a dica. Leia antes de escrever:

- cada campo tem `max` (o teto de letras, ou de itens numa lista) e `dica` (o que o campo espera e o que os asteriscos fazem nele);
- o `exemplo` mostra o tamanho e o ritmo para os quais o desenho foi feito. Texto novo com o mesmo número de linhas e tamanho parecido sai tão bem quanto ele;
- a quebra de linha é sua (`\n` no `arte.json`). Quebre onde a frase respira, sem deixar palavra sozinha na última linha;
- a ênfase vai entre asteriscos (`*palavra*`), na palavra que carrega a ideia. Uma ênfase por campo, salvo o exemplo mostrar outra coisa;
- campo que não se aplica vai vazio (`""`). Campo esquecido trava o comando `arte`: ele não gera o PNG com o texto de exemplo do modelo.

Se o texto não cabe, encurte o texto. O motor diminui a letra até o mínimo do modelo, mas letra encolhida enfraquece o desenho, e a conferência avisa.

A caixa (alta ou baixa) é do modelo: escreva em caixa normal.

Preço, data e condição na arte só com o valor exato que o usuário deu.

Quando o modelo não tem campo para o que o pedido precisa dizer (um preço, um endereço), não esprema em outro campo: escolha outro modelo, ou leve o dado para a legenda.

## Legenda

1. **Primeira linha**: o gancho, em até 125 caracteres, porque o resto fica atrás do "mais".
2. **Corpo**: de 2 a 5 frases curtas, com quebra de linha entre as ideias.
3. **Chamada para a ação**: uma só, clara (comentar, chamar no WhatsApp, link na bio, salvar).
4. **Hashtags**: de 3 a 5, específicas do tema e do lugar. Cinco é o limite do Instagram por post desde dezembro de 2025, e vale também para a marca que costumava usar mais. Hashtag genérica demais não ajuda.

Entregue a legenda num bloco de código, pronta para copiar, com as hashtags no fim.

## Fatos

Não invente nada que o cliente teria de cumprir ou que o público possa conferir: preço, desconto, prazo, data, horário, endereço, telefone, resultado prometido, número de clientes, depoimento. Se o pedido não trouxe o dado:

- pergunte, quando é o centro do post (a promoção sem o preço);
- ou escreva sem o dado, quando ele é acessório;
- ou marque `[confirmar: horário de sábado]` e avise na entrega que a arte não está pronta para publicar. Na arte, o comando gera o PNG para o usuário ver, mas acusa que ela não pode ser entregue. Na legenda o comando `arte` não olha: confira você. O `publicar` recusa legenda com `[confirmar]`, mas só vale para quem publica por ele.

Segmentos regulados (saúde, estética, advocacia, finanças) têm regras próprias de publicidade. Evite promessa de resultado e antes-e-depois, e avise o usuário quando o pedido tocar nisso.

## Carrossel

Uma ideia por tela. A primeira é o gancho e precisa funcionar sozinha no feed. As do meio entregam o conteúdo, numeradas se a marca numera. A última chama para a ação. De 5 a 8 telas é o normal.

## Escrita

Português do Brasil, com acentuação correta. Frases diretas, do jeito que o dono do negócio falaria com um cliente. Sem frase de efeito vazia, sem promessa que ninguém confere, sem enfileirar adjetivos.
