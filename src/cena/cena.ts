import * as THREE from 'three';
import { Ambiente, PALCO_FINAL } from './ambiente';
import { criarJorro, criarMozzarella, criarTomate, Fios } from './extras';
import {
  criarManta,
  criarPepperonis,
  criarFaces,
  criarFolhas,
  criarMassa,
  criarMolho,
  criarQueijos,
  RAIO,
} from './formas';
import {
  criarCorte,
  criarEstado,
  criarEstudio,
  criarFolhaMat,
  criarMassaMat,
  criarMioloMat,
  criarMolhoMat,
  criarMantaMat,
  criarPepperoniMat,
  criarQueijoMat,
  PASSO_ESPIRAL,
  type Texturas,
} from './materiais';

export type Modo = 'jornada' | 'final';
export type Camada = 'folhas' | 'pepperoni' | 'queijo' | 'molho' | 'massa';

interface Opcoes {
  canvas: HTMLCanvasElement;
  capitulos: HTMLElement[];
  etiquetas: { el: HTMLElement; camada: Camada }[];
  reduzido: boolean;
  raiz: HTMLElement;
}

const FOV = 26;
const DISTANCIA = 11;
const ALTURA = 2 * DISTANCIA * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const SOL = new THREE.Vector3(-3.2, 6, 3.4);
const ULTIMO = 5;

const { lerp, clamp, damp } = THREE.MathUtils;
const faixa = (v: number, a: number, b: number) =>
  clamp((v - a) / (b - a), 0, 1);
