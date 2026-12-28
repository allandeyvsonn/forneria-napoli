"""Cobertura da pizza 3D (queijo gratinado e pepperoni) a partir de fotos reais.

Fontes (licença Unsplash):
  photo-1564128442383-9201fcc740eb  queijo e posição dos pepperonis
  photo-1534308983496-4fabb1a015ee  rodelas de pepperoni
Uso: python3 cobertura.py queijo.jpg pepperoni.jpg pasta-de-saida
As duas fotos com 3200 px de largura. Precisa de numpy, scipy e pillow.
"""
import json
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.sparse import csc_matrix
from scipy.sparse.linalg import factorized

LADO = 1400
CENTRO = (500, 480)
# Beira do recheio na vista de cima (grade de 1000).
BEIRA = [(500, 78), (660, 85), (790, 135), (905, 250), (935, 430), (890, 600), (790, 755), (625, 855), (470, 885),
         (330, 835), (175, 705), (90, 585), (80, 430), (118, 240), (240, 155), (380, 118)]
# Pepperonis na mesma grade: x, y, raio.
RODELAS = [(362, 190, 52), (485, 208, 54), (593, 263, 62), (722, 205, 56), (177, 338, 54), (335, 310, 54),
           (465, 360, 62), (604, 385, 56), (744, 382, 54), (285, 420, 56), (463, 487, 58), (203, 522, 56),
           (376, 538, 54), (565, 522, 56), (705, 505, 54), (825, 487, 60), (468, 618, 56), (648, 600, 56),
           (236, 653, 54), (340, 710, 56), (505, 712, 54), (645, 713, 54), (780, 670, 56)]
# Rodelas inteiras na segunda foto, em largura 1400: x, y, meia largura, meia altura.
ATLAS = [(897, 498, 91, 46), (1182, 519, 94, 40), (682, 571, 84, 52), (336, 602, 90, 52)]


def abrir(caminho):
    return np.asarray(Image.open(caminho).convert("RGB"), float) / 255


def ler(im, x, y):
    return np.stack([map_coordinates(im[..., c], [y, x], order=1, mode="nearest") for c in range(3)], -1)


def borrar(im, s):
    return np.stack([gaussian_filter(im[..., c], s) for c in range(3)], -1)


def de_cima(foto, gx, gy):
    """Grade de 1000 da vista de cima -> foto em perspectiva."""
    x, y = (gx / 500 - 1) * 1.15, (gy / 500 - 1) * 1.15
    d = 1 - 0.17 * y
    e = foto.shape[1] / 700
    return ler(foto, (350 + 275 * x / d) * e, (205 + 137.5 * y / d) * e)


def raio_da_beira(a):
    p = np.array(BEIRA, float) - CENTRO
    ang, r = np.arctan2(p[:, 1], p[:, 0]), np.hypot(p[:, 0], p[:, 1])
    o = np.argsort(ang)
    ang, r = ang[o], r[o]
    t = np.linspace(-np.pi, np.pi, 721)[:-1]
    R = np.interp(t, np.r_[ang[-1] - 2 * np.pi, ang, ang[0] + 2 * np.pi], np.r_[r[-1], r, r[0]])
    R = gaussian_filter(R, 14, mode="wrap")
    return np.interp(a, np.r_[t, np.pi], np.r_[R, R[0]])


def remendar(im, buraco, util, bloco=66, sobra=34, semente=4):
    """Cobre o buraco com retalhos do próprio queijo, casando as bordas."""
    rng = np.random.default_rng(semente)
    out, falta = im.copy(), buraco.copy()
    livre = gaussian_filter((~util).astype(float), 1) < 0.01
    ys, xs = np.mgrid[0 : LADO - bloco : 3, 0 : LADO - bloco : 3]
    soma = np.cumsum(np.cumsum(np.pad(~livre, ((1, 0), (1, 0))).astype(int), 0), 1)
    ruins = soma[ys + bloco, xs + bloco] - soma[ys, xs + bloco] - soma[ys + bloco, xs] + soma[ys, xs]
    cand = np.stack([ys[ruins < 220], xs[ruins < 220]], 1)
    print("retalhos de queijo:", len(cand))
    usos = np.zeros(len(cand))
    dono, numero = np.zeros(buraco.shape, int), 0
    passo = bloco - sobra
    for y in range(0, LADO - bloco, passo):
        for x in range(0, LADO - bloco, passo):
            f = falta[y : y + bloco, x : x + bloco]
            if not f.any():
                continue
            atual, ok = out[y : y + bloco, x : x + bloco], ~f
            melhor, dado = 1e9, None
            for k in rng.integers(0, len(cand), 420):
                cy, cx = cand[k]
                g = int(rng.integers(4))
                p = im[cy : cy + bloco, cx : cx + bloco]
                p = p[:, ::-1] if g == 1 else p[::-1] if g == 2 else p[::-1, ::-1] if g == 3 else p
                erro = (((p - atual) ** 2).sum(-1) * ok).sum() / max(ok.sum(), 1) + usos[k] * 0.02
                if erro < melhor:
                    melhor, dado = erro, (k, p)
            k, p = dado
            usos[np.abs(cand - cand[k]).max(1) < bloco * 0.4] += 1
            recorte = out[y : y + bloco, x : x + bloco]
            recorte[f] = p[f]
            dono[y : y + bloco, x : x + bloco][f] = numero = numero + 1
            falta[y : y + bloco, x : x + bloco] = False
    return fundir(out, dono, buraco)


