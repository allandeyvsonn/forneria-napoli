import * as THREE from 'three';
import { FOLHAS, MOZZARELLA, PEPPERONIS } from './contornos';

/** Raio da pizza, em unidades da cena. */
export const RAIO = 1.72;
/** Ângulos (rad) que separam a fatia do resto. Caem em colunas exatas da malha. */
const VOLTAS = 288;
export const CORTE: [number, number] = [
  (-20 / VOLTAS) * Math.PI * 2,
  (20 / VOLTAS) * Math.PI * 2,
];
/** Largura da foto das texturas em unidades da cena. */
const FOTO = 3.5;
const FOTO_ASPECTO = 4 / 3;

const { lerp, smoothstep, clamp } = THREE.MathUtils;

/** Sorteio fixo: a pizza é sempre a mesma. */
function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function criarRuido() {
  const r = sorteio(41);
  const tabela = Array.from({ length: 4096 }, r);
  const em = (x: number, y: number) =>
    tabela[(((x * 73856093) ^ (y * 19349663)) >>> 0) % 4096];
  return (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = smoothstep(x - xi, 0, 1);
    const v = smoothstep(y - yi, 0, 1);
    return lerp(
      lerp(em(xi, yi), em(xi + 1, yi), u),
      lerp(em(xi, yi + 1), em(xi + 1, yi + 1), u),
      v
    );
  };
}
const ruido = criarRuido();
/** Ruído que fecha a volta: anda num círculo em vez de numa reta. */
const anel = (a: number, escala: number, z = 0) =>
  ruido(
    Math.cos(a) * escala + 50 + z * 7.3,
    Math.sin(a) * escala + 50 + z * 3.1
  );

const contorno = (a: number) =>
  RAIO *
  (1 +
    0.014 * Math.sin(3 * a + 1) +
    0.01 * Math.sin(5 * a + 0.4) +
    0.035 * (anel(a, 2.6) - 0.5) +
    0.02 * (anel(a, 7, 2) - 0.5));
const larguraBorda = (a: number) => 0.36 + 0.13 * (anel(a, 2.2, 5) - 0.5);
const alturaBorda = (a: number) => 0.27 + 0.17 * (anel(a, 3.4, 9) - 0.5);

/** Altura do miolo da massa, onde o recheio se apoia. */
const miolo = (x: number, z: number) =>
  0.055 +
  0.05 * (ruido(x * 1.9 + 9, z * 1.9 + 9) - 0.4) +
  0.02 * ruido(x * 5, z * 5);

const PERFIL = 92;
const TOPO = 0.36;
const FORA = 0.7;
const BAIXO = 0.86;

type Ponto = [number, number, number];

function assada(s: number, a: number): Ponto {
  const Re = contorno(a);
  const w = larguraBorda(a);
  const h = alturaBorda(a);
  const Ri = Re - w;
  const Rc = Re - w / 2;
  let r: number;
  let y: number;
  if (s < TOPO) {
    r = (s / TOPO) * Ri;
    y = miolo(r * Math.cos(a), r * Math.sin(a));
  } else if (s < FORA) {
    const t = (s - TOPO) / (FORA - TOPO);
    const g = Math.PI * (1 - t);
    r = Rc + (w / 2) * Math.cos(g);
    const base = lerp(miolo(Ri * Math.cos(a), Ri * Math.sin(a)), 0.09, t);
    const bolha = Math.max(0, ruido(a * 7 + 100, t * 3.2 + 3) - 0.52) * 0.2;
    y = base + (h + bolha) * Math.sin(g) ** 0.82;
  } else if (s < BAIXO) {
    const g = ((s - FORA) / (BAIXO - FORA)) * (Math.PI / 2);
    r = Rc + (w / 2) * Math.cos(g);
    y = 0.09 - 0.11 * Math.sin(g);
  } else {
    r = lerp(Rc, 0, (s - BAIXO) / (1 - BAIXO));
    y = -0.02;
  }
  return [r * Math.cos(a), y, r * Math.sin(a)];
}

