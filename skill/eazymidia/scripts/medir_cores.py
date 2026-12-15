#!/usr/bin/env python3
"""Mede as cores reais das artes de exemplo de uma marca.

Uso:
  python3 -I medir_cores.py PASTA_OU_ARQUIVOS... [--saida medidas.json]
                            [--max-cores 8] [--min 1.0] [--delta 5]

Para cada imagem: tamanho, proporcao, cores dominantes (hex e peso) e a cor
provavel do fundo (dominante na moldura externa). Para o conjunto: em quantos
exemplos cada cor se repete.

O hex devolvido e sempre uma cor que existe na imagem (a mais frequente do
grupo), nunca uma media. Sem dependencias: usa o Pillow se existir, senao o
`sips` do macOS para converter em BMP no perfil sRGB.
"""
import argparse
import json
import math
import os
import struct
import subprocess
import sys
import tempfile
from collections import Counter

EXTENSOES = {".png", ".jpg", ".jpeg", ".webp", ".heic", ".heif", ".tif",
             ".tiff", ".gif", ".bmp"}
PERFIL_SRGB = "/System/Library/ColorSync/Profiles/sRGB Profile.icc"
ALVO_AMOSTRAS = 60000   # pixels lidos por imagem
MOLDURA = 0.04          # faixa externa usada para achar o fundo
DELTA = 5.0             # distancia (Delta E 76) para juntar cores; branco e creme ficam separados
PROPORCOES = [("1:1", 1.0), ("4:5", 0.8), ("3:4", 0.75), ("2:3", 2 / 3),
              ("9:16", 9 / 16), ("16:9", 16 / 9), ("1.91:1", 1.91),
              ("4:3", 4 / 3), ("3:2", 1.5)]


# ---------- cor ----------

def _linear(c):
    c /= 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def lab(rgb):
    r, g, b = (_linear(v) for v in rgb)
    x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
    y = r * 0.2126 + g * 0.7152 + b * 0.0722
    z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883

    def f(t):
        return t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116

    fx, fy, fz = f(x), f(y), f(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))


def delta_e(a, b):
    return math.sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))


def luminancia(rgb):
    r, g, b = (_linear(v) for v in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contraste(a, b):
    la, lb = luminancia(a), luminancia(b)
    if la < lb:
        la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)


def hexa(rgb):
    return "#%02X%02X%02X" % tuple(rgb)


def agrupar(amostras):
    """Junta cores proximas. Devolve [(rgb, quantidade)] da maior para a menor."""
    baldes = {}
    for rgb in amostras:
        chave = (rgb[0] >> 3, rgb[1] >> 3, rgb[2] >> 3)
        baldes.setdefault(chave, Counter())[rgb] += 1
    ordenados = sorted(((sum(c.values()), c.most_common(1)[0][0])
                        for c in baldes.values()), reverse=True)
    grupos = []  # [rgb, lab, quantidade]
    for qtd, rgb in ordenados:
        cor = lab(rgb)
        for g in grupos:
            if delta_e(cor, g[1]) <= DELTA:
                g[2] += qtd
                break
        else:
            grupos.append([rgb, cor, qtd])
    grupos.sort(key=lambda g: -g[2])
    return [(g[0], g[2]) for g in grupos]


# ---------- leitura ----------

