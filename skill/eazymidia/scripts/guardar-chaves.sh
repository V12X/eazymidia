#!/bin/bash
# Pergunta as chaves de publicação sem mostrar na tela e guarda em ~/.config/eazymidia/publicar.env,
# fora da pasta dos projetos. Enter vazio mantém o que já estava.
# Cliente com login próprio na Meta: bash guardar-chaves.sh <id-da-marca>
umask 077
arq="${EAZYMIDIA_CHAVES:-$HOME/.config/eazymidia/publicar.env}"
mkdir -p "$(dirname "$arq")" || exit 1
[ -f "$arq" ] || : > "$arq"
chmod 600 "$arq"
token=META_TOKEN
if [ -n "$1" ]; then token="META_TOKEN_$(printf '%s' "$1" | tr 'a-z-' 'A-Z_')"; fi
case "$token" in *[!A-Z0-9_]*) echo 'O id da marca só tem letras minúsculas, números e hífen.'; exit 1;; esac

guardar() { # nome, pergunta
  local valor
  printf '%s: ' "$2"; IFS= read -rs valor; echo
  valor="$(printf '%s' "$valor" | tr -d '[:space:]')"
  if [ -z "$valor" ]; then echo '  mantido como estava.'; return; fi
  { grep -v "^$1=" "$arq"; printf '%s=%s\n' "$1" "$valor"; } > "$arq.novo" && mv "$arq.novo" "$arq" && chmod 600 "$arq"
  echo "  guardado (${#valor} caracteres)."
}
echo 'Cole cada valor e aperte Enter. Nada aparece na tela.'
guardar "$token" 'Token da Meta'
guardar SUPABASE_URL 'Endereço do projeto no Supabase (https://….supabase.co)'
guardar SUPABASE_CHAVE 'Chave secreta do Supabase'
echo "Pronto: $arq"
