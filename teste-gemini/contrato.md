# Contrato do modelo de arte

Um modelo é o desenho de um post, escrito em HTML e CSS, com campos que a pessoa preenche no editor.
O motor monta a arte assim (você escreve só o miolo):

```html
<div class="art" style="--H:1350px; --safe:0px">
  <div class="pk pk-{ID} md-{MODELO} var-{VARIACAO} fmt-45">
    ... o HTML do modelo ...
  </div>
</div>
```

A arte tem sempre 1080 px de largura. O elemento `.pk` ocupa a arte inteira (`position: absolute; inset: 0; overflow: hidden`): o que passar da borda é cortado.

## Formatos

| Classe | Tamanho | Uso |
|---|---|---|
| `fmt-45` | 1080 x 1350 | feed, formato principal |
| `fmt-11` | 1080 x 1080 | quadrado |
| `fmt-916` | 1080 x 1920 | story |

- `--H` é a altura da arte em px.
- `--safe` vale `269px` no story e `0px` nos outros. No story, nenhum texto ou logo entra nos 269 px de cima nem nos 269 px de baixo: some `var(--safe)` às distâncias de topo e de base.
- O modelo precisa ficar bom nos três formatos. Escreva o 4:5 como base e ajuste os outros com regras `.fmt-11` e `.fmt-916`. O quadrado tem 270 px a menos de altura: quase sempre pede letra menor e menos respiro.

## CSS

- Todo seletor começa pela raiz do modelo: `.pk-{ID}.md-{MODELO}`. Variação e formato entram colados nela: `.pk-{ID}.md-{MODELO}.var-escuro .titulo`, `.pk-{ID}.md-{MODELO}.fmt-11 .titulo`.
- Medidas em px (a arte tem tamanho fixo). Posicione com `position: absolute` ou com flex dentro de blocos absolutos.
- Já vale para tudo dentro da arte: `box-sizing: border-box`; `em` sem itálico (o modelo decide o que a ênfase faz); `img` como bloco.
- Use as variáveis de cor e as classes de letra da base da marca (o `css_base`). Não invente cor fora da paleta.
- Proibido: `@import`, `@font-face`, `@media`, `@keyframes`, `url()` com endereço, `position: fixed`, animação, `<script>`, `<style>`, link, imagem que não seja a foto do campo. O que for proibido é removido antes de a arte existir.
- Formas e grafismos saem de CSS (blocos, bordas, `border-radius`, `transform`, `radial-gradient` para retícula, `clip-path`) ou de `<svg>` embutido.

## Linguagem do HTML

| Escreva | O motor põe |
|---|---|
| `{{campo}}` | o texto do campo. Quebra de linha vira `<br>`. `*palavra*` vira `<em>palavra</em>`. |
| `{{#campo}} ... {{/campo}}` | o trecho só existe se o campo tiver texto (ou se a opção estiver ligada) |
| `{{^campo}} ... {{/campo}}` | o trecho só existe se o campo estiver vazio |
| `{{#cada:campo}} ... {{/cada}}` | repete o trecho para cada linha de um campo do tipo lista |
| `{{item}}` | dentro do `cada`: a linha (com `*ênfase*`) |
| `{{n}}`, `{{nn}}` | dentro do `cada`: 1, 2, 3 ou 01, 02, 03 |
| `{{a}}`, `{{b}}`, `{{c}}`, `{{d}}` | dentro do `cada`: as partes da linha, quando a pessoa separa a linha com barra vertical. `{{#b}}...{{/b}}` existe só se a parte existir |
| `{{foto:k}}` | o endereço da foto do espaço `k`. Use em `<img src="{{foto:k}}" alt="">` com `object-fit: cover` |
| `{{site}}`, `{{marca}}` | o site e o nome do cliente |

Exemplo de linha em partes: o item `um anúncio que | converte` dá `{{a}}` = "um anúncio que" e `{{b}}` = "converte".

A logo é `<i class="logo"></i>`: o motor desenha a logo do cliente em uma cor só, a do `color` do elemento. Largura padrão de 150 px; mude com `width`. A proporção é fixa.

## Texto que se ajusta

Todo bloco de texto de campo leva `data-campo="k"` e `data-fit="MÍNIMO"`:

```html
<div class="titulo" data-fit="64" data-campo="titulo">{{titulo}}</div>
```

- No CSS, o bloco tem `font-size` (o tamanho ideal) e `max-height` (a altura que o desenho reserva). O motor diminui a letra até o texto caber em `max-height`, sem passar do mínimo de `data-fit`. Se a linha não pode quebrar (`white-space: nowrap`), ele diminui até caber na largura.
- `line-height` em `em` ou sem unidade, nunca em px, porque a letra pode diminuir.
- O bloco tem `overflow: hidden`. Com entrelinha apertada, acentos e pernas das letras são cortados: dê `padding` no bloco para compensar.
- Para linhas que não quebram, use um campo do tipo lista com um elemento por linha: `{{#cada:frase}}<span>{{item}}</span>{{/cada}}`.

## Campos

```json
{ "k": "titulo", "rotulo": "Título", "tipo": "texto", "max": 40, "destaque": true, "obrigatorio": true,
  "exemplo": "Pão quente\n*toda manhã*", "dica": "Até 3 linhas. Entre asteriscos, a palavra ganha a cor." }
```

- `tipo`: `linha` (uma linha), `texto` (várias linhas, a quebra é da pessoa) ou `lista` (cada linha é um item do `cada`).
- `max`: letras no total para `linha` e `texto`; número de itens para `lista`.
- `exemplo`: o texto que enche o modelo bem. Tem de falar do negócio do cliente, na voz dele, e caber de verdade no desenho. Quebras de linha com `\n`.
- `destaque`: verdadeiro em um campo só, o principal. `obrigatorio`: verdadeiro quando o modelo não se sustenta sem ele.
- `dica`: uma frase curta para quem preenche. Diga o que os asteriscos fazem neste campo.

Opções são liga e desliga: `{ "k": "assinatura", "rotulo": "Logo e assinatura", "padrao": true }`, usadas como `{{#assinatura}}...{{/assinatura}}`.

Espaços de foto: `{ "k": "foto", "rotulo": "Foto de fundo", "exemplo": "chave-da-biblioteca", "dica": "Que foto funciona aqui." }`. `exemplo` é a chave de uma foto da biblioteca informada.

Variações mudam cor ou posição sem mudar o desenho: `{ "k": "escuro", "nome": "Fundo escuro" }`. A primeira é a padrão.

## Exemplo de sintaxe

Este exemplo é de outra marca e é simples de propósito. Ele mostra a sintaxe, não o desenho: não copie a composição.

```html
<img class="fundo" alt="" src="{{foto:foto}}">
<div class="caixa">
  {{#chapeu}}<div class="chapeu" data-fit="24" data-campo="chapeu">{{chapeu}}</div>{{/chapeu}}
  <div class="titulo" data-fit="56" data-campo="titulo">{{titulo}}</div>
  {{#itens}}<ul>{{#cada:itens}}<li><b>{{nn}}</b>{{item}}</li>{{/cada}}</ul>{{/itens}}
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
.pk-padaria.md-aviso .logo { position: absolute; left: 90px; top: calc(90px + var(--safe)); color: var(--trigo); }
.pk-padaria.md-aviso.fmt-11 .titulo { font-size: 80px; max-height: 320px; }
```
