# Conferência: o ciclo do modelo, a arte e a prova

O que dá qualidade não é escrever o modelo, é o ciclo: desenhar, olhar, medir, corrigir, e de novo. Um modelo escrito de uma vez e dado como pronto sai com letra pequena, buraco no meio e corte no story. Isso foi medido: num teste, a mesma pasta de referências gerou um pacote aprovado pelo dono, feito com o ciclo completo, e outro reprovado, feito com duas voltas de um revisor que era o próprio autor.

Os comandos ficam em `<skill>/scripts/` e pedem Node 22 ou mais novo e o Google Chrome. `<projeto>` é o caminho completo da pasta do projeto, que fica dentro da pasta em que a sessão foi aberta.

```
node <skill>/scripts/eazymidia.mjs modelos  <projeto>                       em que etapa o projeto está e a lista numerada
node <skill>/scripts/eazymidia.mjs amostra  <projeto>                       cores, logo e propostas de fonte (aprovação do sistema)
node <skill>/scripts/eazymidia.mjs checar   <projeto>                       escrita dos modelos
node <skill>/scripts/eazymidia.mjs numerar  <projeto>                       dá número aos modelos novos
node <skill>/scripts/eazymidia.mjs conferir <projeto> <nº>                  (ou --todos) a folha de um modelo
node <skill>/scripts/eazymidia.mjs catalogo <projeto>                       todos os modelos numerados (--variacoes, --aprovados)
node <skill>/scripts/eazymidia.mjs aprovar  <projeto> sistema 1 2 3b        registra o que o usuário aprovou (--desfazer, --com-ressalva "…")
node <skill>/scripts/eazymidia.mjs arte     <projeto>/posts/<data-tema>     o PNG do post
node <skill>/scripts/eazymidia.mjs publicar <projeto>/posts/<data-tema>     ensaio da publicação no Instagram (--formato, --confirmo <código>; ver publicar.md)
node <skill>/scripts/eazymidia.mjs contas   <projeto>                       contas do Instagram que o token alcança
```

## O ciclo de um modelo

1. **Escreva** o modelo conforme `references/modelos.md`.
2. **`conferir`** o modelo. O comando grava a folha em `modelos/conferencia/<id>-NN.png` e imprime quatro blocos:
   - *Medidas*: defeitos certos. Texto que não coube, campo cortado pela borda, texto ou logo na área segura do story, foto que não carregou, fonte que não carregou, campo ou logo que quase não aparece (contraste abaixo de 2), foto ou logo ampliada mais de 2 vezes.
   - *Régua de desenho*: números. Tamanho do título principal, a menor e a maior letra, a maior área chapada sem nada.
   - *Sinais para olhar*: o que a régua estranhou, o contraste abaixo do mínimo (3 para letra grande, 4,5 para a menor), a foto ampliada de 1,3 a 2 vezes e o texto que a grade do perfil corta. Não é veredito: confira na folha.
   - *Escrita*: o que está errado nos arquivos (seletor solto, altura fixa, campo sem `data-campo`, chave que o HTML não usa).
3. **Olhe a folha.** Abra o PNG com `Read`, e abra a referência do modelo (`de`, em `exemplos/`) logo em seguida. A folha traz o modelo nos quatro formatos (4:5, 3:4, 1:1 e 9:16), cada variação em 4:5 e uma peça com o texto no limite de cada campo.
4. **Julgue pela régua** abaixo e escreva cada defeito numa frase: onde, o quê. "No 1:1, o apoio encosta na logo." Defeito sem frase não é corrigido.
5. **Corrija** e volte ao passo 2. Compare a folha nova com a anterior: a correção resolveu sem quebrar outro formato?

O modelo só está pronto quando as três coisas valem na mesma folha: nenhuma medida de defeito, cada sinal explicado pela referência ("o vazio de 24% é o respiro que a referência tem à esquerda da retícula"), e a régua inteira respondida olhando a folha.

Olhe pelo menos duas folhas de cada modelo. Depois de cinco rodadas sem fechar, pare: diga ao usuário o que ficou e por quê, em vez de entregar como pronto.

### O segundo par de olhos

