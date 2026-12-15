"""Prepara a pasta do cliente para a leitura: mede as cores por código e gera cópias leves das imagens.

Uso: python3 preparar.py <pasta do cliente> <pasta de saída>
A pasta do cliente tem a logo (arquivo com "logo" no nome), o arquivo de cores (com "cor" no nome)
e a subpasta Modelos com as referências. Nada na pasta do cliente é alterado.
"""
import json
import os
import sys
from collections import Counter

from PIL import Image

IMG = ('.png', '.jpg', '.jpeg', '.webp')


def hexa(c):
    return '#%02X%02X%02X' % tuple(c[:3])


def cores_chapadas(caminho, minimo=0.025):
    """Cores que ocupam área de verdade: agrupa por faixa de 16 níveis e devolve o tom exato mais comum de cada faixa."""
    im = Image.open(caminho).convert('RGB')
    px = list(im.getdata())
    faixas = Counter((r >> 4, g >> 4, b >> 4) for r, g, b in px)
    exatos = {}
    for p in px:
        exatos.setdefault((p[0] >> 4, p[1] >> 4, p[2] >> 4), Counter())[p] += 1
    out = []
    for faixa, n in faixas.most_common(12):
        parte = n / len(px)
        if parte < minimo:
            break
        out.append({'hex': hexa(exatos[faixa].most_common(1)[0][0]), 'area': round(parte, 3)})
    return out


def cor_da_logo(caminho):
    im = Image.open(caminho).convert('RGBA')
    px = [p[:3] for p in im.getdata() if p[3] > 200]
    cor = Counter(px).most_common(1)[0][0] if px else (0, 0, 0)
    alfa = im.getextrema()[3]
    return {'hex': hexa(cor), 'largura': im.width, 'altura': im.height, 'fundo_transparente': alfa[0] < 20}


def leve(origem, destino, lado=1280):
    im = Image.open(origem).convert('RGBA')
    fundo = Image.new('RGB', im.size, (255, 255, 255))
    fundo.paste(im, mask=im.split()[3])
    fundo.thumbnail((lado, lado))
    fundo.save(destino, quality=88)
    return fundo.size


def main():
    pasta, saida = sys.argv[1], sys.argv[2]
    os.makedirs(saida, exist_ok=True)
    arquivos = sorted(f for f in os.listdir(pasta) if f.lower().endswith(IMG))
    logo = next((f for f in arquivos if 'logo' in f.lower()), None)
    cores = next((f for f in arquivos if 'cor' in f.lower()), None)
    sub = next((d for d in sorted(os.listdir(pasta)) if os.path.isdir(os.path.join(pasta, d))), None)
    refs = sorted(f for f in os.listdir(os.path.join(pasta, sub)) if f.lower().endswith(IMG)) if sub else []
    if not logo or not refs:
        sys.exit('A pasta precisa de uma logo e de uma subpasta com as referências.')

    r = {'logo': None, 'cores': None, 'referencias': []}
    info = cor_da_logo(os.path.join(pasta, logo))
    leve(os.path.join(pasta, logo), os.path.join(saida, 'logo.jpg'))
    r['logo'] = dict(info, arquivo=logo, origem=os.path.join(pasta, logo), leve='logo.jpg')
    if cores:
        leve(os.path.join(pasta, cores), os.path.join(saida, 'cores.jpg'))
        r['cores'] = {'arquivo': cores, 'origem': os.path.join(pasta, cores), 'leve': 'cores.jpg',
                      'medidas': cores_chapadas(os.path.join(pasta, cores))}
    for i, f in enumerate(refs, 1):
        nome = 'ref%02d.jpg' % i
        w, h = leve(os.path.join(pasta, sub, f), os.path.join(saida, nome))
        r['referencias'].append({'n': i, 'arquivo': f, 'origem': os.path.join(pasta, sub, f), 'leve': nome, 'largura': w, 'altura': h})
    json.dump(r, open(os.path.join(saida, 'medidas.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps({'referencias': len(refs), 'cores': r['cores'] and r['cores']['medidas'], 'logo': info}, ensure_ascii=False))


if __name__ == '__main__':
    main()
