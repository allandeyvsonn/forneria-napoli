"""Extrai de uma foto real as texturas da pizza 3D.

Fonte: https://unsplash.com/photos/ (photo-1604068549290-dea0e4a305ca, licença Unsplash).
Saídas:
    borda.png   borda da pizza desenrolada (ângulo x largura)
    molho.png   molho contínuo, costurado com pedaços da foto (image quilting)
    foto.png    a própria foto, com as folhas de manjericão no canal alfa
    contornos   contorno de cada pedaço de mozzarella (src/cena/contornos.ts)

Uso:
    pip install numpy scipy scikit-image pillow
    python3 scripts/texturas/gerar.py foto.jpg pasta-de-saida
"""

import json
import sys

import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import binary_closing, binary_dilation, binary_fill_holes, binary_opening, gaussian_filter, label, map_coordinates
from skimage.color import rgb2hsv

ESCALA = 2400 / 1400  # as medidas abaixo foram feitas na foto com 1400 px de largura
CENTRO = np.array([560.0, 800.0])
FORA = [(0, 345), (75, 290), (160, 240), (290, 195), (430, 155), (560, 134), (700, 154), (780, 188), (850, 233),
        (950, 284), (1040, 354), (1130, 434), (1196, 512), (1246, 602), (1272, 690), (1274, 790), (1245, 890), (1186, 980), (1144, 1046)]
DENTRO = [(0, 515), (60, 480), (150, 410), (220, 365), (300, 335), (380, 300), (480, 265), (560, 240), (640, 238),
          (720, 262), (790, 310), (850, 360), (920, 420), (990, 490), (1060, 560), (1110, 640), (1130, 720), (1120, 800), (1060, 870), (1020, 950), (985, 1046)]
MOZZARELLA = [(608, 372), (842, 488), (82, 672), (1045, 706), (545, 515), (318, 850), (128, 930), (640, 826), (450, 925), (675, 668), (360, 690), (850, 815), (950, 930)]
FOLHAS = [((555, 545), (490, 882), 112), ((738, 575), (1090, 570), 84), ((215, 602), (205, 850), 84), ((362, 440), (463, 413), 32), ((717, 772), (847, 852), 40)]


def amostrar(im, x, y):
    return np.stack([map_coordinates(im[..., c], [y, x], order=1, mode="nearest") for c in range(im.shape[2])], -1)


def raio(pontos):
    d = np.array(pontos, float) - CENTRO
    a = np.unwrap(np.arctan2(d[:, 1], d[:, 0]))
    return PchipInterpolator(a, np.hypot(d[:, 0], d[:, 1])), a[0], a[-1]


def borda(im, larg=2048, alt=256):
    rf, a0, a1 = raio(FORA)
    rd, b0, b1 = raio(DENTRO)
    a = np.linspace(max(a0, b0), min(a1, b1), larg)
    v = np.linspace(0.0, 0.93, alt)[:, None]
    r = rd(a) + (rf(a) - rd(a)) * v
    fita = amostrar(im, (CENTRO[0] + r * np.cos(a)) * ESCALA, (CENTRO[1] + r * np.sin(a)) * ESCALA)
    # Uma folha encosta na borda: cobre com o trecho ao lado.
    fita[:80, 1300:1500] = fita[:80, 1090:1290]
    return fita


