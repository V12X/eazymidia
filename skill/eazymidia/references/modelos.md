# Modelos: como escrever o desenho de uma marca

Um modelo é o desenho de um post, escrito em HTML e CSS, com campos que mudam a cada arte. Cada marca tem os seus, criados a partir das referências dela. O motor da skill não desenha nada: ele preenche os campos, põe a foto, encaixa o texto e mede.

Dois clientes nunca dividem um modelo. Não existe catálogo de layouts para escolher: se duas marcas saírem parecidas, o método falhou.

## Os arquivos

```
<projeto>/            a pasta do projeto, dentro da pasta da sessão
  marca.json            o que o motor precisa saber da marca
  logo/logo.png         a logo, em PNG de fundo transparente
  fotos/<chave>.jpg     a biblioteca de fotos; o nome do arquivo é a chave
  modelos/
    base.css            cores e letras comuns a todos os modelos
    <id>.html           o desenho
    <id>.css            o estilo
    <id>.json           nome, uso, campos, opções, fotos, variações
    conferencia/        as folhas de cada rodada (o comando grava)
    catalogo.png        todos os modelos numa folha (o comando grava)
```

`marca.json` (modelo em `templates/marca.json`): `id` em minúsculas sem acento, `nome`, `site`, `cores` (chave, hex medido, nome, papel), `fontes` (família de título, família de texto e de onde vêm) e `logo`. Enquanto o usuário não escolheu a fonte, `fontes.propostas` guarda as duas ou três opções que aparecem na amostra do sistema. A data em que ele aprovou o sistema fica em `sistema_aprovado_em`, gravada pelo comando `aprovar`. As fontes vêm de um endereço do Google Fonts (`fontes.url`) ou de arquivos na pasta (`fontes.arquivos`). Sem um dos dois, a arte sai com a letra que a máquina tiver, e o comando avisa.

## Como o motor monta a arte

```html
<div class="art" style="--H:1350px; --safe:0px">
  <div class="pk pk-{ID} md-{MODELO} var-{VARIACAO} fmt-45">
    ... o HTML do modelo ...
  </div>
</div>
```

A arte tem sempre 1080 px de largura. O `.pk` ocupa a arte inteira e corta o que passar da borda.

| Classe | Tamanho | Uso |
|---|---|---|
| `fmt-45` | 1080 × 1350 | feed, o formato de base |
| `fmt-34` | 1080 × 1440 | feed na proporção da grade do perfil |
| `fmt-11` | 1080 × 1080 | quadrado |
| `fmt-916` | 1080 × 1920 | story |

- `--H` é a altura da arte.
- `--safe` vale 269 px no story e 0 nos outros. No story, texto e logo ficam fora dos 269 px de cima e de baixo: some `var(--safe)` às distâncias de topo e de base.
- Escreva o 4:5 e ajuste os outros com regras `.fmt-34`, `.fmt-11` e `.fmt-916`. O 3:4 tem só 90 px a mais e costuma sair bem sem regra própria. O quadrado tem 270 px a menos: quase sempre pede letra menor e menos respiro.
- A grade do perfil mostra tudo em 3:4. Um 4:5 perde 34 px de cada lado, e um quadrado, 135 px. No 4:5, deixe o texto a pelo menos 34 px das laterais; o comando sinaliza o que passar disso.
- **Nunca fixe largura ou altura na raiz** (`.pk-{ID}` ou `.pk-{ID}.md-{MODELO}`). Altura fixa corta o quadrado e deixa uma faixa branca no story. É o erro mais comum, e o comando `checar` acusa.

## base.css

Vale para todos os modelos da marca. Todo seletor começa por `.pk-{ID}`.

- Na raiz: uma variável por cor da paleta, o fundo, a cor do texto e a família de letra padrão.
- Depois, as classes de letra que os modelos combinam (título, segunda voz, texto pequeno). Cada uma com família, peso, caixa, espaçamento entre letras, entrelinha em `em` e o que a ênfase (`em`) faz dentro dela.
- Peças que se repetem em vários modelos (assinatura, véu sobre foto, foto de fundo) também moram aqui.

A logo é `<i class="logo"></i>`. O motor desenha a logo da marca em uma cor só, a do `color` do elemento, com 150 px de largura (mude com `width`; a proporção é fixa). Logo que precisa das próprias cores entra como `<img src="{{logo}}" alt="">`.