def fundir(im, dono, buraco):
    """Refaz o miolo dos remendos pelos gradientes, sem degrau nas emendas (Poisson)."""
    ys, xs = np.nonzero(buraco)
    n = len(ys)
    num = np.full(buraco.shape, -1)
    num[ys, xs] = np.arange(n)
    b = np.zeros((n, 3))
    lin, col = [np.arange(n)], [np.arange(n)]
    val = [np.full(n, 4.0)]
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        vy, vx = ys + dy, xs + dx
        igual = dono[vy, vx] == dono[ys, xs]
        b += np.where(igual[:, None], im[ys, xs] - im[vy, vx], 0)
        k = num[vy, vx]
        dentro = k >= 0
        b[~dentro] += im[vy[~dentro], vx[~dentro]]
        lin.append(np.nonzero(dentro)[0])
        col.append(k[dentro])
        val.append(np.full(dentro.sum(), -1.0))
    A = csc_matrix((np.concatenate(val), (np.concatenate(lin), np.concatenate(col))), shape=(n, n))
    resolver = factorized(A)
    out = im.copy()
    out[ys, xs] = np.stack([resolver(b[:, c]) for c in range(3)], -1)
    return out


def queijo(foto, saida):
    v = (np.arange(LADO) + 0.5) / LADO * 2 - 1
    x, y = np.meshgrid(v, v)
    rho, a = np.hypot(x, y), np.arctan2(y, x)
    R = raio_da_beira(a)
    r = np.minimum(rho, 1.04) * R
    gx, gy = CENTRO[0] + r * np.cos(a), CENTRO[1] + r * np.sin(a)
    im = de_cima(foto, gx, gy)

    buraco = np.zeros((LADO, LADO), bool)
    for px, py, pr in RODELAS:
        buraco |= np.hypot(gx - px, gy - py) < pr + 3
    # Retalhos vêm só do miolo: a beira tem molho e casca.
    im = remendar(im, buraco, ~buraco & (rho < 0.8))

    # Cor: tira o esverdeado e puxa para o creme dourado.
    luz = im @ [0.3, 0.6, 0.1]
    claro = np.clip((luz - 0.35) / 0.35, 0, 1)[..., None]
    im = luz[..., None] + (im - luz[..., None]) * (1 - 0.36 * claro)
    im = np.clip(im * (1 + claro * [0.10, 0.015, 0.10]) * 1.04, 0, 1) ** 0.94

    # O tostado é marrom: a foto puxa as sombras para o roxo.
    luz = (im @ [0.3, 0.6, 0.1])[..., None]
    escuro = np.clip((0.42 - luz) / 0.2, 0, 1)
    im = im * (1 - 0.75 * escuro) + luz * [1.62, 0.86, 0.36] * 0.75 * escuro

    # Relevo: bolhas gratinadas saltam; o grão fino vem da luz da foto.
    luz = im @ [0.3, 0.6, 0.1]
    base = gaussian_filter(luz, 60)
    bolha = gaussian_filter(np.clip((base - gaussian_filter(luz, 4)) / base, 0, 0.5), 7)
    grao = gaussian_filter(luz, 1.6) - gaussian_filter(luz, 9)
    larga = gaussian_filter(np.random.default_rng(2).normal(size=luz.shape), 34)
    alt = bolha * 1.5 + grao * 0.7 + larga / larga.std() * 0.05
    alt = (alt - np.percentile(alt, 0.2)) / np.ptp(np.percentile(alt, [0.2, 99.8]))

    # Óleo alaranjado em volta de cada pepperoni e orégano por cima.
    pecas = []
    rng = np.random.default_rng(11)
    for px, py, pr in RODELAS:
        dx, dy = px - CENTRO[0], py - CENTRO[1]
        ang = np.arctan2(dy, dx)
        q = np.hypot(dx, dy) / raio_da_beira(ang)
        s = 1.14 * pr / raio_da_beira(ang)
        cx, cy = q * np.cos(ang), q * np.sin(ang)
        pecas.append([round(float(cx), 3), round(float(cy), 3), round(float(s), 3)])
        d = np.hypot(x - cx, y - cy) / s
        # Embaixo da rodela o queijo fica liso.
        alt += (0.22 - alt) * np.clip((1.02 - d) / 0.14, 0, 1)
        o = np.clip((1.34 - d - larga / larga.std() * 0.09) / 0.4, 0, 1)[..., None] * 0.2
        im = im * (1 - o) + im * [1.04, 0.70, 0.36] * o
    folha = np.zeros((LADO, LADO))
    for _ in range(330):
        q, t = np.sqrt(rng.random()) * 0.9, rng.random() * 6.283
        c = np.array([q * np.cos(t), q * np.sin(t)]) * LADO / 2 + LADO / 2
        g, l, w = rng.random() * 3.14, rng.uniform(3, 9), rng.uniform(1.2, 2.8)
        n = 14
        yy, xx = np.mgrid[int(c[1]) - n : int(c[1]) + n, int(c[0]) - n : int(c[0]) + n]
        u, z = (xx - c[0]) * np.cos(g) + (yy - c[1]) * np.sin(g), -(xx - c[0]) * np.sin(g) + (yy - c[1]) * np.cos(g)
        folha[yy, xx] = np.maximum(folha[yy, xx], np.clip(1.5 - np.hypot(u / l, z / w), 0, 1) * rng.uniform(0.6, 1))
    f = np.clip(folha * 1.6, 0, 1)[..., None]
    tom = np.array([0.20, 0.21, 0.07]) * (0.7 + 0.6 * gaussian_filter(rng.random(luz.shape), 5)[..., None])
    im = im * (1 - f) + tom * f
    alt = np.clip(alt * 0.86 + gaussian_filter(folha, 0.8) * 0.14, 0, 1)

    Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(f"{saida}/queijo.webp", quality=66, method=6)
    Image.fromarray((alt * 255).astype(np.uint8)).resize((1000, 1000), Image.LANCZOS).save(f"{saida}/queijo-relevo.webp", quality=84, method=6)
    json.dump(pecas, open(f"{saida}/pepperonis.json", "w"))