def costurar(im, valido, lado=1536, bloco=150, sobra=46, tentativas=260):
    rng = np.random.default_rng(7)
    ii = np.cumsum(np.cumsum(np.pad(valido.astype(int), ((1, 0), (1, 0))), 0), 1)
    soma = ii[bloco:, bloco:] - ii[:-bloco, bloco:] - ii[bloco:, :-bloco] + ii[:-bloco, :-bloco]
    cand = np.argwhere(soma >= bloco * bloco * 0.965)
    print("candidatos de molho:", len(cand))
    passo = bloco - sobra
    n = int(np.ceil((lado + sobra) / passo))
    out = np.zeros((n * passo + sobra, n * passo + sobra, 3))
    usados = np.zeros(len(cand))

    def corte(erro):
        """Costura de menor erro, de cima a baixo."""
        e = erro.copy()
        for i in range(1, len(e)):
            p = np.pad(e[i - 1], 1, constant_values=1e9)
            e[i] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
        j = int(np.argmin(e[-1]))
        m = np.zeros_like(e)
        for i in range(len(e) - 1, -1, -1):
            m[i, j:] = 1
            if i:
                lo = max(j - 1, 0)
                j = lo + int(np.argmin(e[i - 1, lo : j + 2]))
        return gaussian_filter(m, 3)

    for by in range(n):
        for bx in range(n):
            y, x = by * passo, bx * passo
            atual = out[y : y + bloco, x : x + bloco]
            melhor, dados = 1e18, None
            for k in rng.integers(0, len(cand), tentativas):
                p = im[cand[k][0] : cand[k][0] + bloco, cand[k][1] : cand[k][1] + bloco]
                g = int(rng.integers(4))
                p = p[:, ::-1] if g == 1 else p[::-1] if g == 2 else p
                e = 0.0
                if bx:
                    e += ((p[:, :sobra] - atual[:, :sobra]) ** 2).mean()
                if by:
                    e += ((p[:sobra] - atual[:sobra]) ** 2).mean()
                e += usados[k] * 0.02
                if e < melhor:
                    melhor, dados = e, (k, p)
            k, p = dados
            perto = np.abs(cand - cand[k]).max(1) < bloco * 0.4
            usados[perto] += 1
            m = np.ones((bloco, bloco))
            if bx:
                m[:, :sobra] = np.minimum(m[:, :sobra], corte(((p - atual)[:, :sobra] ** 2).sum(-1)))
            if by:
                m[:sobra] = np.minimum(m[:sobra], corte(((p - atual)[:sobra] ** 2).sum(-1).T).T)
            out[y : y + bloco, x : x + bloco] = atual * (1 - m[..., None]) + p * m[..., None]
    return out[:lado, :lado]


def salvar(caminho, a):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(caminho)