## CSS do modelo

- Todo seletor começa por `.pk-{ID}.md-{MODELO}`. Variação e formato entram colados: `.pk-{ID}.md-{MODELO}.var-escuro .titulo`, `.pk-{ID}.md-{MODELO}.fmt-11 .titulo`.
- Medidas em px. Posicione com `position: absolute`, ou com flex dentro de blocos absolutos.
- Já vale dentro da arte: `box-sizing: border-box`; `em` sem itálico (o modelo decide o que a ênfase faz); `img` como bloco.
- Use as variáveis de cor e as classes de letra da base. Cor fora da paleta aparece na conferência.
- Não entram: `@import`, `@font-face`, `@media`, `@keyframes`, `url()` com endereço, `position: fixed`, animação, `<script>`, `<style>`, link, imagem que não seja a foto de um espaço ou a logo. O comando `checar` acusa cada um.
- Formas e grafismos saem de CSS (blocos, bordas, `border-radius`, `transform`, `clip-path`, `radial-gradient` para retícula) ou de `<svg>` embutido.

## A linguagem do HTML

| Escreva | O motor põe |
|---|---|
| `{{campo}}` | o texto do campo. Quebra de linha vira `<br>`. `*palavra*` vira `<em>palavra</em>` |
| `{{#campo}} ... {{/campo}}` | o trecho só existe se o campo tiver texto, ou se a opção estiver ligada |
| `{{^campo}} ... {{/campo}}` | o trecho só existe se o campo estiver vazio |
| `{{#cada:campo}} ... {{/cada}}` | repete o trecho para cada linha de um campo do tipo lista |
| `{{item}}` | dentro do `cada`: a linha |
| `{{n}}`, `{{nn}}` | dentro do `cada`: 1, 2, 3 ou 01, 02, 03 |
| `{{a}}`, `{{b}}`, `{{c}}`, `{{d}}` | dentro do `cada`: as partes da linha, quando ela vem separada por barra vertical. `{{#b}}...{{/b}}` só existe se a parte existir |
| `{{foto:k}}` | o endereço da foto do espaço `k`, para `<img src="{{foto:k}}" alt="">` com `object-fit: cover` |
| `{{logo}}`, `{{logo:k}}` | o endereço do arquivo da logo, ou de outra versão dela declarada em `logos` no `marca.json` (para a logo com as cores próprias) |
| `{{cor:k}}` | o hex de uma cor da paleta, para atributos de `<svg>` |
| `{{site}}`, `{{marca}}` | o site e o nome da marca |

Linha em partes: o item `um anúncio que | converte` dá `{{a}}` = "um anúncio que" e `{{b}}` = "converte".

## Texto que se ajusta

Todo bloco de texto de campo leva `data-campo="k"` e `data-fit="MÍNIMO"`:

```html
<div class="titulo" data-fit="64" data-campo="titulo">{{titulo}}</div>
```

- No CSS o bloco tem `font-size` (o tamanho do desenho) e `max-height` (a altura que o desenho reserva). O motor diminui a letra até o texto caber, sem passar do mínimo. Se a linha não pode quebrar (`white-space: nowrap`), diminui até caber na largura.
- O mínimo é o menor tamanho em que o modelo ainda parece ele mesmo, em geral de 60% a 70% do tamanho do desenho. Texto que não cabe nem no mínimo é texto para encurtar, e a conferência acusa.
- `line-height` em `em` ou sem unidade, nunca em px.
- O bloco tem `overflow: hidden`. Com entrelinha apertada, acentos e pernas das letras são cortados: dê `padding` vertical no bloco e compense com margem negativa.
- Para linhas que não quebram, use um campo lista com um elemento por linha.
- Campo lista sem `data-fit` (uma lista de itens) leva `data-campo` no elemento que envolve os itens, para a conferência medir a posição dele.
- Bloco que sangra a borda ou passa por cima de outro **de propósito** leva `data-livre`. Sem isso a conferência trata como defeito.
- Texto apagado **de propósito** (um número gigante quase da cor do fundo) leva `data-apagado`: o contraste dele não é medido. Nunca use em texto que precisa ser lido.

## Ícones

