# Magnific: a foto e o custo

O Magnific faz um trabalho aqui: a foto. Ele gera ou trata a imagem que entra nos espaços de foto dos modelos. Texto, logo e desenho nunca saem dele: saem do modelo da marca.

As ferramentas chegam pelo conector Magnific e podem estar adiadas: carregue pelo nome (`magnific_start`, `brand_kit_*`, `images_*`, `creations_*`, `simulate_cost`, `account_balance`, `guides_get`).

**Antes da primeira chamada da sessão**, rode `magnific_start` e leia com `guides_get` o guia de kit de marca. Ele é a referência de como cada ferramenta funciona e muda com o produto. Este arquivo diz o que fazer e em que ordem; o guia diz como. Onde os dois divergirem sobre o funcionamento de uma ferramenta, vale o guia.

Ao falar com o usuário, cite nomes e links, não identificadores internos.

## O kit da marca

O kit existe para a foto sair no estilo da marca. A fonte da verdade continua sendo a pasta da marca.

1. **Criar o kit** com o nome da marca.
2. **Escrever o que está no `design-system.md`**: a paleta (hex, nome, papel), o estilo de imagem (seção 6) e os dados da marca. Escreva só o que o arquivo diz.
3. **Referências de foto**: só material da própria marca. Referências de terceiros nunca vão para o kit nem para a geração.
4. **Proibições** da seção 9 que a geração pode quebrar (por exemplo "nunca tela com gráfico genérico") entram como regras de correção.
5. **Conferir**: leia o kit de volta e compare com o arquivo. Se a leitura automática trocou algum valor, corrija o kit.

Criação de kit tem limite diário. Se a ferramenta avisar que o limite foi atingido, diga ao usuário e não insista no mesmo dia.

Antes do primeiro envio de arquivos de uma marca, avise que eles vão para a conta Magnific do usuário.

## A foto

**Gerada.** Gere com o kit da marca. O pedido é curto: o assunto e as restrições, sempre com `sem texto, sem letras, sem logo`. Não repita paleta nem estilo no pedido, porque o kit já leva. Diga o que o modelo precisa da foto, que está na `dica` do espaço de foto: onde o assunto fica e onde a imagem precisa estar calma para receber o texto ("assunto no alto, terço de baixo escuro e limpo").

Peça a proporção do espaço de foto do modelo. Foto de fundo precisa de pelo menos 1080 px de largura (para o story, 1920 de altura): ampliada, perde nitidez, e acima de 2 vezes o comando `arte` recusa. Foto que serve a todos os formatos sai em 4:5 ou mais alta, com o assunto longe das bordas, porque o story corta os lados e o quadrado corta em cima e embaixo.

**Foto do cliente.** Envie e trate em vez de gerar: recorte de fundo, ajuste de luz, expansão para caber no espaço. O produto, o prato, o imóvel e as pessoas precisam ser os reais.

Olhe o resultado antes de usar. Imagem com letra, logo inventada, mão deformada ou fora do estilo é refeita aqui, não depois.

Dois erros frequentes da geração:

- **o objeto da cena precisa ser reconhecível.** Um celular de perfil, fino, parece caneta. Peça o objeto de frente ou de três quartos;
- **a roupa e o grafismo do modelo não podem ter a mesma cor** quando o grafismo passa atrás ou ao lado da pessoa. Decida a cor da roupa pelo modelo antes de gerar.

### A biblioteca

Cada foto aprovada é baixada para `<projeto>/fotos/<chave>.jpg`. A chave é curta, em minúsculas, e diz o que a foto é (`mesa`, `equipe`, `balcao`). É por ela que o modelo e a arte apontam a foto. Os links de exportação valem por pouco tempo: baixe na hora.

No cadastro, a biblioteca nasce com uma foto para cada espaço de foto dos modelos (a do `exemplo`). Depois ela cresce conforme os pedidos. Antes de gerar uma foto nova para uma arte, veja se a biblioteca já tem uma que serve: é de graça e mantém a marca coesa.

Recorte sem fundo entra como PNG transparente, para os espaços de `"tipo": "recorte"`.

## Custo

- Antes de gerar, simule o custo e diga ao usuário quantos créditos a foto gasta.
- **Lote ou biblioteca** (mais de uma foto de uma vez): mostre o total e espere o de acordo. Corrigir a lista de fotos antes custa menos que regerar.
- **Foto avulsa** que o usuário pediu para uma arte: o pedido dele é o de acordo. Diga o custo antes e o saldo depois.
- Rodada de validação do kit e teste de regra de correção também gastam créditos: só com o de acordo do usuário.
- Anote em `arte.md` o que cada arte gastou. Arte que usa foto da biblioteca gasta zero.
