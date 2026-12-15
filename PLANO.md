# Eazymídia: planejamento

Início: 2026-12-11. Situação: skill `eazymidia` escrita em `skill/eazymidia/` e instalada
(11/12/2026); ainda não rodou em nenhuma marca. Próximo passo: fase 0 com a primeira marca.

Fontes: guias do conector Magnific lidos em 11/12/2026 (brand kits e designs), conta
Magnific ligada a esta sessão (plano Premium), busca na documentação pública da API do
Magnific, e a estrutura dos projetos irmãos (Eazyleads, Eazy Prospect, Eazyspace).

## 1. Resposta curta

1. **O que é.** Uma ferramenta que recebe artes de exemplo de uma marca, extrai delas um
   design system e passa a produzir posts novos (arte + legenda) nesse mesmo padrão.
2. **A regra que sustenta tudo: a IA de imagem não escreve texto nem posiciona logo.**
   Ela gera só a imagem (foto, ilustração, fundo). Título, logo, cores e grade são
   montados por código a partir do design system. É isso que garante português sem erro,
   logo intacta e a mesma cara em toda arte.
3. **O design system é nosso; o gerador de imagem é trocável.** O sistema extraído fica
   no nosso banco. O Magnific entra como primeiro fornecedor de imagem, atrás de uma
   interface que aceita outro (Gemini, OpenAI) sem mexer no resto.
4. **Começar como skill dentro do Claude, virar produto depois.** O risco do projeto não
   é software, é método: a extração fica fiel? Isso se prova em uma semana com marcas
   reais, usando o conector Magnific que já está ligado, antes de escrever o produto.
5. **Dois pontos a confirmar antes do produto** (seção 4): se o seu plano do Magnific dá
   chave de API, e quanto custa uma arte pronta.

## 2. Como funciona

| Etapa | O que acontece | Quem faz |
|---|---|---|
| 1. Entrada da marca | 5 a 20 artes de exemplo, logo, arquivos de fonte se houver, site e perfil social | usuário |
| 2. Extração | cada exemplo vira uma ficha: cores, tipografia, zonas do layout, tratamento de imagem, elementos gráficos | modelo de visão + código |
| 3. Consolidação | o que se repete entre os exemplos vira regra; o que varia vira variante de layout | modelo de visão |
| 4. Revisão | o usuário vê o sistema extraído e corrige antes de usar | usuário |
| 5. Pedido | "post sobre X, feed 4:5" | usuário |
| 6. Texto | título, apoio, chamada, legenda e hashtags na voz da marca; escolha do layout | modelo de linguagem |
| 7. Imagem | imagem sem texto, no estilo do sistema, com os exemplos como referência | fornecedor de imagem |
| 8. Montagem | layout em HTML/CSS com texto, logo e cores exatos, exportado em PNG | código |
| 9. Conferência | contraste, texto estourando, logo presente, cores dentro da paleta; depois aprovação | código + usuário |

Detalhes que decidem a qualidade:

- **Cor é medida, não estimada.** O hex sai dos pixels do exemplo por código. Modelo de
  visão erra tom.
- **Fonte é o ponto mais fraco da extração.** O modelo sugere a família mais próxima; o
  usuário confirma ou envia o arquivo da fonte.
- **Foto real continua sendo matéria-prima.** Restaurante, imobiliária e loja precisam do
  próprio produto na arte. A ferramenta aceita a foto do cliente e trata (recorte de
  fundo, luz, expansão) em vez de sempre gerar do zero.
- **Correção vira regra.** "Pare de usar fundo neon" é gravado no sistema da marca e vale
  para as próximas artes, não só para aquela.

## 3. O que o design system guarda

| Parte | Conteúdo |
|---|---|
| Cores | paleta com hex e papel de cada cor (primária, destaque, fundo, texto) |
| Tipografia | famílias, pesos e tamanhos por nível (título, apoio, corpo, etiqueta) |
| Logo | versões (clara, escura), posição, tamanho, área de respiro |
| Layouts | receitas por tipo de post: onde fica imagem, título, faixa, logo, margem |
| Imagem | estilo em palavras, luz, enquadramento, o que nunca aparece |
| Elementos | formas, padrões, ícones e selos recorrentes |
| Voz | tom, o que dizer, o que evitar, exemplos de legenda |
| Regras | proibições e correções acumuladas |
| Exemplos | as artes originais, usadas como referência na geração |

Cada sistema é versionado: uma correção cria versão nova e a anterior pode ser retomada.

## 4. Magnific: o que já entrega e onde para

**Dentro do Claude (conector já ligado, plano Premium):**

- monta um brand kit a partir de site, manual de marca, artes de exemplo e perfis sociais;
- cria modelos de conteúdo a partir de imagens de exemplo;
- gera imagem já no padrão do kit;
- monta designs editáveis (texto em bloco sobre a imagem), redimensiona para feed,
  quadrado e story, exporta PNG e PDF;