def pepperoni(foto, saida):
    n = 320
    v = (np.arange(n) + 0.5) / n * 2 - 1
    x, y = np.meshgrid(v, v)
    rho = np.hypot(x, y)
    # Fora do disco repete a beira, para o filtro da textura não puxar queijo.
    corta = np.minimum(1, 0.93 / np.maximum(rho, 1e-6))
    e = foto.shape[1] / 1400
    folha = np.zeros((n * 2, n * 2, 3))
    for i, (cx, cy, mx, my) in enumerate(ATLAS):
        p = ler(foto, (cx + x * corta * mx) * e, (cy + y * corta * my) * e)
        # Tira a névoa do reflexo largo, mantendo as gotinhas de óleo.
        p = borrar(p, 0.7)
        baixa = borrar(p, 26)
        alvo = np.array([0.66, 0.20, 0.085])
        p = p - (baixa - baixa.mean((0, 1))) * 0.75
        p = (p - p.mean((0, 1))) * 1.3 + alvo
        brilho = np.clip((p @ [0.3, 0.6, 0.1] - 0.30) / 0.22, 0, 1)[..., None]
        p = np.clip(p * (1 - brilho * 0.9) + np.array([0.84, 0.36, 0.15]) * brilho * 0.9, 0, 1)
        j, k = divmod(i, 2)
        folha[j * n : j * n + n, k * n : k * n + n] = p
    Image.fromarray((folha * 255).astype(np.uint8)).save(f"{saida}/pepperoni.webp", quality=82, method=6)


if __name__ == "__main__":
    queijo(abrir(sys.argv[1]), sys.argv[3])
    pepperoni(abrir(sys.argv[2]), sys.argv[3])
