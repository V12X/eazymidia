#!/bin/bash
# Pergunta a chave do Gemini sem mostrar na tela e guarda em .env, ao lado deste arquivo.
cd "$(dirname "$0")" || exit 1
umask 077
[ -f .env ] || cp .env.exemplo .env
printf 'Cole a chave do Gemini e aperte Enter (ela não aparece na tela): '
IFS= read -rs chave; echo
chave="$(printf '%s' "$chave" | tr -d '[:space:]')"
if [ -z "$chave" ]; then echo 'Nada foi colado. O arquivo não mudou.'; exit 1; fi
{ printf 'GEMINI_API_KEY=%s\n' "$chave"; grep -v '^GEMINI_API_KEY=' .env; } > .env.novo && mv .env.novo .env && chmod 600 .env
echo "Chave guardada em $(pwd)/.env (${#chave} caracteres). Agora rode: node rodar.mjs"
