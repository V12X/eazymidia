# Teste do Gemini

Pergunta do teste: a plataforma, com o Gemini ligado, consegue gerar do zero o pacote de um cliente (design system e modelos) a partir da pasta que ele envia?

O roteiro passa a pasta da JET pelo Gemini, sem retoque humano, e a página de comparação põe o resultado ao lado do pacote feito na conversa.

## Como rodar

1. Crie uma chave em https://aistudio.google.com/apikey e cole em `.env`, na linha `GEMINI_API_KEY=`.
2. Na pasta `teste-gemini`, rode `node rodar.mjs`.
3. Abra `http://localhost:8765/teste-gemini/comparar.html` com o protótipo no ar.

`node rodar.mjs --ensaio` roda tudo com respostas de mentira, sem chave e sem custo, para testar o encanamento. O resultado dele aparece em `comparar.html?fonte=ensaio`.

Se o teste parar no meio, rode de novo: as respostas já recebidas ficam guardadas em `saida/respostas` e não são pagas outra vez. `--do-zero` ignora o que está guardado.

## Etapas

1. **Preparar** (`preparar.py`): mede as cores do arquivo de cores e da logo por código e faz cópias leves das imagens.
2. **Leitura**: o Gemini vê a logo, o arquivo de cores e as referências e devolve o design system, o CSS comum e o plano de dez modelos.
3. **Modelos**: uma chamada por modelo, com a referência de origem e o contrato (`contrato.md`).
4. **Conferência**: cada modelo é desenhado de verdade num Chrome sem tela, nos três formatos. O print e as medidas voltam para o Gemini, que aponta os problemas e devolve a versão corrigida. Até duas voltas.
5. **Posts**: oito posts de exemplo com legenda, na voz lida.

## O que o roteiro faz por conta própria

O que é mecânico não passa pela IA: medir cor, montar o endereço das fontes e conferir se existem, desenhar a logo, prender o CSS ao cliente e tirar código proibido (`limpar.mjs`), montar o arquivo do pacote. O conteúdo que o Gemini escreve não é corrigido: o que fugiu do pedido vai para o relatório.

## Limites deste teste

- As fotos não são geradas: o teste usa as sete fotos que a JET já tem. O Gemini escreve os pedidos de foto, e eles ficam no pacote (`pedidosDeFoto`).
- A trava de segurança é por texto. No produto, o HTML passa por um analisador com lista de permitidos, no servidor.
- Os preços e o formato da API foram lidos na documentação em 13 de dezembro de 2026.

## Onde fica cada coisa

| Caminho | O que é |
|---|---|
| `teste-gemini/.env` | a chave. Fica fora da pasta servida pelo protótipo. |
| `teste-gemini/saida/` | respostas guardadas e relatório |
| `prototipo/teste-gemini/saida/` | o pacote gerado, os prints e o relatório que a página lê |
| `prototipo/assets/marcas/jetg/` | cópias da logo e das referências |