def main(foto, saida):
    im = np.asarray(Image.open(foto).convert("RGB"), float) / 255
    h, l = im.shape[:2]
    hsv = rgb2hsv(im)
    salvar(f"{saida}/borda.png", borda(im))

    yy, xx = np.mgrid[0:h, 0:l] / ESCALA
    a = np.arctan2(yy - CENTRO[1], xx - CENTRO[0])
    rd, a0, a1 = raio(DENTRO)
    a = np.where(a > a1 + 0.02, a - 2 * np.pi, a)
    dentro = np.hypot(xx - CENTRO[0], yy - CENTRO[1]) < np.where((a >= a0) & (a <= a1), rd(np.clip(a, a0, a1)) - 18, 2000)

    suave = np.stack([gaussian_filter(im[..., c], 3) for c in range(3)], -1)
    hs = rgb2hsv(suave)
    folha = (hs[..., 0] > 0.17) & (hs[..., 0] < 0.5) & (hs[..., 1] > 0.3)
    queijo = (hs[..., 1] < 0.56) & (hs[..., 2] > 0.6) & ~folha
    molho = dentro & ~binary_closing(folha, iterations=6) & ~queijo & ((hs[..., 0] < 0.09) | (hs[..., 0] > 0.95)) & (hs[..., 1] > 0.68)
    # Tira os reflexos da foto: o brilho quem faz é a luz da cena.
    brilho = np.clip((hsv[..., 2] - gaussian_filter(hsv[..., 2], 14)) - 0.12, 0, 1)[..., None]
    base = np.stack([gaussian_filter(im[..., c], 9) for c in range(3)], -1)
    fosco = im * (1 - np.clip(brilho * 5, 0, 1)) + base * np.clip(brilho * 5, 0, 1)
    folha_molho = costurar(fosco, molho)
    media = np.stack([gaussian_filter(folha_molho[..., c], 42) for c in range(3)], -1)
    tom = np.array([0.72, 0.2, 0.07])
    salvar(f"{saida}/molho.png", np.clip(folha_molho / media, 0, 2.0) * tom)

    # Folhas: máscara verde só dentro da faixa de cada folha. O alfa vai de 0,5 a 1
    # porque o navegador descarta a cor dos pixels totalmente transparentes.
    alfa = np.zeros((h, l), bool)
    for (x0, y0), (x1, y1), meia in FOLHAS:
        e = np.array([x1 - x0, y1 - y0], float)
        c = np.hypot(*e)
        e /= c
        t = (xx - x0) * e[0] + (yy - y0) * e[1]
        s = -(xx - x0) * e[1] + (yy - y0) * e[0]
        faixa = (t > -4) & (t < c + 4) & (np.abs(s) < meia)
        verde = binary_opening(binary_closing((hs[..., 0] > 0.155) & (hs[..., 0] < 0.55) & (hs[..., 1] > 0.24) & faixa, iterations=9), iterations=5)
        rot, n = label(binary_fill_holes(verde))
        if n:
            alfa |= rot == 1 + np.argmax(np.bincount(rot.ravel())[1:])
    fora = np.stack([fosco[..., c] for c in range(3)] + [0.5 + 0.5 * gaussian_filter(alfa.astype(float), 1.6)], -1)
    foto_final = Image.fromarray((np.clip(fora, 0, 1) * 255).astype(np.uint8), "RGBA").resize((1600, 1200), Image.LANCZOS)
    # Só as folhas são usadas: cor chapada no resto deixa o arquivo leve.
    f = np.array(foto_final)
    f[~binary_dilation(f[..., 3] > 160, iterations=14), :3] = [60, 90, 40]
    Image.fromarray(f).save(f"{saida}/foto.png")

    contornos = []
    for cx, cy in MOZZARELLA:
        ang = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        r = np.arange(8, 150, 1.5)
        xs, ys = cx + np.outer(np.cos(ang), r), cy + np.outer(np.sin(ang), r)
        q = map_coordinates((queijo & dentro).astype(float), [ys * ESCALA, xs * ESCALA], order=1, mode="constant") > 0.5
        falha = np.cumsum(~q, 1) > 7
        R = np.where(falha.any(1), r[np.argmax(falha, 1)] - 9, r[-1])
        R = np.real(np.fft.ifft(np.fft.fft(np.clip(R, 14, 118)) * (np.minimum(np.arange(48), 48 - np.arange(48)) < 9)))
        contornos.append({"x": round(cx / 1400, 4), "y": round(cy / 1050, 4), "r": [round(float(v) / 1400, 4) for v in R]})
    folhas = [{"a": [round(p[0] / 1400, 4), round(p[1] / 1050, 4)], "b": [round(q[0] / 1400, 4), round(q[1] / 1050, 4)], "meia": round(m / 1400, 4)} for p, q, m in FOLHAS]
    with open(f"{saida}/contornos.json", "w") as f:
        json.dump({"mozzarella": contornos, "folhas": folhas}, f)

    prova = im * 0.4
    for c in contornos:
        t = np.linspace(0, 2 * np.pi, 2000)
        R = np.interp(t, np.linspace(0, 2 * np.pi, 49), c["r"] + c["r"][:1]) * l
        prova[np.clip((c["y"] * h + R * np.sin(t)).astype(int), 0, h - 1), np.clip((c["x"] * l + R * np.cos(t)).astype(int), 0, l - 1)] = 1
    prova[alfa] = im[alfa]
    prova[molho, 0] += 0.3
    salvar(f"{saida}/prova.png", prova)


main(*sys.argv[1:3])