Quem escreveu o modelo o julga com boa vontade. Quando houver subagente disponível, a última conferência de cada modelo é dele: entregue só o caminho da folha, o caminho da referência e a régua abaixo, e peça a lista de defeitos. Não entregue o código nem a sua opinião. O que ele apontar e a folha confirmar entra na próxima rodada.

Sem subagente, faça a última conferência depois de ter escrito os outros modelos, não logo depois de escrever este.

## A régua de desenho

Responda cada item olhando a folha, com a referência ao lado.

| # | Pergunta | Como conferir |
|---|---|---|
| 1 | Os quatro formatos estão inteiros? | Nada cortado, nada sobreposto sem querer, sem faixa branca, área segura do story livre. As *Medidas* pegam quase tudo; a folha pega o resto |
| 2 | O título tem a escala da referência? | Compare a altura da letra com a largura da arte, nas duas imagens. A régua dá o tamanho em px. Abaixo de 90 px o comando sinaliza: só fica assim se a referência também for de letra pequena |
| 3 | Há um ponto de entrada? | Em um segundo, o olho sabe onde começar. Se todos os textos têm peso e tamanho parecidos, não há |
| 4 | As vozes de letra se distinguem? | Pesado contra leve, grotesca contra serifa. Duas vozes quase iguais leem como erro |
| 4b | A menor letra se lê no celular? | A régua dá a menor letra. Abaixo de 18 px o comando sinaliza. Texto esquecido sem estilo costuma aparecer aqui |
| 5 | O vazio é respiro ou buraco? | A régua dá a maior área chapada sem nada. Acima de 20% o comando sinaliza. Respiro é o que a referência tem; o resto é espaço que o texto ou o grafismo deveria ocupar |
| 6 | O gesto gráfico da referência está lá? | A faixa, a retícula, o cartão torto, com o peso de traço da referência. Gesto tímido (fio fino, ponto miúdo) descaracteriza |
| 7 | Sobrou algo de terceiros? | Símbolo, mascote, logo, foto, frase ou nome da marca ou do estúdio de onde veio a referência. Se sobrou, sai |
| 8 | O texto de exemplo é uma frase de verdade? | Lido de cima para baixo e da esquerda para a direita, faz sentido, está na voz da marca e fala do negócio dela. Sem erro de digitação |
| 9 | Só as cores e as fontes da marca? | O comando lista cor fora da paleta e fonte fora do sistema |
| 10 | O contraste do texto com o fundo passa? | O comando mede cada texto contra o que está atrás dele, na foto de exemplo. Outra foto muda o resultado: texto sobre foto precisa de véu ou de forma chapada atrás. Cor viva sobre fundo claro quase nunca passa |
| 11 | As variações funcionam? | Cada uma legível e com a mesma composição. Variação que muda o desenho é outro modelo |
| 12 | Aguenta texto maior? | Na peça "texto no limite", nada estoura nem encolhe até ficar irreconhecível. Se encolhe demais, baixe o `max` do campo |
| 13 | Colocado ao lado da referência, é o mesmo desenho com outra identidade? | Se parece um layout genérico com as cores da marca, volte à frase da ideia do desenho |

## O conjunto

Com todos os modelos prontos, rode `numerar` e `catalogo` e olhe a folha:

- dois modelos com a mesma composição viram um só, com variações;
- o conjunto tem de parecer uma família (mesmas vozes de letra, mesmas cores, mesma assinatura) sem ser repetição;
- o catálogo numerado é o que se mostra ao usuário para aprovar. `catalogo --variacoes` mostra cada variação com a letra dela.

## Aprovação

O comando `aprovar` anota o que o usuário aprovou: o sistema, um modelo (`3`) ou uma variação (`3b`). Ele não julga nada, por isso só roda depois de o usuário dizer, com as palavras dele, o que aprova. Ele recusa:

- modelo que nunca passou pela conferência, ou que mudou depois da última folha: confira e mostre a folha nova antes;
- modelo com defeito medido na última folha: corrija. Só se o usuário viu o defeito e disse que aceita, use `--com-ressalva "o defeito, e por que ele aceitou"`. A ressalva fica anotada e aparece em `modelos`. Nunca decida a ressalva sozinho.