const suave = (v: number, a: number, b: number) => {
  const t = faixa(v, a, b);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const saida = (t: number) => 1 - (1 - t) ** 4;

/**
 * A pizza montada pelo scroll. Etapas (capítulos): 0 abertura e vista
 * explodida, 1 massa, 2 molho, 3 mozzarella e manjericão, 4 forno, 5 fatia.
 */
export class Cena {
  private renderer: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  private ambiente: Ambiente;
  private sol = new THREE.DirectionalLight('#fff1de', 2.6);
  private contraluz = new THREE.DirectionalLight('#ff9a4a', 2);
  private fogo = new THREE.PointLight('#ff6a1c', 0, 12, 1.6);

  private estado = criarEstado();
  private pizza = new THREE.Group();
  private fatia = new THREE.Group();
  private corteResto = criarCorte(0);
  private corteFatia = criarCorte(1);
  private soFatia: THREE.Object3D[] = [];
  private molhos: THREE.Object3D[] = [];
  private fios = new Fios();
  private jorro = criarJorro();
  private tomates = [criarTomate(), criarTomate(), criarTomate()];
  private bolas = [criarMozzarella(), criarMozzarella()];

  private modo: Modo = 'jornada';
  private visivel = false;
  private pronto = false;
  private quadro = 0;
  private ultimo = 0;
  private inicio = 0;
  private chegada = 0;
  private rolagem = window.scrollY;
  private ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  private medidas: { topo: number; altura: number }[] = [];
  private marcados: string[] = [];
  private largura = 1;
  private altura = 1;
  private lentos = 0;
  private dpr: number;
  private descartar: (() => void)[] = [];

  constructor(private op: Opcoes) {
    this.renderer = new THREE.WebGLRenderer({
      canvas: op.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    const estreito = window.innerWidth < 860;
    this.dpr = Math.min(window.devicePixelRatio, estreito ? 1.5 : 1.75);
    this.camera.position.z = DISTANCIA;

    const estudio = criarEstudio(this.renderer);
    this.cena.environment = estudio.texture;
    this.cena.environmentIntensity = 0.62;
    this.descartar.push(() => estudio.dispose());

    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(estreito ? 1024 : 2048, estreito ? 1024 : 2048);
    this.sol.shadow.radius = 4;
    this.sol.shadow.bias = -0.0008;
    this.sol.shadow.normalBias = 0.02;
    const s = this.sol.shadow.camera;
    [s.left, s.right, s.top, s.bottom, s.near, s.far] = [
      -2.6, 2.6, 2.6, -2.6, 1, 16,
    ];
    this.contraluz.position.set(3, 3, -6);

    this.ambiente = new Ambiente(estreito);
    this.pizza.add(this.fatia, this.fios.malha, this.ambiente.nuvem);
    this.cena.add(
      this.sol,
      this.sol.target,
      this.contraluz,
      this.fogo,
      this.pizza,
      this.jorro.malha,
      ...this.tomates,
      ...this.bolas,
      this.ambiente.grupo
    );
    this.tomates.forEach((t) => t.traverse((o) => (o.castShadow = false)));

    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      this.ponteiro.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.ponteiro.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const rolar = () => op.reduzido && this.agendar();
    const visibilidade = () => this.agendar();
    window.addEventListener('pointermove', mover, { passive: true });
    window.addEventListener('scroll', rolar, { passive: true });
    document.addEventListener('visibilitychange', visibilidade);
    this.descartar.push(() => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('scroll', rolar);
      document.removeEventListener('visibilitychange', visibilidade);
    });
  }

  async carregar() {
    const loader = new THREE.TextureLoader();
    const trazer = async (nome: string, repete = false) => {
      const t = await loader.loadAsync(`/texturas/${nome}.webp`);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      if (repete) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      this.descartar.push(() => t.dispose());
      return t;
    };
    const [borda, molho, foto, queijo, relevo, pepperoni] = await Promise.all([
      trazer('borda', true),
      trazer('molho', true),
      trazer('foto'),
      trazer('queijo'),
      trazer('queijo-relevo'),
      trazer('pepperoni'),
      this.ambiente.carregar(this.modo === 'final' ? [PALCO_FINAL] : [0, 1]),
    ]);
    relevo.colorSpace = THREE.NoColorSpace;
    this.montar({ borda, molho, foto, queijo, relevo, pepperoni });
    await this.renderer.compileAsync(this.cena, this.camera);
    this.pronto = true;
    this.inicio = performance.now();
    this.medir();
    this.rolagem = window.scrollY;
    this.desenhar(performance.now());
    this.agendar();
  }

  private montar(tex: Texturas) {
    const e = this.estado;
    const por = (
      grupo: THREE.Group,
      g: THREE.BufferGeometry,
      m: { material: THREE.Material; sombra: THREE.Material }
    ) => {
      const malha = new THREE.Mesh(g, m.material);
      malha.customDepthMaterial = m.sombra;
      malha.castShadow = true;
      malha.receiveShadow = true;
      malha.frustumCulled = false;
      grupo.add(malha);
      return malha;
    };
    const massa = criarMassa();
    const massaMat = criarMassaMat(e, tex);
    por(this.pizza, massa.resto, massaMat);
    por(this.fatia, massa.fatia, massaMat);
    const molho = criarMolho();
    const molhoMat = criarMolhoMat(e, tex);
    this.molhos.push(
      por(this.pizza, molho.resto, molhoMat),
      por(this.fatia, molho.fatia, molhoMat)
    );

    const manta = criarManta();
    const mantaMat = criarMantaMat(e, tex);
    this.molhos.push(
      por(this.pizza, manta.resto, mantaMat),
      por(this.fatia, manta.fatia, mantaMat)
    );

    const queijos = criarQueijos();
    const rodelas = criarPepperonis();
    const folhas = criarFolhas();
    por(this.pizza, queijos, criarQueijoMat(e, tex, this.corteResto));
    por(this.pizza, rodelas, criarPepperoniMat(e, tex, this.corteResto));
    por(this.pizza, folhas, criarFolhaMat(e, tex, this.corteResto));
    this.soFatia.push(
      por(this.fatia, queijos, criarQueijoMat(e, tex, this.corteFatia)),
      por(this.fatia, rodelas, criarPepperoniMat(e, tex, this.corteFatia)),
      por(this.fatia, folhas, criarFolhaMat(e, tex, this.corteFatia))
    );
    const miolo = criarMioloMat(e);
    for (const lado of ['fatia', 'resto'] as const) {
      for (const g of criarFaces(lado)) {
        const face = new THREE.Mesh(g, miolo);
        face.receiveShadow = true;
        (lado === 'fatia' ? this.fatia : this.pizza).add(face);
        this.soFatia.push(face);
      }
    }
  }

  definirModo(modo: Modo, visivel: boolean) {
    if (modo === 'final' && visivel && !(this.modo === 'final' && this.visivel))
      this.chegada = this.inicio ? (performance.now() - this.inicio) / 1000 : 0;
    this.modo = modo;
    this.visivel = visivel;
    this.medir();
    this.agendar();
  }

  medir() {
    const caixa = this.op.canvas.parentElement;
    if (!caixa) return;
    this.largura = caixa.clientWidth || 1;
    this.altura = caixa.clientHeight || 1;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.largura, this.altura, false);
    this.camera.aspect = this.largura / this.altura;
    this.camera.updateProjectionMatrix();
    this.ambiente.medir(this.largura, this.altura, this.dpr, FOV);
    this.medidas = this.op.capitulos.map((el) => ({
      topo: el.getBoundingClientRect().top + window.scrollY,
      altura: el.offsetHeight,
    }));
    this.agendar();
  }

  private agendar() {
    if (this.quadro || !this.pronto || !this.visivel || document.hidden) return;
    this.ultimo = 0;
    this.quadro = requestAnimationFrame(this.ciclo);
  }

  private ciclo = (agora: number) => {
    this.quadro = 0;
    if (!this.visivel || document.hidden) return;
    this.desenhar(agora);
    if (this.op.reduzido) return;
    this.quadro = requestAnimationFrame(this.ciclo);
  };

  private desenhar(agora: number) {
    const dt = this.ultimo
      ? Math.min((agora - this.ultimo) / 1000, 0.1)
      : 0.016;
    if (this.ultimo) this.ajustarQualidade(dt);
    this.ultimo = agora;

    const alvo = window.scrollY;
    // Longe demais (clique em âncora): acompanha direto em vez de atravessar tudo.
    if (this.op.reduzido || Math.abs(alvo - this.rolagem) > this.altura * 2.5)
      this.rolagem = alvo;
    else this.rolagem = damp(this.rolagem, alvo, 11, dt);
    const p = this.ponteiro;
    if (!this.op.reduzido) {
      p.sx = damp(p.sx, p.x, 4, dt);
      p.sy = damp(p.sy, p.y, 4, dt);
    }
    const tempo = this.op.reduzido ? 0 : (agora - this.inicio) / 1000;
    this.estado.uTempo.value = tempo;
    this.jorro.tempo.value = tempo;
    if (this.modo === 'final') this.posarFinal(tempo);
    else this.posarJornada(tempo);

    this.sol.target.position.copy(this.pizza.position);
    this.sol.position.copy(SOL).add(this.pizza.position);
    this.contraluz.color.copy(this.ambiente.luz);
    this.renderer.render(this.cena, this.camera);
  }

  /** Reduz a resolução se o aparelho não sustentar a taxa de quadros. */
  private ajustarQualidade(dt: number) {
    this.lentos = dt > 0.022 ? this.lentos + 1 : Math.max(0, this.lentos - 2);
    if (this.lentos <= 24 || this.dpr <= 0.8) return;
    this.dpr = Math.max(0.8, this.dpr * 0.8);
    this.lentos = 0;
    if (this.dpr < 1) this.sol.castShadow = false;
    this.medir();
  }

  /** entra: 0→1 enquanto o bloco sobe na tela. fica: 0→1 enquanto está preso. */
  private progresso(i: number) {
    const m = this.medidas[i];
    if (!m) return { entra: 0, fica: 0 };
    const vh = this.altura;
    const entra =
      i === 0 ? 1 : clamp((this.rolagem - (m.topo - vh)) / vh, 0, 1);
    const fica = clamp(
      (this.rolagem - m.topo) / Math.max(m.altura - vh, 1),
      0,
      1
    );
    if (this.op.reduzido) return { entra, fica: i === 0 || entra < 1 ? 0 : 1 };
    return { entra, fica };
  }

  private posarJornada(tempo: number) {
    const e = this.estado;
    const larguraMundo = ALTURA * this.camera.aspect;
    const estreito = this.largura < 860;
    const c = [0, 1, 2, 3, 4, 5].map((i) => this.progresso(i));
    const { sx, sy } = this.ponteiro;

    let atual = 0;
    while (atual < ULTIMO && c[atual + 1].entra >= 1) atual++;
    const proximo = Math.min(atual + 1, ULTIMO);
    const passa = proximo === atual ? 0 : c[proximo].entra;
    this.op.capitulos.forEach((el, i) => {
      const fica = c[i].fica.toFixed(3);
      if (this.marcados[i] === fica) return;
      this.marcados[i] = fica;
      el.style.setProperty('--fica', fica);
    });
    this.op.raiz.dataset.cena = String(passa > 0.5 ? proximo : atual);

    const heroi = c[0].fica;
    const desmonta = c[1].entra;
    const [f1, f2, f3, f4, f5] = [
      c[1].fica,
      c[2].fica,
      c[3].fica,
      c[4].fica,
      c[5].fica,
    ];
    const antes = desmonta < 1;

    // Abertura: as camadas se separam; depois tudo sobe e a massa volta a ser bola.
    const explode = suave(heroi, 0.08, 0.7);
    const some = suave(desmonta, 0.05, 0.75);
    const forno = suave(f4, 0.12, 0.86);
    e.uSolta.value = antes ? explode + some * 5 : 0;
    e.uAssa.value = antes ? 1 - suave(desmonta, 0.1, 0.7) : forno;
    e.uAbre.value = antes
      ? 1 - suave(desmonta, 0.2, 0.95)
      : suave(f1, 0.16, 0.74);
    e.uMolho.value = antes ? 1 : suave(f2, 0.1, 0.84);
    e.uQueijo.value = antes ? 1 : faixa(f3, 0.02, 0.42);
    e.uPepperoni.value = antes ? 1 : faixa(f3, 0.34, 0.78);
    e.uFolhas.value = antes ? 1 : faixa(f3, 0.7, 0.96);
    this.molhos.forEach((m) => (m.visible = antes || f2 > 0.1));

    // Fatia: sai para o lado e para cima, puxando queijo.
    const puxa = suave(f5, 0.1, 0.8);
    this.separarFatia(puxa, tempo);

    // Enquadramento
    const base = estreito
      ? Math.min(1.04, larguraMundo / 3.35)
      : Math.min(1.16, larguraMundo / 8.4);
    const yCentro = estreito ? -ALTURA * 0.025 : -0.05;
    const giroInicial = this.op.reduzido ? 0 : 1 - saida(faixa(tempo, 0, 2.4));
    const noHeroi = 1 - suave(desmonta, 0, 0.9);
    const x =
      lerp(
        estreito ? 0 : larguraMundo * 0.045,
        estreito ? 0 : larguraMundo * 0.2,
        noHeroi
      ) -
      puxa * (estreito ? 0.25 : 0.35);
    const y =
      yCentro +
      noHeroi *
        lerp(
          estreito ? 0.62 + ALTURA * 0.075 : 0,
          estreito ? -0.35 : -0.95,
          explode
        ) +
      Math.sin(tempo * 0.8) * 0.035;
    const bola = 1 - e.uAbre.value;
    const escala =
      base *
      lerp(1, estreito ? 0.94 : 1.12, noHeroi * (1 - explode)) *
      lerp(1, 0.86, noHeroi * explode) *
      (1 - giroInicial * 0.3) *
      lerp(1, 1.12, bola) *
      lerp(1, 1.06, forno * (1 - c[5].entra));

    // Inclinação: deitada mostra a altura, em pé mostra o recheio.
    const inclinaHeroi = lerp(0.98, 0.36, explode);
    let inclina = lerp(inclinaHeroi, 0.42, suave(desmonta, 0, 0.9));
    inclina = lerp(inclina, 0.95, suave(f1, 0.3, 0.9));
    inclina = lerp(inclina, 0.72, c[3].entra * (1 - suave(f3, 0.55, 0.95)));
    inclina = lerp(inclina, 0.5, suave(c[4].entra, 0, 1));
    inclina = lerp(inclina, 0.84, suave(c[5].entra, 0, 1));

    const total = this.rolagem / this.altura;
    const giroLivre = -0.5 + tempo * 0.1 + total * 0.35;
    // Na fatia o corte precisa parar virado para quem olha.
    const voltaInteira =
      Math.round((giroLivre + 0.62) / (Math.PI * 2)) * Math.PI * 2;
    const giro = lerp(giroLivre, voltaInteira - 0.62, suave(c[5].entra, 0, 1));

    this.pizza.scale.setScalar(escala);
    this.pizza.position.set(x, y - giroInicial * 1.6, 0);
    this.pizza.rotation.set(
      inclina + sy * 0.09,
      giro + sx * 0.18 + giroInicial * -5 - suave(f1, 0.16, 0.74) * Math.PI * 2,
      sx * -0.04
    );
    this.pizza.updateMatrixWorld();

    this.posarMateria(estreito, larguraMundo, c, tempo);
    this.posarJorro(f2, antes);

    const calor = c[4].entra * (1 - c[5].entra);
    this.fogo.intensity =
      calor * (22 + 7 * Math.sin(tempo * 11) * Math.sin(tempo * 7.3));
    this.fogo.position.set(x + 0.6, y + 0.9, -2.6);
    this.contraluz.intensity = lerp(1.7, 4.2, calor);
    this.sol.intensity = lerp(2.6, 1.7, calor);
    const quente = antes
      ? (1 - explode) * (1 - desmonta)
      : Math.max(forno, c[5].entra);
    this.ambiente.posar({
      de: atual,
      para: proximo,
      passa,
      fica: c[atual].fica,
      tempo,
      rolagem: this.op.reduzido ? 0 : total,
      calor: Math.max(
        c[4].entra * (0.55 + 0.45 * Math.sin(faixa(f4, 0, 1) * Math.PI)),
        0
      ),
      vapor: quente * 0.3,
      sopro: f1 > 0 && f1 < 1 && c[2].entra === 0 ? faixa(f1, 0.18, 0.95) : 0,
      ponteiro: this.ponteiro,
      sombra: this.naTela(this.pizza.position.x, this.pizza.position.y - 0.62),
    });
    this.ambiente.fumaca.position.set(x, y + 1.15, 0.6);
    this.posicionarEtiquetas(
      antes ? faixa(explode, 0.75, 1) * (1 - faixa(desmonta, 0, 0.12)) : 0,
      estreito
    );
  }

  private naTela(x: number, y: number) {
    return { x: 0.5 + x / (ALTURA * this.camera.aspect), y: 0.5 + y / ALTURA };
  }

  private separarFatia(puxa: number, tempo: number) {
    const aberta = puxa > 0.0005;
    this.corteResto.value.z = aberta ? -1 : 0;
    this.soFatia.forEach((o) => (o.visible = aberta));
    this.fios.malha.visible = aberta;
    this.fatia.position.set(puxa * 0.82, puxa * 0.62, 0);
    this.fatia.rotation.set(0, 0, puxa * 0.3);
    this.fatia.updateMatrix();
    if (!aberta) return;
    const chao = new THREE.Vector3(0, -1, 0).applyQuaternion(
      this.pizza.quaternion.clone().invert()
    );
    this.fios.posar(this.fatia.matrix, chao, tempo);
  }

  /** Tomates e mozzarella inteiros, em volta da pizza na etapa de cada um. */
  private posarMateria(
    estreito: boolean,
    larguraMundo: number,
    c: { entra: number; fica: number }[],
    tempo: number
  ) {
    const lado = estreito
      ? larguraMundo * 0.4
      : Math.min(larguraMundo * 0.27, 2.75);
    const por = (
      o: THREE.Object3D,
      i: number,
      etapa: number,
      [x, y, z, tamanho, fase]: number[]
    ) => {
      const chega = c[etapa].entra;
      const vai = etapa < ULTIMO ? c[etapa + 1].entra : 0;
      o.visible = chega > 0 && vai < 1;
      if (!o.visible) return;
      const f = c[etapa].fica;
      // Sobem junto com a cor de fundo, cada um no seu ritmo.
      o.position.set(
        x * lado,
        y * (estreito ? 0.8 : 1) -
          (1 - chega) * (ALTURA + z) +
          vai * (ALTURA + 1 + z) +
          (f - 0.5) * (0.5 + z * 0.25) +
          Math.sin(tempo * 0.7 + fase) * 0.06,
        z
      );
      o.rotation.set(
        fase + tempo * 0.12 + f * 1.4,
        fase * 2 + tempo * 0.16,
        fase * 0.7 + f * 0.8 * (i % 2 ? -1 : 1)
      );
      o.scale.setScalar(tamanho * (estreito ? 0.72 : 1));
    };
    const tomates = [
      [-0.92, 1.42, -0.6, 0.82, 0.4],
      [0.62, -1.85, 0.9, 1, 2.1],
      [0.88, 1.5, -1.6, 0.72, 4.2],
    ];
    this.tomates.forEach((t, i) => por(t, i, 2, tomates[i]));
    const bolas = [
      [0.98, 1.35, -0.8, 0.9, 1.1],
      [-0.6, -1.95, 0.7, 0.9, 3.4],
    ];
    this.bolas.forEach((b, i) => por(b, i, 3, bolas[i]));
  }

  private posarJorro(f2: number, antes: boolean) {
    const m = this.jorro.malha;
    const anda = this.estado.uMolho.value;
    m.visible = !antes && f2 > 0.02 && f2 < 0.9;
    if (!m.visible) return;
    // Ponta da espiral, no espaço da pizza (mesma conta do shader do molho).
    const ordem = (anda * 1.42) / PASSO_ESPIRAL;
    const volta = Math.max(ordem - 1, 0);
    const a = volta * Math.PI * 2;
    const r = Math.min(volta * PASSO_ESPIRAL, 0.93) * (RAIO - 0.36) * 0.93;
    const p = new THREE.Vector3(r * Math.cos(a), 0.1, r * Math.sin(a));
    this.pizza.localToWorld(p);
    const some = suave(f2, 0.8, 0.9);
    const chega = suave(f2, 0.02, 0.1);
    m.position.set(p.x, p.y + (1 - chega) * 4.5, p.z);
    m.scale.set(1 - some * 0.9, 1, 1 - some * 0.9);
    if (some > 0) m.position.y += some * 5;
  }

  private posarFinal(tempo: number) {
    const e = this.estado;
    e.uSolta.value = 0;
    e.uAssa.value =
      e.uAbre.value =
      e.uMolho.value =
      e.uQueijo.value =
      e.uPepperoni.value =
      e.uFolhas.value =
        1;
    this.molhos.forEach((m) => (m.visible = true));
    this.separarFatia(0, tempo);
    [...this.tomates, ...this.bolas, this.jorro.malha].forEach(
      (o) => (o.visible = false)
    );
    const larguraMundo = ALTURA * this.camera.aspect;
    const estreito = this.largura < 860;
    const falta = this.op.reduzido
      ? 0
      : 1 - saida(faixa(tempo - this.chegada, 0, 2));
    const { sx, sy } = this.ponteiro;
    this.pizza.scale.setScalar(
      (estreito
        ? Math.min(1.02, larguraMundo / 3.5)
        : Math.min(1.12, larguraMundo / 7.4)) *
        (1 - falta * 0.3)
    );
    this.pizza.position.set(
      0,
      (estreito ? 0.1 : -0.25) + Math.sin(tempo * 0.8) * 0.04 - falta * 2,
      0
    );
    this.pizza.rotation.set(
      0.86 + sy * 0.12,
      tempo * 0.16 + sx * 0.3 - falta * 4,
      sx * -0.05
    );
    this.fogo.intensity = 14 + 5 * Math.sin(tempo * 11) * Math.sin(tempo * 7.3);
    this.fogo.position.set(0.6, 0.9, -2.6);
    this.contraluz.intensity = 3.4;
    this.sol.intensity = 2.2;
    this.ambiente.posar({
      de: PALCO_FINAL,
      para: PALCO_FINAL,
      passa: 0,
      fica: 0,
      tempo,
      rolagem: 0,
      calor: 0.6,
      vapor: 0.3 * (1 - falta),
      sopro: 0,
      ponteiro: this.ponteiro,
      sombra: this.naTela(0, this.pizza.position.y - 0.6),
    });
    this.ambiente.fumaca.position.set(0, this.pizza.position.y + 1.15, 0.6);
  }

  /** Nomes das camadas na vista explodida. */
  private posicionarEtiquetas(mostra: number, estreito: boolean) {
    const alturas: Record<Camada, number> = {
      folhas: 2.5,
      pepperoni: 1.95,
      queijo: 1.3,
      molho: 0.72,
      massa: 0.12,
    };
    const v = new THREE.Vector3();
    const centro = new THREE.Vector3();
    for (const { el, camada } of this.op.etiquetas) {
      el.style.opacity = mostra.toFixed(2);
      if (!mostra) continue;
      centro.set(0, alturas[camada], 0);
      this.pizza.localToWorld(centro);
      const raio =
        (camada === 'massa' ? RAIO : camada === 'folhas' ? 1 : 1.3) *
        this.pizza.scale.x;
      v.set(
        centro.x - raio * (estreito ? 0.5 : 0.98),
        centro.y,
        centro.z
      ).project(this.camera);
      const px = ((v.x + 1) / 2) * this.largura;
      const py = ((1 - v.y) / 2) * this.altura;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
    }
  }

  destruir() {
    cancelAnimationFrame(this.quadro);
    this.visivel = false;
    this.pronto = false;
    this.descartar.forEach((d) => d());
    this.ambiente.destruir();
    this.cena.traverse((o) => {
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    });
    this.renderer.dispose();
  }
}