function crua(s: number, a: number): Ponto {
  const Re = 1.58 * (1 + 0.012 * Math.sin(3 * a) + 0.03 * (anel(a, 2.6) - 0.5));
  const w = 0.3;
  const Ri = Re - w;
  const Rc = Re - w / 2;
  let r: number;
  let y: number;
  const chao = (x: number) =>
    0.045 + 0.018 * ruido(x * 2.2 * Math.cos(a) + 5, x * 2.2 * Math.sin(a) + 5);
  if (s < TOPO) {
    r = (s / TOPO) * Ri;
    y = chao(r);
  } else if (s < FORA) {
    const t = (s - TOPO) / (FORA - TOPO);
    const g = Math.PI * (1 - t);
    r = Rc + (w / 2) * Math.cos(g);
    y = lerp(chao(Ri), 0.05, t) + 0.085 * Math.sin(g);
  } else if (s < BAIXO) {
    const g = ((s - FORA) / (BAIXO - FORA)) * (Math.PI / 2);
    r = Rc + (w / 2) * Math.cos(g);
    y = 0.05 - 0.06 * Math.sin(g);
  } else {
    r = lerp(Rc, 0, (s - BAIXO) / (1 - BAIXO));
    y = -0.01;
  }
  return [r * Math.cos(a), y, r * Math.sin(a)];
}

function bola(s: number, a: number): Ponto {
  const g = s * Math.PI;
  const torto = 1 + 0.05 * (anel(a, 1.4, 3) - 0.5) * Math.sin(g);
  const r = 0.74 * Math.sin(g) ** 0.92 * torto;
  const y = 0.56 * Math.cos(g);
  return [
    r * Math.cos(a),
    Math.max(y, -0.4 + 0.03 * Math.cos(r * 3)) + 0.4,
    r * Math.sin(a),
  ];
}

type Forma = (s: number, a: number) => Ponto;

