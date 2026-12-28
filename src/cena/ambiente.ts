import * as THREE from 'three';

/** Fundo de cada etapa: cor, foto que dá textura a ela e força da sombra da pizza. */
interface Palco {
  cor: string;
  foto: 'sala' | 'mesa' | 'forno';
  /** 0: a foto só marca a cor. 1: a foto aparece como ela é. */
  real: number;
  sombra: number;
  fogo: number;
  luz: string;
}

const PALCOS: Palco[] = [
  {
    cor: '#1a0e08',
    foto: 'sala',
    real: 1,
    sombra: 0.5,
    fogo: 0.35,
    luz: '#ff9a4a',
  },
  {
    cor: '#d8b98a',
    foto: 'mesa',
    real: 0,
    sombra: 0.55,
    fogo: 0,
    luz: '#fff0d6',
  },
  {
    cor: '#a5120f',
    foto: 'mesa',
    real: 0,
    sombra: 0.6,
    fogo: 0,
    luz: '#ffb09a',
  },
  {
    cor: '#24492a',
    foto: 'mesa',
    real: 0,
    sombra: 0.6,
    fogo: 0,
    luz: '#e4ffd0',
  },
  {
    cor: '#0d0503',
    foto: 'forno',
    real: 1,
    sombra: 0.2,
    fogo: 1,
    luz: '#ff7a24',
  },
  {
    cor: '#1a0e08',
    foto: 'sala',
    real: 1,
    sombra: 0.5,
    fogo: 0.35,
    luz: '#ff9a4a',
  },
];
/** Índice do fundo usado na chamada final. */
export const PALCO_FINAL = 4;
const FOTOS = ['sala', 'mesa', 'forno'] as const;

export const RUIDO = `
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for(int i=0;i<4;i++){ v += a*vn(p); p = p*2.03 + 17.; a *= .5; } return v; }
`;

const FUNDO = `
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec3 uCorA, uCorB, uParA, uParB, uSombra;
uniform vec2 uPonteiro;
uniform float uPassa, uTempo, uAspecto, uZoom, uBrasa, uCalor;
${RUIDO}

vec3 palco(sampler2D t, vec3 cor, vec3 par, vec2 uv, float zoom) {
  vec2 q = uv - .5;
  float af = par.x > .5 ? 1.9 : 2.2;
  if (uAspecto > af) q.y *= af / uAspecto; else q.x *= uAspecto / af;
  // O calor treme a imagem de baixo para cima.
  vec2 tremor = vec2(vn(uv * vec2(9., 5.) - vec2(0., uTempo * 1.4)) - .5, vn(uv * vec2(7., 6.) - vec2(3., uTempo * 1.7)) - .5);
  q = q / zoom + .5 + uPonteiro * vec2(.01, -.008) + tremor * .012 * par.y;
  vec3 f = texture2D(t, q, par.x > .5 ? .6 : 0.).rgb;
  vec2 p = (uv - .5) * vec2(uAspecto, 1.);
  // Fundo de cor: a foto da bancada vira relevo de farinha sobre a cor.
  float lum = dot(f, vec3(.3, .6, .1));
  vec3 chapado = cor * (.62 + .75 * smoothstep(1.25, .0, length(p - vec2(0., .12)))) * (.86 + .5 * lum) + lum * lum * .05;
  float tremula = 1. + par.y * .22 * (vn(vec2(uTempo * 5.3, 1.)) - .5);
  vec3 real = f * mix(.52, .95, par.y) * tremula + cor * .35;
  vec3 c = mix(chapado, real, par.x);
  // Dentro do forno: chão escuro e um clarão que pulsa atrás da pizza.
  if (par.y > .5) {
    c *= mix(.42, 1., smoothstep(.0, .5, uv.y)) * mix(.16, 1., smoothstep(1., .62, uv.y));
    c += vec3(.62, .13, .015) * exp(-dot(p, p) * 3.2) * uCalor * (.75 + .5 * vn(vec2(uTempo * 3.7, 8.)));
    // Tela em pé: a luz fica na altura da pizza e sobra escuro para o texto.
    c *= 1. - .78 * smoothstep(1., .6, uAspecto) * smoothstep(.12, .3, abs(uv.y - .54));
  }
  return c;
}

void main() {
  vec2 uv = vUv;
  // A etapa seguinte sobe com a borda ondulada, como molho empurrado pela concha.
  float onda = (vn(vec2(uv.x * uAspecto * 1.6 + 3., uTempo * .15)) - .5) * .11 + (vn(vec2(uv.x * uAspecto * 5., uTempo * .3)) - .5) * .025;
  float d = uPassa * (1. + .0) - uv.y + onda * sin(uPassa * 3.14159);
  float px = fwidth(d);
  float m = uPassa <= 0. ? 0. : uPassa >= 1. ? 1. : smoothstep(-px, px, d);
  vec3 c = vec3(0.);
  if (m < 1.) c += palco(uA, uCorA, uParA, uv, uZoom) * (1. - m);
  if (m > 0.) c += palco(uB, uCorB, uParB, uv, 1.04) * m;
  if (uPassa > 0. && uPassa < 1.) {
    // Espessura da borda: sombra acima, brilho na quina.
    c *= 1. - .35 * smoothstep(.05, 0., -d) * step(d, 0.);
    c += mix(vec3(.10), vec3(1.6, .5, .08), uBrasa) * exp(-abs(d - .004) * mix(210., 60., uBrasa)) * (.4 + uBrasa);
  }
  // Sombra da pizza no fundo.
  vec2 s = (uv - uSombra.xy) * vec2(uAspecto, 1.);
  c *= 1. - .62 * uSombra.z * exp(-dot(s * vec2(1., 1.7), s * vec2(1., 1.7)) * 5.5);
  c *= mix(.6, 1., smoothstep(1.25, .35, length((uv - .5) * vec2(1.15, 1.05))));
  c += (h21(gl_FragCoord.xy + fract(uTempo) * 61.) - .5) * .012;
  gl_FragColor = vec4(max(c, 0.), 1.);
  #include <colorspace_fragment>
}`;

