# Publicar no Instagram

Só quando o usuário pede ("publica", "posta o post X"). Entregar a arte não é pedido para publicar.

## O caminho

1. **Ensaio.** Rode `publicar <projeto>/posts/<data-tema>`. Ele confere tudo, mostra a conta, as imagens e a legenda, e não publica. Post com mais de um formato pede `--formato 4:5` (ou `1:1`, ou `9:16` para story): sai um por vez.
2. **O "sim".** Mostre ao usuário a conta, o PNG e a legenda inteira, com o que veio em "Para conferir", e pergunte: "Publico agora no feed de @conta?". Publicar é público e na hora. Vale a resposta a esta pergunta, não um "ok" anterior à arte.
3. **Publicar.** Com o sim, rode o mesmo comando com `--confirmo <código do ensaio>`. O código é a impressão da conta, das imagens e da legenda: se algo mudou depois do sim, ele não vale, e o passo 1 recomeça.
4. **Registrar.** Dê o link ao usuário e mude a Situação do `arte.md` para "publicada". O comando já anotou dia, conta e link em `publicado.json`.

Nunca rode `--confirmo` sem o sim do usuário àquele post, nem use um código que não saiu do ensaio que ele viu. Em lote, mostre todos e peça o sim dizendo quantos e em que conta.

## O que sai e o que não sai

| Post | Sai? |
|---|---|
| Feed 4:5 e 1:1 | sim |
| Carrossel, até 20 telas | sim; todas as telas no mesmo formato |
| Story 9:16, uma tela | sim, sem legenda e sem figurinhas (link, enquete, local) |
| Feed 3:4 | não: a documentação da API vai de 4:5 a 1.91:1. Gere em 4:5, ou o usuário posta à mão |
| Story de várias telas | ainda não |
| Agendar | não: o comando publica na hora |

## Quando ele recusa

O comando não publica: arte de teste, arte com defeito, PNG que não veio do `arte.json` atual, legenda com `[confirmar]`, acima de 2.200 letras, 5 hashtags ou 20 menções, `arte.md` "aguardando confirmação", conta que o token não alcança, post que já saiu naquela conta.

- **Post feito antes deste comando existir**: falta o `conferencia.json`. Rode `arte` de novo, olhe o PNG e mostre.
- **Defeito medido que o usuário viu e aceitou**: `--com-ressalva "o defeito aceito"`. Não vale para dado a confirmar nem campo vazio.
- **"Não sei se o post saiu"**: a resposta da Meta se perdeu. Peça ao usuário para abrir o perfil. Só use `--de-novo` se ele disser que não saiu, ou se quiser mesmo publicar outra vez.

## A conta do cliente

`marca.json` leva `"instagram": "@conta"`. Se faltar, pergunte; não deduza do nome da marca. O comando confere o @ com as contas que o token alcança, e é isso que impede o post de um cliente de sair na conta de outro.

**Quando o token não alcança a conta.** Rode `contas` para ver as que ele alcança e peça ao usuário, nesta ordem:

1. **Gerar outro token marcando a conta.** No app da Meta, na aba do login unificado, "Gerar token"; no login, marcar a conta nova **junto com as que já usa**, porque o token novo substitui o guardado. Depois, `guardar-chaves.sh`, com Enter nas perguntas do Supabase. Não precisa de convite de testador: basta a conta aparecer na lista do login.
2. **Só se a conta não aparecer na lista do login**: ela não está ligada ao login do usuário nem ao portfólio empresarial dele. Ou ele liga a conta ao portfólio no Meta Business Suite, ou a adiciona como Testador do Instagram no app e aceita o convite no Instagram pela web (Permissões de sites, Apps e sites, Convites de testador). Depois, o passo 1.

Rode `contas` de novo e confira que a conta entrou e que nenhuma das anteriores caiu. A conta precisa ser profissional (empresa ou criador). Gerar um token não cancela o anterior.

## Preparar (uma vez)

Quem faz é o usuário, porque envolve chaves. Nunca peça nem aceite chave na conversa, e não abra o arquivo de chaves.

1. **Instagram** em conta profissional (empresa ou criador). Não precisa de Página do Facebook.
2. **App na Meta** com o caso de uso "Gerenciar mensagens e conteúdo no Instagram", na aba **login unificado**, e a permissão `instagram_content_publish`. Para contas do próprio usuário ou que ele gerencia, não precisa de análise da Meta nem de app publicado. Crie a configuração de login na Etapa 1 da aba e gere o token, que aparece uma vez só. No login, marque todas as contas em que vai publicar: um token vale para todas. No painel, o botão de gerar aparece ao lado de uma conta adicionada como Testador do Instagram, então a primeira conta passa pelo convite; as outras não precisam (ver "Quando o token não alcança a conta").
3. **Supabase**: um bucket **privado** chamado `eazymidia-posts`, e a chave secreta do projeto. A chave secreta dá acesso a tudo no projeto: use um projeto só para isso, nunca o de um produto no ar. A imagem fica lá por instantes, porque a Meta só aceita JPEG num endereço que ela abra.
4. **Guardar as chaves**: `bash <skill>/scripts/guardar-chaves.sh` no terminal do usuário. Nada aparece na tela, e elas vão para `~/.config/eazymidia/publicar.env`, fora da pasta dos projetos. Cliente com login próprio na Meta: `guardar-chaves.sh <id-da-marca>`.
5. **Testar**: `contas <projeto>` lista as contas que o token alcança, sem publicar nada.

Sem as chaves o ensaio funciona e diz o que falta.

O primeiro post de uma conta é um teste: peça ao usuário para conferir, de outra conta, se ele aparece. A documentação da Meta não diz se um app ainda em desenvolvimento limita quem vê.