Se a marca tem família de ícones (`design-system.md`, seção 7), todo ícone de modelo sai dela. Nunca desenhe um ícone à mão nem misture famílias.

1. Copie o SVG de cada ícone que o modelo usa, do pacote oficial da família, para `<projeto>/icones/<nome>.svg`. Família de uso livre (Lucide, Phosphor, Tabler, Material Symbols) pode ser baixada do site oficial dela; família paga ou da própria marca, só com o arquivo que o usuário enviar.
2. No HTML do modelo, escreva o ícone como `<svg>` dentro do desenho, com o `viewBox` e os `path` do arquivo, e a cor por `currentColor`. Espessura e tamanho seguem o que o sistema diz.
3. O ícone é parte do desenho do modelo. Se um post precisa de outro ícone, isso é uma variação nova do modelo.

## O arquivo .json do modelo

```json
{
  "id": "aviso",
  "n": 3,
  "situacao": "rascunho",
  "nome": "Aviso em caixa",
  "uso": "Promoção do dia, novidade no balcão, horário especial",
  "de": ["03-fornada.png"],
  "variacoes": [ { "k": "trigo", "nome": "Caixa clara" }, { "k": "cafe", "nome": "Caixa escura" } ],
  "campos": [
    { "k": "titulo", "rotulo": "Título", "tipo": "texto", "max": 40, "destaque": true, "obrigatorio": true,
      "exemplo": "Pão quente\n*toda manhã*", "dica": "Até 3 linhas. Entre asteriscos, a palavra ganha a cor." }
  ],
  "opcoes": [ { "k": "assinatura", "rotulo": "Logo", "padrao": true } ],
  "fotos": [ { "k": "foto", "rotulo": "Foto de fundo", "exemplo": "balcao", "dica": "Cena com o terço de baixo calmo." } ]
}
```

- `n` é o número do modelo, pelo qual o usuário o chama ("usa o modelo 3"). Quem dá o número é o comando `numerar`. Ele nunca muda e nunca é reaproveitado.
- `situacao`: `rascunho` enquanto o usuário não aprovou, `aprovado` depois (quem grava é o comando `aprovar`), `retirado` quando o usuário descarta o modelo. Modelo retirado fica na pasta, para o número não voltar.
- `uso` diz para que tipo de post o modelo serve. É por ele que o modelo é escolhido num pedido.
- `de` lista os arquivos de `exemplos/` de onde o modelo saiu.
- `tipo`: `linha` (uma linha), `texto` (várias, a quebra é de quem escreve) ou `lista` (cada linha é um item do `cada`).
- `max`: letras no total para `linha` e `texto`; número de itens para `lista`. É o teto para o qual o desenho foi testado.
- `exemplo`: o texto que enche bem o modelo. Fala do negócio da marca, na voz dela, é uma frase de verdade e cabe no desenho.
- `destaque`: verdadeiro em um campo só, o título principal. A régua mede o tamanho dele.
- `obrigatorio`: verdadeiro quando o modelo não se sustenta sem o campo.
- Opções são liga e desliga, usadas como `{{#assinatura}}...{{/assinatura}}`.
- Em `fotos`, `exemplo` é a chave de uma foto de `fotos/`. Espaço para PNG sem fundo leva `"tipo": "recorte"`.
- Variações: ver a seção abaixo. A primeira é a padrão.

## Variações

Uma variação é o mesmo desenho com outra roupa. Ela existe para a marca variar sem sair do que foi aprovado.

| Pode mudar | Não pode mudar |
|---|---|
| a combinação de cores, dentro da paleta | a composição (onde cada bloco está) |
| o lado ou a ordem (texto em cima ou embaixo, bloco à esquerda ou à direita) | a escala do título e as vozes de letra |
| o fundo: chapado, foto, cor invertida | o gesto gráfico |
| ligar ou desligar um elemento opcional | o número de blocos de texto |

Se o que você quer mudar está na coluna da direita, é outro modelo, e modelo novo nasce de uma referência e passa pela aprovação.