const vazio = () => {
  const t = new THREE.DataTexture(new Uint8Array([30, 20, 15, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
};

/** Tudo o que envolve a pizza: fundo, brasas, farinha e vapor. */
export class Ambiente {
  readonly grupo = new THREE.Group();
  readonly luz = new THREE.Color(PALCOS[0].luz);
  private fotos = new Map<string, THREE.Texture>(
    FOTOS.map((f) => [f, vazio()])
  );
  private brasas: THREE.ShaderMaterial;
  private vapor: THREE.ShaderMaterial;
  private farinha: THREE.ShaderMaterial;
  readonly nuvem: THREE.Points;
  readonly fumaca: THREE.Mesh;
  private vivo = true;
  private u = {
    uA: { value: null as THREE.Texture | null },
    uB: { value: null as THREE.Texture | null },
    uCorA: { value: new THREE.Color() },
    uCorB: { value: new THREE.Color() },
    uParA: { value: new THREE.Vector3() },
    uParB: { value: new THREE.Vector3() },
    uSombra: { value: new THREE.Vector3() },
    uPonteiro: { value: new THREE.Vector2() },
    uPassa: { value: 0 },
    uTempo: { value: 0 },
    uAspecto: { value: 1 },
    uZoom: { value: 1 },
    uBrasa: { value: 0 },
    uCalor: { value: 0 },
  };
  private pixels = { value: 1 };

  constructor(estreito: boolean) {
    const tela =
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }';
    const fundo = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        vertexShader: tela,
        fragmentShader: FUNDO,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      })
    );
    fundo.renderOrder = -10;
    fundo.frustumCulled = false;

    const pontos = (n: number, material: THREE.ShaderMaterial) => {
      const pos = new Float32Array(n * 3).map(Math.random);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const dado = new Float32Array(n * 2).map(Math.random);
      g.setAttribute('aDado', new THREE.BufferAttribute(dado, 2));
      const p = new THREE.Points(g, material);
      p.frustumCulled = false;
      p.renderOrder = 6;
      return p;
    };

    this.brasas = new THREE.ShaderMaterial({
      uniforms: {
        uTempo: this.u.uTempo,
        uPixels: this.pixels,
        uForca: { value: 0 },
        uRolagem: { value: 0 },
      },
      vertexShader: `
        attribute vec2 aDado; uniform float uTempo, uPixels, uRolagem; varying vec2 vD;
        void main(){
          vec3 p = (position - .5) * vec3(11., 0., 5.) + vec3(0., 0., .5);
          float s = aDado.x * 6.283;
          float y = fract(position.y + uTempo * (.05 + aDado.y * .11) + uRolagem * .35);
          p.y = y * 7. - 3.5;
          p.x += sin(uTempo * .7 + s + y * 5.) * .35 * (.4 + y);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vD = vec2((.55 + .45 * sin(uTempo * (3. + aDado.x * 5.) + s)) * smoothstep(0., .12, y) * smoothstep(1., .45, y), aDado.y);
          gl_PointSize = clamp((.012 + aDado.y * aDado.y * .05) * uPixels / -mv.z, 1.5, 46.);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform float uForca; varying vec2 vD;
        void main(){
          float r = length(gl_PointCoord - .5) * 2.;
          gl_FragColor = vec4(mix(vec3(1., .33, .06), vec3(1., .8, .4), smoothstep(.55, 0., r)), exp(-r * r * 3.4) * vD.x * uForca);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });

    this.farinha = new THREE.ShaderMaterial({
      uniforms: { uPixels: this.pixels, uSopro: { value: 0 } },
      vertexShader: `
        attribute vec2 aDado; uniform float uPixels, uSopro; varying float vA;
        void main(){
          float a = position.x * 6.283;
          float p = clamp(uSopro * (1.1 + aDado.x * .5) - aDado.x * .25, 0., 1.);
          float e = 1. - pow(1. - p, 3.);
          float r = .5 + e * (1. + position.y * 2.3);
          vec3 q = vec3(cos(a) * r, .1 + e * (.15 + aDado.y * 1.3) - p * p * .9, sin(a) * r);
          vec4 mv = modelViewMatrix * vec4(q, 1.);
          float grande = step(.86, position.z);
          vA = smoothstep(0., .06, p) * (1. - smoothstep(.35, 1., p)) * mix(.9, .13, grande);
          gl_PointSize = clamp(mix(.02 + aDado.y * .03, .5 + aDado.y * .9, grande) * uPixels / -mv.z, 1.5, 240.);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying float vA;
        void main(){
          float r = length(gl_PointCoord - .5) * 2.;
          gl_FragColor = vec4(1., .97, .9, smoothstep(1., .1, r) * vA);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    this.nuvem = pontos(estreito ? 260 : 620, this.farinha);

    this.vapor = new THREE.ShaderMaterial({
      uniforms: { uTempo: this.u.uTempo, uForca: { value: 0 } },
      vertexShader:
        'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `
        varying vec2 vUv; uniform float uTempo, uForca; ${RUIDO}
        void main(){
          vec2 p = vUv;
          p.x += (fbm(vec2(p.x * 2., p.y * 1.7 - uTempo * .16)) - .5) * .5 * p.y;
          float n = fbm(vec2(p.x * 5.5, p.y * 2.1 - uTempo * .26));
          float fio = smoothstep(.42, .78, n) * smoothstep(0., .22, vUv.y) * smoothstep(1., .35, vUv.y) * smoothstep(.0, .3, vUv.x) * smoothstep(1., .7, vUv.x);
          gl_FragColor = vec4(vec3(1., .93, .84), fio * uForca);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    this.fumaca = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.2), this.vapor);
    this.fumaca.renderOrder = 7;

    this.grupo.add(
      fundo,
      pontos(estreito ? 50 : 120, this.brasas),
      this.fumaca
    );
  }

  /** Carrega primeiro as fotos das etapas pedidas e as demais em seguida. */
  async carregar(primeiras: number[]) {
    const loader = new THREE.TextureLoader();
    const trazer = async (nome: string) => {
      const t = await loader.loadAsync(`/ambiente/${nome}.webp`);
      if (!this.vivo) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      this.fotos.get(nome)?.dispose();
      this.fotos.set(nome, t);
    };
    const antes = [...new Set(primeiras.map((i) => PALCOS[i].foto))];
    await Promise.all(antes.map(trazer));
    void Promise.allSettled(
      FOTOS.filter((f) => !antes.includes(f)).map(trazer)
    );
  }

  medir(largura: number, altura: number, dpr: number, fov: number) {
    this.u.uAspecto.value = largura / altura;
    this.pixels.value =
      (altura * dpr) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  }

  posar(o: {
    de: number;
    para: number;
    passa: number;
    fica: number;
    tempo: number;
    rolagem: number;
    calor: number;
    vapor: number;
    sopro: number;
    ponteiro: { sx: number; sy: number };
    sombra: { x: number; y: number };
  }) {
    const u = this.u;
    const [a, b] = [PALCOS[o.de], PALCOS[o.para]];
    u.uA.value = this.fotos.get(a.foto)!;
    u.uB.value = this.fotos.get(b.foto)!;
    u.uCorA.value.set(a.cor);
    u.uCorB.value.set(b.cor);
    u.uParA.value.set(a.real, a.fogo, 0);
    u.uParB.value.set(b.real, b.fogo, 0);
    u.uPassa.value = o.passa;
    u.uBrasa.value = Math.max(b.fogo, 0);
    u.uZoom.value = 1.04 + o.fica * 0.1;
    u.uTempo.value = o.tempo;
    u.uCalor.value = o.calor;
    u.uPonteiro.value.set(o.ponteiro.sx, o.ponteiro.sy);
    const t = THREE.MathUtils.smoothstep(o.passa, 0.2, 0.8);
    u.uSombra.value.set(
      o.sombra.x,
      o.sombra.y,
      THREE.MathUtils.lerp(a.sombra, b.sombra, t)
    );
    this.luz.set(a.luz).lerp(new THREE.Color(b.luz), t);
    this.brasas.uniforms.uForca.value = THREE.MathUtils.lerp(a.fogo, b.fogo, t);
    this.brasas.uniforms.uRolagem.value = o.rolagem;
    this.vapor.uniforms.uForca.value = o.vapor;
    this.fumaca.visible = o.vapor > 0.01;
    this.farinha.uniforms.uSopro.value = o.sopro;
    this.nuvem.visible = o.sopro > 0 && o.sopro < 1;
  }

  destruir() {
    this.vivo = false;
    this.fotos.forEach((t) => t.dispose());
  }
}