**O que foi aprovado fica guardado.** A aprovação grava uma impressão digital de cada variação: o desenho, a parte do `base.css` que o modelo usa, as fontes e a logo. Se algo disso muda depois, `modelos` avisa e `arte` não gera o post até o modelo ser conferido e aprovado de novo. Não conta como mudança: copiar a pasta, criar uma variação nova, acrescentar cor, fonte ou classe que o modelo não usa. Modelo aprovado antes de isso existir continua gerando post, com um aviso; conferir e aprovar de novo tira o aviso.

Mudar o desenho de um modelo aprovado o devolve para revisão: `aprovar <nº> --desfazer`, corrija pelo ciclo, mostre a folha e peça a aprovação de novo.

## Conferência de cada arte

O comando `arte` gera o PNG e separa o que achou em dois blocos.

**Impedem a entrega** (o comando sai com erro). Sem gerar o PNG: modelo ainda não aprovado, retirado ou que mudou depois de aprovado, campo não preenchido (sairia o texto de exemplo), formato que não existe. Gerando o PNG, só para ver: `[confirmar]` no texto, campo ou logo que quase não aparece, foto ampliada mais de 2 vezes, texto que não coube, campo cortado, área segura invadida, foto que não existe ou não carregou, campo obrigatório vazio, fonte que não carregou. Corrija e gere de novo. Texto que não cabe se resolve encurtando o texto, não mexendo no modelo. Texto que some na foto se resolve com outra foto.

**Para conferir**: variação nova ainda não aprovada, texto igual ao de exemplo, contraste baixo, foto um pouco ampliada, texto que a grade do perfil corta, texto acima do `max`, letra que encolheu muito, variação ou campo que não existe.

Depois abra o PNG e confira:

| Item | Como |
|---|---|
| O texto da arte é o aprovado, com os acentos | leia campo por campo contra o pedido |
| Nenhum fato inventado; nenhum `[confirmar]` sobrando sem aviso | releia arte e legenda |
| A foto serve ao modelo | o assunto está onde o modelo espera, e o texto por cima continua legível |
| Nada escrito dentro da foto gerada | amplie a foto |
| A quebra de linha ficou boa | sem palavra sozinha na última linha, sem ênfase partida |
| Regras e proibições do `design-system.md` | uma a uma |
| Passaria como mais um post da marca? | abra ao lado de uma referência do mesmo modelo |

Se a arte destoa e o texto está certo, o defeito é do modelo: é modo CORRIGIR. Consertar o modelo vale mais que salvar uma arte.

Diga ao usuário o que foi conferido e o que não foi. Fidelidade de fonte, por exemplo, só o dono confirma.

## Prova

Serve para saber, com número, se o método funciona para uma marca.

1. **Dez pedidos reais.** Peça ao usuário dez temas que a marca publicaria de fato, cobrindo os modelos. Se ele não tiver, proponha dez a partir dos temas das referências e peça o de acordo.
2. **Saldo inicial** de créditos anotado, se houver foto a gerar.
3. **Produza as dez** pelo modo CRIAR, sem pedir ajuste no meio. A prova mede o que sai de primeira.
4. **O dono julga** cada arte, sem explicação sua antes:
   - aprovada sem retoque;
   - aprovada com retoque (qual);
   - reprovada (por quê).
5. **Registre em `prova.md`** (modelo em `templates/prova.md`): a tabela, a contagem, o custo em créditos e cada motivo classificado:
   - erro de leitura (o sistema descreve errado a marca);
   - erro de modelo (o desenho não está à altura da referência);
   - erro de preenchimento (o modelo está certo, o texto ou a escolha do modelo não);
   - erro de imagem (a foto saiu fora do estilo);
   - gosto (o dono quer diferente do que as referências mostram).
6. **Leitura**: meta de 7 em 10 sem retoque. Abaixo disso, a classificação diz onde agir. Erros de leitura e de modelo se corrigem na marca e a prova pode ser repetida. Não arredonde o resultado nem conte "com retoque" como aprovada.