- Cada variação tem uma letra, pela ordem em que aparece em `variacoes`: a primeira é `a`. O usuário pede "3b".
- No CSS, a variação é uma classe colada na raiz: `.pk-{ID}.md-{MODELO}.var-escuro`.
- Variação que existe quando o modelo é aprovado é aprovada junto.
- **Variação nova, criada depois** (para um post, ou a pedido): acrescente no fim de `variacoes` com `"aprovada": false`, escreva as regras `.var-…`, rode `conferir` no modelo e olhe a folha. Ela pode ser usada na arte, mas a entrega diz que é nova. Se o usuário gostar, `aprovar 3c`. Se não, marque `"retirada": true`: ela some do catálogo e a letra não é reaproveitada.
- Nunca apague nem reordene variações: as letras mudariam de dono.

## Como o modelo nasce da referência

Antes de escrever uma linha, olhe a referência e responda por escrito, na ficha dela:

1. **Qual é a ideia do desenho, em uma frase?** "Título gigante que sangra a borda, sobre dois quadrados em diagonal." Sem essa frase o que sai é um layout genérico com as cores da marca.
2. **Que tamanho tem o título?** Meça na referência a altura da letra maiúscula em relação à largura da arte e converta para 1080 px. Título de referência costuma ser muito maior do que o instinto sugere.
3. **Quanto da arte está ocupado, e onde fica o respiro?** Um vazio que a referência não tem é buraco.
4. **Quantas vozes de letra há, e o que cada uma faz?** Pesado contra leve, grotesca contra serifa, caixa alta contra baixa. É a troca de voz que cria o ponto de entrada.
5. **Qual é o gesto gráfico?** Faixa inclinada, retícula, cartão torto, fio sob a linha. Ele é refeito em CSS ou SVG com as cores da marca.

Depois escreva, sabendo o que vem de onde:

- Da referência vem a **estrutura**: composição, escala, hierarquia, gesto gráfico, tipo de foto.
- Da marca vem a **identidade**: cores, logo, fontes, voz, assunto.
- Quando a referência é de outra marca ou de outro estúdio, nada reconhecível dela entra: símbolo, mascote, logo, foto, frase, nome. Se a referência tem um olho com estrela, o modelo não tem olho com estrela. O lugar daquele elemento é ocupado por um grafismo da própria marca, ou fica sem.

Um modelo por referência, ou por grupo de referências com o mesmo desenho. Dois modelos da mesma marca não podem ser a mesma composição com outra cor: isso é variação.

Cada modelo passa pelo ciclo de `references/conferencia.md` antes de ser mostrado.

## Exemplo de sintaxe

O exemplo é de uma marca inventada e é simples de propósito. Ele mostra a sintaxe, não um desenho: não copie a composição.

```html
<img class="fundo" alt="" src="{{foto:foto}}">
<div class="caixa">
  {{#chapeu}}<div class="chapeu" data-fit="24" data-campo="chapeu">{{chapeu}}</div>{{/chapeu}}
  <div class="titulo" data-fit="64" data-campo="titulo">{{titulo}}</div>
  {{#itens}}<ul class="lista" data-campo="itens">{{#cada:itens}}<li><b>{{nn}}</b>{{item}}</li>{{/cada}}</ul>{{/itens}}
</div>
{{#assinatura}}<i class="logo"></i>{{/assinatura}}
```

```css
.pk-padaria.md-aviso .fundo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.pk-padaria.md-aviso .caixa { position: absolute; left: 90px; right: 90px; bottom: calc(120px + var(--safe)); padding: 60px; background: var(--trigo); color: var(--cafe); display: flex; flex-direction: column; gap: 24px; }
.pk-padaria.md-aviso.var-cafe .caixa { background: var(--cafe); color: var(--trigo); }
.pk-padaria.md-aviso .titulo { font-size: 96px; line-height: 1em; max-height: 400px; padding: .1em 0; }
.pk-padaria.md-aviso .titulo em { color: var(--brasa); }
.pk-padaria.md-aviso .chapeu { font-size: 36px; max-height: 90px; }
.pk-padaria.md-aviso .lista { list-style: none; margin: 0; padding: 0; font-size: 34px; line-height: 1.3em; }
.pk-padaria.md-aviso .lista b { display: inline-block; width: 2em; color: var(--brasa); }
.pk-padaria.md-aviso .logo { position: absolute; left: 90px; top: calc(90px + var(--safe)); color: var(--trigo); }
.pk-padaria.md-aviso.fmt-11 .titulo { font-size: 80px; max-height: 320px; }
```