def _amostrar(larg, alt, pixel):
    passo = max(1, int(round(math.sqrt(larg * alt / ALVO_AMOSTRAS))))
    bx, by = max(1, int(larg * MOLDURA)), max(1, int(alt * MOLDURA))
    brutas = []
    for y in range(passo // 2, alt, passo):
        na_borda_y = y < by or y >= alt - by
        for x in range(passo // 2, larg, passo):
            r, g, b, a = pixel(x, y)
            brutas.append((r, g, b, a,
                           na_borda_y or x < bx or x >= larg - bx))
    # BMP de 32 bits pode trazer o canal alfa zerado sem ser transparente
    alfa_vale = any(p[3] > 0 for p in brutas)
    todas, borda = [], []
    for r, g, b, a, na_borda in brutas:
        if alfa_vale and a < 128:
            continue
        todas.append((r, g, b))
        if na_borda:
            borda.append((r, g, b))
    return todas, borda


def _ler_bmp(dados):
    if dados[:2] != b"BM":
        raise ValueError("nao e BMP")
    inicio = struct.unpack_from("<I", dados, 10)[0]
    cabecalho = struct.unpack_from("<I", dados, 14)[0]
    larg, alt = struct.unpack_from("<ii", dados, 18)
    bpp = struct.unpack_from("<H", dados, 28)[0]
    compressao = struct.unpack_from("<I", dados, 30)[0]
    de_cima = alt < 0
    alt = abs(alt)
    if bpp not in (24, 32) or compressao not in (0, 3):
        raise ValueError("BMP nao suportado (%d bits, compressao %d)"
                         % (bpp, compressao))
    ir, ig, ib, ia = 2, 1, 0, (3 if bpp == 32 else None)
    if bpp == 32 and compressao == 3:
        def byte_da(mascara):
            return ((mascara & -mascara).bit_length() - 1) // 8 if mascara else None
        mr, mg, mb = struct.unpack_from("<III", dados, 54)
        ma = struct.unpack_from("<I", dados, 66)[0] if cabecalho >= 56 else 0
        ir, ig, ib, ia = byte_da(mr), byte_da(mg), byte_da(mb), byte_da(ma)
    linha = ((bpp * larg + 31) // 32) * 4
    tam = bpp // 8

    def pixel(x, y):
        o = inicio + (y if de_cima else alt - 1 - y) * linha + x * tam
        return (dados[o + ir], dados[o + ig], dados[o + ib],
                dados[o + ia] if ia is not None else 255)

    return larg, alt, pixel


def _ler_com_sips(caminho):
    with tempfile.TemporaryDirectory() as pasta:
        saida = os.path.join(pasta, "x.bmp")
        base = ["sips", "-s", "format", "bmp"]
        tentativas = [base, base]
        if os.path.exists(PERFIL_SRGB):
            tentativas = [base + ["-m", PERFIL_SRGB], base]
        for comando in tentativas:
            r = subprocess.run(comando + [os.path.abspath(caminho), "--out", saida],
                               capture_output=True, text=True)
            if r.returncode == 0 and os.path.exists(saida):
                break
        else:
            raise RuntimeError("sips nao converteu: " + r.stderr.strip()[:200])
        with open(saida, "rb") as f:
            dados = f.read()
    larg, alt, pixel = _ler_bmp(dados)
    return (larg, alt) + _amostrar(larg, alt, pixel)


def _ler_com_pillow(caminho, Image):
    with Image.open(caminho) as img:
        img = img.convert("RGBA")
        larg, alt = img.size
        px = img.load()
        return (larg, alt) + _amostrar(larg, alt, lambda x, y: px[x, y])


def ler(caminho):
    try:
        from PIL import Image
    except ImportError:
        return _ler_com_sips(caminho)
    return _ler_com_pillow(caminho, Image)


# ---------- medida ----------

def proporcao(larg, alt):
    razao = larg / alt
    for nome, valor in PROPORCOES:
        if abs(razao - valor) / valor <= 0.02:
            return nome
    return "%.2f:1" % razao


def descrever(rgb, pct):
    return {
        "hex": hexa(rgb),
        "pct": round(pct, 1),
        "claridade": round(lab(rgb)[0]),
        "contraste_branco": round(contraste(rgb, (255, 255, 255)), 1),
        "contraste_preto": round(contraste(rgb, (0, 0, 0)), 1),
    }


def medir(caminho, max_cores, minimo):
    larg, alt, todas, borda = ler(caminho)
    if not todas:
        raise RuntimeError("imagem sem pixels opacos")
    cores = [descrever(rgb, 100.0 * q / len(todas))
             for rgb, q in agrupar(todas)]
    cores = [c for c in cores if c["pct"] >= minimo][:max_cores]
    fundo = None
    if borda:
        rgb, q = agrupar(borda)[0]
        fundo = {"hex": hexa(rgb), "pct_da_moldura": round(100.0 * q / len(borda), 1)}
    return {"arquivo": os.path.basename(caminho), "largura": larg,
            "altura": alt, "proporcao": proporcao(larg, alt),
            "fundo_provavel": fundo, "cores": cores}


def conjunto(imagens):
    """Cores que se repetem entre os exemplos."""
    itens = []
    for img in imagens:
        for c in img["cores"]:
            rgb = tuple(int(c["hex"][i:i + 2], 16) for i in (1, 3, 5))
            itens.append((c["pct"], rgb, img["arquivo"]))
    itens.sort(reverse=True)
    grupos = []  # [rgb, lab, {arquivo: pct}]
    for pct, rgb, arquivo in itens:
        cor = lab(rgb)
        for g in grupos:
            if delta_e(cor, g[1]) <= DELTA:
                g[2][arquivo] = g[2].get(arquivo, 0) + pct
                break
        else:
            grupos.append([rgb, cor, {arquivo: pct}])
    saida = []
    for rgb, _, onde in grupos:
        d = descrever(rgb, sum(onde.values()) / len(onde))
        d["pct_medio_onde_aparece"] = d.pop("pct")
        d["exemplos"] = len(onde)
        d["arquivos"] = sorted(onde)
        saida.append(d)
    saida.sort(key=lambda d: (-d["exemplos"], -d["pct_medio_onde_aparece"]))
    return saida


def listar(entradas):
    arquivos = []
    for e in entradas:
        if os.path.isdir(e):
            for nome in sorted(os.listdir(e)):
                if os.path.splitext(nome)[1].lower() in EXTENSOES \
                        and not nome.startswith("."):
                    arquivos.append(os.path.join(e, nome))
        elif os.path.isfile(e):
            arquivos.append(e)
        else:
            print("aviso: nao encontrei %s" % e, file=sys.stderr)
    return arquivos


def main():
    p = argparse.ArgumentParser(description="Mede as cores das artes de exemplo.")
    p.add_argument("entradas", nargs="+", help="pastas ou arquivos de imagem")
    p.add_argument("--saida", help="grava o resultado completo em JSON")
    p.add_argument("--max-cores", type=int, default=8)
    p.add_argument("--min", type=float, default=1.0, dest="minimo",
                   help="peso minimo (%%) para listar uma cor; padrao 1.0")
    p.add_argument("--delta", type=float, default=DELTA,
                   help="distancia para juntar cores proximas; padrao 5. "
                        "Aumente (8 a 12) em arte com degrade ou foto")
    a = p.parse_args()
    globals()["DELTA"] = a.delta

    arquivos = listar(a.entradas)
    if not arquivos:
        sys.exit("nenhuma imagem encontrada")

    imagens, falhas = [], []
    for caminho in arquivos:
        try:
            imagens.append(medir(caminho, a.max_cores, a.minimo))
        except Exception as erro:  # segue com as outras e relata no fim
            falhas.append((os.path.basename(caminho), str(erro)))
    if not imagens:
        sys.exit("nenhuma imagem pode ser lida: %s" % falhas)

    geral = conjunto(imagens)
    formatos = Counter(i["proporcao"] for i in imagens)
    resultado = {"exemplos": len(imagens), "formatos": dict(formatos),
                 "cores_do_conjunto": geral, "imagens": imagens,
                 "falhas": [{"arquivo": n, "erro": e} for n, e in falhas]}

    print("# Medidas de %d exemplo(s)\n" % len(imagens))
    print("Formatos: " + ", ".join("%s (%d)" % f for f in formatos.most_common()))
    print("\n## Cores do conjunto\n")
    print("| Hex | Exemplos | Peso medio | Claridade | Contraste c/ branco | c/ preto |")
    print("|---|---|---|---|---|---|")
    for c in geral[:16]:
        print("| %s | %d de %d | %.1f%% | %d | %.1f | %.1f |" % (
            c["hex"], c["exemplos"], len(imagens), c["pct_medio_onde_aparece"],
            c["claridade"], c["contraste_branco"], c["contraste_preto"]))
    print("\n## Por exemplo\n")
    print("| Arquivo | Tamanho | Proporcao | Fundo provavel | Cores (peso) |")
    print("|---|---|---|---|---|")
    for i in imagens:
        fundo = i["fundo_provavel"]
        print("| %s | %dx%d | %s | %s | %s |" % (
            i["arquivo"], i["largura"], i["altura"], i["proporcao"],
            "%s (%.0f%% da moldura)" % (fundo["hex"], fundo["pct_da_moldura"])
            if fundo else "-",
            ", ".join("%s %.0f%%" % (c["hex"], c["pct"]) for c in i["cores"])))
    for nome, erro in falhas:
        print("\nNAO LIDO: %s (%s)" % (nome, erro))

    if a.saida:
        with open(a.saida, "w", encoding="utf-8") as f:
            json.dump(resultado, f, ensure_ascii=False, indent=2)
        print("\nGravado em %s" % a.saida)
    if falhas:
        sys.exit(1)


if __name__ == "__main__":
    main()