- aceita regras de correção e rodada de validação com amostras.

Ou seja, dentro do Claude o Magnific já faz boa parte do que você descreveu. É o que
torna a fase 0 barata.

**Fora do Claude (necessário para um produto com clientes):**

- existe API com chave, geração assíncrona e aviso por webhook;
- a documentação pública indica que só os planos Business e Enterprise geram chave de
  API. A sua conta é Premium. **A confirmar.**
- não encontrei brand kit na API pública. **A confirmar** em docs.magnific.com.
- as fontes divergem sobre o preço da API em 2026. **A confirmar.**

Consequência: o produto não deve depender do brand kit do Magnific. Extração e montagem
ficam do nosso lado; do Magnific usamos geração e edição de imagem.

## 5. Caminho em fases

Os prazos são estimativa, não compromisso.

### Fase 0: prova do método (cerca de 1 semana)

Dentro do Claude, com o conector Magnific, em 2 ou 3 marcas reais.

- Critério de sucesso: de 10 artes geradas por marca, quantas o dono aprova sem retoque.
  Meta sugerida: 7.
- Sai daqui: o formato do design system, a lista do que a extração erra, o custo real por
  arte em créditos.
- Se não atingir a meta, o problema é de método e aparece antes de qualquer código.

### Fase 1: skill de operador (2 a 3 semanas)

Uma skill `eazymidia`, no molde da `eazyleads-agente`.

- Ficha por cliente com o design system guardado.
- Geração em lote: o calendário do mês de uma vez.
- Retorno do cliente vira regra na ficha.
- Já permite vender como serviço, operado por você.

### Fase 2: produto web (6 a 10 semanas)

Mesma base do Eazy Prospect: Next.js, Supabase, Vercel.

- Cadastro de marca e envio de exemplos.
- Extração própria com tela de revisão.
- Gerador com aprovação, histórico e download.
- Planos por quantidade de artes no mês, na grade da família Eazy.

### Fase 3: o que vem depois

- Calendário editorial e agendamento.
- Publicação direta no Instagram e Facebook (depende de aprovação da Meta; demora).
- Carrossel animado e vídeo curto.
- Ligação com o Eazyspace: o cliente da agência aprova a arte por lá.

## 6. Arquitetura do produto (fase 2)

| Peça | Papel |
|---|---|
| App web | cadastro de marca, revisão do sistema, pedido, aprovação |
| Banco | marcas, fontes enviadas, design systems versionados, layouts, posts, gerações, consumo |
| Armazenamento | exemplos, logos, fontes, artes finais |
| Extrator | lê os exemplos e escreve o design system; roda em fila |
| Adaptador de imagem | uma interface (gerar, editar, recortar fundo, ampliar) com Magnific como primeira implementação |
| Adaptador de linguagem | texto e visão atrás da mesma regra da família: uma política de modelo, um registro de custo, chave e teto por produto |
| Montador | layout HTML/CSS para PNG nos formatos 1080×1350, 1080×1080, 1080×1920 e carrossel |
| Conferidor | checagens automáticas antes de mostrar a arte |

Escolha a fazer no início da fase 2: montar com Satori (rápido, CSS limitado) ou com
navegador sem tela (CSS completo, mais pesado). Decide-se com um teste nos layouts que
saírem da fase 0.

## 7. Riscos

| Risco | Como tratar |
|---|---|
| Extração infiel, principalmente fonte | revisão humana obrigatória; cor medida por código; envio do arquivo de fonte |
| Texto errado na imagem | regra da seção 1: texto nunca vem da IA de imagem |
| Chave de API do Magnific indisponível no seu plano | adaptador trocável; confirmar na fase 0 |
| Custo por arte desconhecido | medir na fase 0 antes de definir preço |
| Uso de arte de terceiros como exemplo | o cliente declara que os exemplos são da própria marca; extrair estilo, não copiar peça |
| Publicação direta atrasa o lançamento | fica na fase 3; antes disso, download e agendamento manual |

## 8. Decisões em aberto

1. ~~Começar pela skill ou ir direto ao produto web?~~ **Decidido em 11/12/2026: começar
   pela skill.**
2. **Para quem é:** agências (combo com Eazyspace) ou o negócio final (combo com Eazyleads)?
3. **Edição depois de gerar:** só pedir de novo, ou editor de texto e posição na tela?
4. **Publicação direta** entra na primeira versão do produto ou fica para depois?
5. **Vídeo e carrossel animado** entram quando?

## Fontes

- [Magnific API, visão geral](https://www.magnific.com/ai/docs/magnific-api)
- [Magnific API, preço e cobrança](https://www.magnific.com/ai/docs/pricing-and-billing)
- [Referência de geração de imagem](https://docs.magnific.com/api-reference/text-to-image/image-generation)
- [Página da API do Magnific](https://www.magnific.com/br/api)
- [Servidor MCP aberto da Freepik](https://github.com/freepik-company/freepik-mcp)