/** Posições e normais de uma forma na grade (volta x perfil), sem emenda. */
function amostrar(
  forma: Forma,
  voltas: number,
  passos: number,
  indice: number[]
) {
  const pos = new Float32Array((voltas + 1) * (passos + 1) * 3);
  for (let i = 0; i <= voltas; i++) {
    const a = (i / voltas) * Math.PI * 2;
    for (let j = 0; j <= passos; j++) {
      pos.set(forma(j / passos, a), (i * (passos + 1) + j) * 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(indice);
  g.computeVertexNormals();
  const nor = g.getAttribute('normal').array as Float32Array;
  for (let j = 0; j <= passos; j++) {
    const p = j * 3;
    const q = (voltas * (passos + 1) + j) * 3;
    const n = new THREE.Vector3(
      nor[p] + nor[q],
      nor[p + 1] + nor[q + 1],
      nor[p + 2] + nor[q + 2]
    );
    n.normalize().toArray(nor, p);
    n.toArray(nor, q);
  }
  return { pos, nor };
}

function grade(voltas: number, passos: number, de = 0, ate = voltas) {
  const indice: number[] = [];
  for (let i = de; i < ate; i++) {
    for (let j = 0; j < passos; j++) {
      const a = i * (passos + 1) + j;
      const b = a + passos + 1;
      indice.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  return indice;
}

const COLUNA = 20;
const atributo = (v: Float32Array | number[], n: number) =>
  new THREE.BufferAttribute(
    v instanceof Float32Array ? v : new Float32Array(v),
    n
  );

/** Duas geometrias que dividem os mesmos vértices: a fatia e o resto. */
function repartir(
  atributos: Record<string, THREE.BufferAttribute>,
  passos: number
) {
  const criar = (indice: number[]) => {
    const g = new THREE.BufferGeometry();
    for (const [nome, a] of Object.entries(atributos)) g.setAttribute(nome, a);
    g.setIndex(indice);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
    return g;
  };
  return {
    resto: criar(grade(VOLTAS, passos, COLUNA, VOLTAS - COLUNA)),
    fatia: criar([
      ...grade(VOLTAS, passos, 0, COLUNA),
      ...grade(VOLTAS, passos, VOLTAS - COLUNA, VOLTAS),
    ]),
  };
}

export function criarMassa() {
  const indice = grade(VOLTAS, PERFIL);
  const formas = [assada, crua, bola].map((f) =>
    amostrar(f, VOLTAS, PERFIL, indice)
  );
  const mapa: number[] = [];
  for (let i = 0; i <= VOLTAS; i++) {
    for (let j = 0; j <= PERFIL; j++) mapa.push((i / VOLTAS) * 2, j / PERFIL);
  }
  return repartir(
    {
      position: atributo(formas[0].pos, 3),
      normal: atributo(formas[0].nor, 3),
      aCrua: atributo(formas[1].pos, 3),
      aCruaN: atributo(formas[1].nor, 3),
      aBola: atributo(formas[2].pos, 3),
      aBolaN: atributo(formas[2].nor, 3),
      uv: atributo(mapa, 2),
    },
    PERFIL
  );
}

/** Altura do topo da massa num ponto, para apoiar o recheio. */
const apoio = (x: number, z: number) => miolo(x, z);

/** Até onde vai o recheio em cada direção. */
const raioMolho = (a: number) =>
  contorno(a) - larguraBorda(a) + 0.05 + 0.06 * (anel(a, 9, 4) - 0.5);

const ANEIS_MOLHO = 60;
export function criarMolho() {
  const forma: Forma = (s, a) => {
    const r = Math.max(s, 0.001) * raioMolho(a);
    const x = r * Math.cos(a);
    const z = r * Math.sin(a);
    const grumo =
      0.05 * (ruido(x * 5.5 + 30, z * 5.5 + 30) - 0.5) +
      0.03 * (ruido(x * 13, z * 13) - 0.5);
    const subida = 0.05 * smoothstep(s, 0.93, 1);
    return [
      x,
      apoio(x, z) + 0.034 + grumo * (1 - smoothstep(s, 0.92, 1)) + subida,
      z,
    ];
  };
  const { pos, nor } = amostrar(
    forma,
    VOLTAS,
    ANEIS_MOLHO,
    grade(VOLTAS, ANEIS_MOLHO)
  );
  const uv: number[] = [];
  for (let i = 0; i <= VOLTAS; i++) {
    for (let j = 0; j <= ANEIS_MOLHO; j++) uv.push(i / VOLTAS, j / ANEIS_MOLHO);
  }
  return repartir(
    {
      position: atributo(pos, 3),
      normal: atributo(nor, 3),
      uv: atributo(uv, 2),
    },
    ANEIS_MOLHO
  );
}

/** Altura da manta de queijo derretido. `s` vai do centro (0) à beira (1). */
const alturaManta = (x: number, z: number, s: number) =>
  apoio(x, z) +
  lerp(0.092, 0.05, smoothstep(s, 0.8, 1)) +
  0.05 *
    (ruido(x * 3.1 + 70, z * 3.1 + 70) - 0.5) *
    (1 - smoothstep(s, 0.85, 1));

const ANEIS_MANTA = 100;
/** Queijo derretido: uma manta só, que nasce em volta de cada pedaço cru. */
export function criarManta() {
  const forma: Forma = (s, a) => {
    const r = Math.max(s, 0.001) * raioMolho(a) * 0.985;
    const x = r * Math.cos(a);
    const z = r * Math.sin(a);
    return [x, alturaManta(x, z, s), z];
  };
  const { pos, nor } = amostrar(
    forma,
    VOLTAS,
    ANEIS_MANTA,
    grade(VOLTAS, ANEIS_MANTA)
  );
  const uv: number[] = [];
  const longe: number[] = [];
  for (let i = 0; i <= VOLTAS; i++) {
    const a = (i / VOLTAS) * Math.PI * 2;
    for (let j = 0; j <= ANEIS_MANTA; j++) {
      const s = (j / ANEIS_MANTA) * 0.985;
      // A linha 0 da imagem é o fundo da pizza (z negativo).
      uv.push(0.5 + 0.5 * s * Math.cos(a), 0.5 - 0.5 * s * Math.sin(a));
      const p = (i * (ANEIS_MANTA + 1) + j) * 3;
      longe.push(
        Math.min(
          ...QUEIJOS.map(([, x, z]) => Math.hypot(pos[p] - x, pos[p + 2] - z))
        )
      );
    }
  }
  return repartir(
    {
      position: atributo(pos, 3),
      normal: atributo(nor, 3),
      uv: atributo(uv, 2),
      aLonge: atributo(longe, 1),
    },
    ANEIS_MANTA
  );
}

/** Rodelas em concha: a beirada levanta no forno e segura o óleo no meio. */
export function criarPepperonis() {
  const lote = new Lote();
  const r = sorteio(23);
  const n = 40;
  // Anéis de cima até a beirada, a quina e o lado de baixo.
  const perfil: [number, number][] = [
    [0, 0],
    [0.2, 0],
    [0.4, 0],
    [0.58, 0],
    [0.72, 0],
    [0.83, 0],
    [0.91, 0],
    [0.965, 0],
    [0.995, 0.25],
    [1, 0.6],
    [0.985, 1],
    [0.8, 1],
    [0.4, 1],
  ];
  PEPPERONIS.forEach(([px, pz, pr], k) => {
    const ang = Math.atan2(pz, px);
    const R = raioMolho(ang) * 0.985;
    const cx = px * R;
    const cz = pz * R;
    const raio = pr * R;
    const demora = r();
    const giro = r() * 6.28;
    const concha = 0.018 + r() ** 2 * 0.06;
    const tomba = [(r() - 0.5) * 0.12, (r() - 0.5) * 0.12];
    const chao = alturaManta(cx, cz, Math.hypot(px, pz));
    const cela = k % 4;
    const d: Record<string, number[]> = {
      position: [],
      uv: [],
      aCru: [],
      aCentro: [],
      aPeca: [],
    };
    const indice: number[] = [];
    perfil.forEach(([rho, baixo], j) => {
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const forma =
          1 +
          0.035 *
            (ruido(Math.cos(a) * 1.5 + k * 5, Math.sin(a) * 1.5 + 9) - 0.5) +
          0.03 * Math.sin(a * 2 + giro);
        const q = raio * rho * forma;
        const x = q * Math.cos(a);
        const z = q * Math.sin(a);
        const ondula =
          0.55 +
          0.9 * ruido(Math.cos(a) * 1.8 + k * 3 + 20, Math.sin(a) * 1.8 + 20);
        const sobe = concha * ondula * rho ** 3.4;
        const grosso = 0.026 * (1 - baixo);
        d.position.push(
          x * (1 - 0.05 * rho ** 4),
          chao + 0.014 + grosso + sobe + x * tomba[0] + z * tomba[1],
          z * (1 - 0.05 * rho ** 4)
        );
        d.aCru.push(x * 1.04, chao + 0.06 + grosso, z * 1.04);
        const u = 0.44 * rho;
        d.uv.push(
          ((cela % 2) + 0.5 + u * Math.cos(a + giro)) / 2,
          1 - (Math.floor(cela / 2) + 0.5 + u * Math.sin(a + giro)) / 2
        );
        d.aCentro.push(cx, cz, demora);
        d.aPeca.push(rho + baixo, k);
        if (j < perfil.length - 1 && i < n) {
          const p = j * (n + 1) + i;
          indice.push(p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1);
        }
      }
    });
    lote.por(d, indice);
  });
  return lote.fechar({ position: 3, uv: 2, aCru: 3, aCentro: 3, aPeca: 2 });
}

/** Faces internas do corte: o miolo aerado da massa. */
export function criarFaces(lado: 'fatia' | 'resto') {
  const partes: THREE.BufferGeometry[] = [];
  CORTE.forEach((a, k) => {
    const n = 90;
    const topo: Ponto[] = [];
    const fundo: [number, number][] = [];
    for (let j = 0; j <= PERFIL; j++) {
      const p = assada(j / PERFIL, a);
      const r = Math.hypot(p[0], p[2]);
      if (j / PERFIL >= FORA) fundo.push([r, p[1]]);
    }
    fundo.reverse();
    const alturaFundo = (r: number) => {
      const i = fundo.findIndex((f) => f[0] >= r);
      if (i <= 0) return i === 0 ? fundo[0][1] : fundo[fundo.length - 1][1];
      const [r0, y0] = fundo[i - 1];
      const [r1, y1] = fundo[i];
      return lerp(y0, y1, (r - r0) / Math.max(r1 - r0, 1e-5));
    };
    for (let j = 0; j <= n; j++) topo.push(assada((j / n) * FORA, a));
    const pos: number[] = [];
    const uv: number[] = [];
    const nor: number[] = [];
    const sentido = (lado === 'fatia' ? 1 : -1) * (k === 0 ? 1 : -1);
    topo.forEach((p) => {
      const r = Math.hypot(p[0], p[2]);
      const baixo = alturaFundo(r);
      const q = r / (raioMolho(a) * 0.985);
      const manta =
        q < 0.985 ? alturaManta(p[0], p[2], q) + 0.004 : p[1] + 0.0005;
      pos.push(...p, r * Math.cos(a), baixo, r * Math.sin(a));
      pos.push(p[0], Math.max(manta, p[1]), p[2]);
      uv.push(r, 1, r, 0, r, 2);
      for (let i = 0; i < 3; i++)
        nor.push(Math.sin(a) * sentido, 0, -Math.cos(a) * sentido);
    });
    const indice: number[] = [];
    for (let j = 0; j < n; j++) {
      const p = j * 3;
      indice.push(p, p + 1, p + 3, p + 3, p + 1, p + 4);
      indice.push(p + 2, p, p + 5, p + 5, p, p + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', atributo(pos, 3));
    g.setAttribute('normal', atributo(nor, 3));
    g.setAttribute('uv', atributo(uv, 2));
    g.setIndex(indice);
    partes.push(g);
  });
  return partes;
}

/** Junta pedaços soltos numa malha só: um desenho por ingrediente. */
class Lote {
  private dados: Record<string, number[]> = {};
  private indice: number[] = [];
  private total = 0;

  por(atributos: Record<string, number[]>, indice: number[]) {
    for (const [nome, v] of Object.entries(atributos))
      (this.dados[nome] ??= []).push(...v);
    this.indice.push(...indice.map((i) => i + this.total));
    this.total += atributos.position.length / 3;
  }

  fechar(tamanhos: Record<string, number>) {
    const g = new THREE.BufferGeometry();
    for (const [nome, v] of Object.entries(this.dados))
      g.setAttribute(nome, atributo(v, tamanhos[nome]));
    g.setIndex(this.indice);
    g.computeVertexNormals();
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    return g;
  }
}

// [pedaço da foto, x, z, giro, tamanho]
const QUEIJOS: [number, number, number, number, number][] = [
  [0, 0.12, 0.1, 0.4, 1.12],
  [2, -0.72, 0.12, 1.2, 1.1],
  [3, 0.74, -0.5, 0.2, 1.05],
  [7, 0.1, -0.86, 2.6, 1.1],
  [5, -0.58, -0.66, 0.9, 1],
  [4, -0.4, 0.86, 3.3, 1.05],
  [6, 0.42, 0.9, 5, 1.05],
  [10, 0.9, 0.42, 1.7, 1.15],
  [9, -1.04, -0.32, 4.1, 0.95],
  [11, -0.92, 0.7, 2.2, 0.9],
  [8, 0.52, -1.02, 0.6, 0.9],
  [1, -0.16, -0.36, 5.5, 0.95],
  [12, 1.12, -0.08, 2.9, 0.85],
];

export function criarQueijos() {
  const lote = new Lote();
  const r = sorteio(5);
  const aneis = 12;
  const n = 48;
  QUEIJOS.forEach(([foto, cx, cz, giro, tamanho]) => {
    const m = MOZZARELLA[foto];
    const demora = r();
    const cru = 0.2 + r() * 0.05;
    const d: Record<string, number[]> = {
      position: [],
      uv: [],
      aCru: [],
      aCentro: [],
      aPeca: [],
    };
    const indice: number[] = [];
    for (let j = 0; j <= aneis; j++) {
      const rho = j / aneis;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rm = m.r[i % n] * rho;
        d.uv.push(
          m.x + rm * Math.cos(a),
          1 - (m.y + rm * Math.sin(a) * FOTO_ASPECTO)
        );
        // Derretido, some por baixo da manta.
        const R = rm * FOTO * tamanho * 1.1;
        const x = R * Math.cos(a + giro);
        const z = R * Math.sin(a + giro);
        d.position.push(x, apoio(cx + x, cz + z) + 0.05, z);
        // Cru: um medalhão alto, de canto arredondado.
        const rc =
          cru *
          Math.min(1, rho * 1.35) *
          (1 + 0.07 * Math.sin(a * 3 + demora * 9));
        const lateral = clamp((rho - 0.74) / 0.26, 0, 1);
        d.aCru.push(
          rc * Math.cos(a + giro),
          apoio(cx, cz) +
            0.05 +
            0.085 * Math.sqrt(1 - lateral * lateral) +
            0.012 * ruido(rho * 5 + demora * 30, a),
          rc * Math.sin(a + giro)
        );
        d.aCentro.push(cx, cz, demora);
        d.aPeca.push(rho, foto);
        if (j < aneis && i < n) {
          const p = j * (n + 1) + i;
          indice.push(p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1);
        }
      }
    }
    lote.por(d, indice);
  });
  return lote.fechar({ position: 3, uv: 2, aCru: 3, aCentro: 3, aPeca: 2 });
}

// [folha da foto, x, z, giro, tamanho]
const MANJERICAO: [number, number, number, number, number][] = [
  [0, 0.16, 0.44, 0.5, 0.7],
  [1, 0.42, 0.2, 2.6, 0.62],
  [2, -0.62, -0.3, 2.0, 0.66],
  [1, -0.36, -0.12, 0.3, 0.55],
  [1, 0.42, -0.94, -0.5, 0.6],
];

export function criarFolhas() {
  const lote = new Lote();
  const r = sorteio(12);
  const nu = 18;
  const nv = 10;
  MANJERICAO.forEach(([foto, cx, cz, giro, tamanho]) => {
    const f = FOLHAS[foto];
    const eixo = [(f.b[0] - f.a[0]) * 1, (f.b[1] - f.a[1]) / FOTO_ASPECTO];
    const comprimento = Math.hypot(...eixo);
    const [ex, ey] = [eixo[0] / comprimento, eixo[1] / comprimento];
    const demora = r();
    const d: Record<string, number[]> = {
      position: [],
      uv: [],
      aCru: [],
      aCentro: [],
      aPeca: [],
    };
    const indice: number[] = [];
    const L = comprimento * FOTO * tamanho;
    for (let i = 0; i <= nu; i++) {
      for (let j = 0; j <= nv; j++) {
        const t = -0.02 + (i / nu) * 1.04;
        const s = (j / nv) * 2 - 1;
        const px = f.a[0] + ex * comprimento * t - ey * f.meia * s;
        const py =
          f.a[1] + (ey * comprimento * t + ex * f.meia * s) * FOTO_ASPECTO;
        d.uv.push(px, 1 - py);
        const lx = (t - 0.5) * L;
        const lz = s * f.meia * FOTO * tamanho;
        const x = lx * Math.cos(giro) - lz * Math.sin(giro);
        const z = lx * Math.sin(giro) + lz * Math.cos(giro);
        // Nervura funda, bordas para cima e pontas caídas.
        const vinco = 0.12 * tamanho * Math.abs(s) ** 1.3;
        const arco = 0.14 * L * (1 - (2 * t - 1) ** 2);
        const onda = 0.02 * Math.sin(t * 13 + demora * 9) * Math.abs(s);
        d.position.push(
          x,
          apoio(cx, cz) + 0.15 + vinco * 0.75 + arco * 0.7 + onda,
          z
        );
        d.aCru.push(
          x * 0.97,
          apoio(cx, cz) + 0.2 + vinco * 1.3 + arco + onda,
          z * 0.97
        );
        d.aCentro.push(cx, cz, demora);
        d.aPeca.push(Math.abs(s), 20 + foto);
        if (i < nu && j < nv) {
          const p = i * (nv + 1) + j;
          indice.push(p, p + 1, p + nv + 1, p + 1, p + nv + 2, p + nv + 1);
        }
      }
    }
    lote.por(d, indice);
  });
  return lote.fechar({ position: 3, uv: 2, aCru: 3, aCentro: 3, aPeca: 2 });
}

/** Pares de pontos, nas duas beiras do corte, de onde sai cada fio de queijo. */
export function pontosDosFios() {
  const r = sorteio(77);
  const fios: {
    p: THREE.Vector3;
    q: THREE.Vector3;
    grosso: number;
    fase: number;
  }[] = [];
  // Saem em tufos de poucos fios que se cruzam, como queijo puxado de verdade.
  CORTE.forEach((a) => {
    [0.26, 0.55, 0.83, 1.12].forEach((centro) => {
      const n = 2 + Math.floor(r() * 2.4);
      for (let i = 0; i < n; i++) {
        const ponta = (espalha: number) => {
          const raio = centro + (r() - 0.5) * espalha;
          const x = raio * Math.cos(a);
          const z = raio * Math.sin(a);
          return new THREE.Vector3(
            x,
            alturaManta(x, z, raio / raioMolho(a)) - 0.035,
            z
          );
        };
        fios.push({
          p: ponta(0.12),
          q: ponta(0.3),
          grosso: i === 0 ? 1.1 + r() * 0.5 : 0.25 + r() * 0.45,
          fase: r(),
        });
      }
    });
  });
  return fios;
}
