import * as THREE from 'three';
import { CORTE } from './formas';
import { RUIDO } from './ambiente';

/** Estúdio virtual quente: é o que aparece nos reflexos do molho e do queijo. */
export function criarEstudio(renderer: THREE.WebGLRenderer) {
  const estudio = new THREE.Scene();
  estudio.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader:
          'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader:
          'varying vec3 v; void main(){ float t = v.y*.5+.5; gl_FragColor = vec4(mix(vec3(.07,.045,.03), vec3(.42,.38,.34), t*t), 1.); }',
      })
    )
  );
  const painel = (
    w: number,
    h: number,
    pos: [number, number, number],
    forca: number,
    cor: string
  ) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        uniforms: { c: { value: new THREE.Color(cor).multiplyScalar(forca) } },
        vertexShader:
          'varying vec2 v; void main(){ v = uv*2.-1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader:
          'varying vec2 v; uniform vec3 c; void main(){ vec2 e = 1. - smoothstep(.35, 1., abs(v)); gl_FragColor = vec4(c * e.x * e.y, 1.); }',
      })
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    estudio.add(m);
  };
  painel(9, 7, [-7, 9, 4], 12, '#fff1df');
  painel(3, 12, [11, 4, 2], 9, '#ffd9ae');
  painel(12, 3, [0, 7, -10], 12, '#ffe6c8');
  painel(8, 4, [3, -6, 8], 1.6, '#ff8a3c');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(estudio, 0.02, 0.1, 100);
  pmrem.dispose();
  estudio.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.geometry.dispose();
    (o.material as THREE.Material).dispose();
  });
  return alvo;
}

/** Estado da pizza, dividido por todos os materiais. */
export const criarEstado = () => ({
  /** 0 bola, 1 disco aberto. */
  uAbre: { value: 1 },
  /** 0 crua, 1 assada. */
  uAssa: { value: 1 },
  /** Quanto da espiral de molho já foi espalhada. */
  uMolho: { value: 1 },
  /** Queda dos ingredientes: 0 no alto, 1 pousados. */
  uQueijo: { value: 1 },
  uFolhas: { value: 1 },
  /** Vista explodida: distância entre as camadas. */
  uSolta: { value: 0 },
  uTempo: { value: 0 },
  uBrasa: { value: 0 },
});
export type Estado = ReturnType<typeof criarEstado>;

export interface Texturas {
  borda: THREE.Texture;
  molho: THREE.Texture;
  foto: THREE.Texture;
}

interface Traje {
  vertice: string;
  posicao: string;
  normal?: string;
  recorte?: string;
  cor?: string;
  rugosidade?: string;
  relevo?: string;
  extra?: Record<string, THREE.IUniform>;
}

const DECLARA = `
uniform float uAbre, uAssa, uMolho, uQueijo, uFolhas, uSolta, uTempo, uBrasa;
varying vec2 vMapa; varying vec3 vP; varying vec3 vI;
`;

/** Aplica deformação, cor e recorte da pizza a um material do three. */
function vestir(m: THREE.Material, estado: Estado, t: Traje) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, estado, t.extra);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n${DECLARA}\n${t.vertice}`
      )
      .replace('#include <begin_vertex>', `vec3 transformed; { ${t.posicao} }`);
    if (t.normal)
      s.vertexShader = s.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `vec3 objectNormal; { ${t.normal} }`
      );
    const uniformes = Object.keys(t.extra ?? {})
      .map((n) => `uniform ${n === 'uCorte' ? 'vec3' : 'sampler2D'} ${n};`)
      .join('\n');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\n${DECLARA}\n${uniformes}\n${RUIDO}`
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>\n${t.recorte ?? ''}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\n${t.cor ?? ''}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>\n${t.rugosidade ?? ''}`
      )
      .replace(
        '#include <normal_fragment_maps>',
        t.relevo
          ? `{ float alt = 0.; ${t.relevo}
              vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
              vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
              float det = dot(dx, r1);
              vec3 g = (det < 0. ? -1. : 1.) * (dFdx(alt) * r1 + dFdy(alt) * r2) / max(abs(det), 1e-8);
              float gl = length(g); g *= min(1., .9 / max(gl, 1e-5)) * smoothstep(.05, .4, dot(normal, normalize(vViewPosition)));
              normal = normalize(normal - g); }`
          : ''
      )
      // Em ângulo rasante o brilho espelha o fundo e risca a silhueta.
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
         { float frente = smoothstep(.0, .35, dot(normal, normalize(vViewPosition)));
           material.specularF90 *= frente;
           #ifdef USE_CLEARCOAT
             material.clearcoat *= frente;
           #endif
         }`
      );
  };
  m.customProgramCacheKey = () => t.posicao + (t.recorte ?? '') + (t.cor ?? '');
  return m;
}

/** Material visível e o de sombra, com a mesma deformação. */
function par(m: THREE.MeshPhysicalMaterial, estado: Estado, t: Traje) {
  vestir(m, estado, t);
  const sombra = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
  });
  vestir(sombra, estado, {
    ...t,
    normal: undefined,
    cor: '',
    rugosidade: '',
    relevo: '',
  });
  return { material: m, sombra };
}

export function criarMassaMat(estado: Estado, tex: Texturas) {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.82,
    sheen: 0.25,
    sheenRoughness: 0.6,
    sheenColor: '#fff0d8',
  });
  const mistura = `
    float s = uv.y;
    // A borda chega atrasada: a massa estica do centro para fora.
    float t = smoothstep(0., 1., clamp(uAbre * 1.35 - .35 * smoothstep(.2, .75, s), 0., 1.));`;
  return par(m, estado, {
    vertice: 'attribute vec3 aCrua, aCruaN, aBola, aBolaN;',
    posicao: `${mistura}
      vec3 disco = mix(aCrua, position, uAssa);
      transformed = mix(aBola, disco, t);
      transformed.y += sin(t * 3.14159) * .16 * (1. - smoothstep(.1, .8, s));
      vMapa = uv; vP = transformed; vI = position;`,
    normal: `${mistura}
      objectNormal = normalize(mix(aBolaN, normalize(mix(aCruaN, normal, uAssa)), t));`,
    extra: { tBorda: { value: tex.borda } },
    cor: `
      float s = vMapa.y;
      float v = s < .36 ? 0. : s < .70 ? (s - .36) / .34 : s < .86 ? 1. - (s - .70) / .16 * .8 : .2;
      vec3 foto = texture2D(tBorda, vec2(vMapa.x, 1. - mix(.05, .97, v))).rgb;
      float mancha = fbm(vI.xz * 3.1 + 4.);
      vec3 crua = mix(vec3(.86, .70, .46), vec3(.96, .86, .66), smoothstep(.25, .7, mancha));
      crua = mix(crua, vec3(.96, .92, .84), smoothstep(.56, .7, fbm(vI.xz * 9. + 40.)) * .7);
      // Por baixo: marcas da pedra do forno.
      vec3 fundo = mix(vec3(.62, .42, .22), vec3(.10, .05, .025), smoothstep(.55, .72, fbm(vI.xz * 5.)));
      foto = mix(foto, fundo, smoothstep(.80, .88, s));
      // Sob o molho: miolo claro, pouco dourado.
      foto = mix(crua * vec3(.88, .72, .5), foto, smoothstep(.33, .42, s));
      foto = pow(foto, vec3(1.12)) * vec3(1.08, .98, .86);
      // Doura primeiro o claro; as manchas escuras aparecem por último.
      float l = dot(foto, vec3(.3, .6, .1));
      float q = clamp(uAssa * 1.7 - (1. - smoothstep(.03, .3, l)) * .7, 0., 1.);
      diffuseColor.rgb = mix(crua, foto, q);
      diffuseColor.rgb *= mix(1., .72, smoothstep(.30, .37, s) * (1. - smoothstep(.37, .46, s)) * uAbre);
      `,
    relevo: `
      float s2 = vMapa.y;
      float v2 = s2 < .36 ? 0. : s2 < .70 ? (s2 - .36) / .34 : .6;
      alt = dot(texture2D(tBorda, vec2(vMapa.x, 1. - mix(.05, .97, v2))).rgb, vec3(.3, .6, .1)) * .012 * uAssa * step(.36, s2) * step(s2, .70);
      alt += fbm(vI.xz * 26.) * .006;`,
  });
}

export const PASSO_ESPIRAL = 0.19;

export function criarMolhoMat(estado: Estado, tex: Texturas) {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.42,
    clearcoat: 0.4,
    clearcoatRoughness: 0.34,
    side: THREE.DoubleSide,
  });
  return par(m, estado, {
    vertice: '',
    posicao: `
      vMapa = uv; vI = position;
      transformed = position;
      transformed.xz *= mix(.93, 1., uAssa);
      transformed.y += uSolta * .62;
      vP = transformed;`,
    recorte: `
      { // Espiral da concha: do centro para a borda.
        float a = fract(vMapa.x);
        float volta = ceil(vMapa.y / ${PASSO_ESPIRAL} - a);
        float ordem = (volta + a) * ${PASSO_ESPIRAL};
        float franja = (vn(vI.xz * 9.) - .5) * .09;
        if (ordem + franja > uMolho * 1.42) discard;
        if (vMapa.y > .955 + (vn(vI.xz * 5. + 9.) - .5) * .07) discard;
      }`,
    extra: { tMolho: { value: tex.molho } },
    cor: `
      vec3 cozido = texture2D(tMolho, vI.xz * .32 + .5).rgb;
      float polpa = fbm(vI.xz * 7.);
      vec3 fresco = mix(vec3(.42, .018, .008), vec3(.74, .07, .02), smoothstep(.25, .7, polpa));
      cozido *= mix(vec3(.62, .5, .5), vec3(1.18, 1.05, 1.), smoothstep(.25, .72, fbm(vI.xz * 2.6 + 3.)));
      cozido = mix(cozido, vec3(.66, .2, .03), smoothstep(.84, .95, vMapa.y) * .6);
      diffuseColor.rgb = mix(fresco, cozido, .25 + uAssa * .75);`,
    rugosidade:
      'roughnessFactor = mix(.24, .3 + .35 * fbm(vI.xz * 6. + 7.), uAssa);',
    relevo: `
      alt = fbm(vI.xz * 11.) * mix(.035, .02, uAssa) + dot(texture2D(tMolho, vI.xz * .32 + .5).rgb, vec3(.5)) * .03;
      alt += .012 * sin((vMapa.y / ${PASSO_ESPIRAL} - vMapa.x) * 6.283) * (1. - uAssa);`,
  });
}

/** Mozzarella e manjericão: caem em pedaços soltos, girando, e pousam. */
function criarSoltos(
  estado: Estado,
  tex: Texturas,
  tipo: 'queijo' | 'folha',
  corte: THREE.IUniform<THREE.Vector3>
) {
  const queijo = tipo === 'queijo';
  const m = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide,
    roughness: queijo ? 0.38 : 0.5,
    clearcoat: queijo ? 0.5 : 0.25,
    clearcoatRoughness: 0.25,
    sheen: 0,
  });
  const queda = `
    float q = ${queijo ? 'uQueijo' : 'uFolhas'};
    float t = clamp(q * 1.9 - aCentro.z * .9, 0., 1.);
    float no_ar = 1. - t;
    ${queijo ? 'no_ar = no_ar * no_ar * (1.4 - .4 * no_ar);' : 'no_ar = no_ar * (.35 + .65 * no_ar);'}
    float amassa = ${queijo ? 'sin(smoothstep(.86, 1., t) * 3.14159) * .3 * step(t, .999)' : '0.'};
    float gira = no_ar * ${queijo ? '4.' : '7.'} + ${queijo ? '0.' : 'uSolta * .35 * sin(uTempo * .9 + aCentro.z * 20.)'};
    vec3 eixo = normalize(vec3(sin(aCentro.z * 40.), .35, cos(aCentro.z * 40.)));
    float c = cos(gira), s = sin(gira);`;
  const rodar = (v: string) =>
    `(${v} * c + cross(eixo, ${v}) * s + eixo * dot(eixo, ${v}) * (1. - c))`;
  return par(m, estado, {
    vertice: 'attribute vec3 aCru, aCentro; attribute vec2 aPeca;',
    posicao: `${queda}
      vec3 forma = mix(aCru, position, uAssa);
      float base = forma.y;
      vec3 local = vec3(forma.x, forma.y - .1, forma.z);
      local = ${rodar('local')};
      local.y *= 1. - amassa; local.xz *= 1. + amassa * .5;
      transformed = vec3(aCentro.x, .1, aCentro.y) * vec3(mix(.92, 1., uAssa), 1., mix(.92, 1., uAssa)) + local;
      transformed.xz += (vec2(sin(aCentro.z * 60.), cos(aCentro.z * 60.)) * ${queijo ? '.5' : '1.1'} + vec2(sin(t * 9. + aCentro.z * 30.), cos(t * 7.)) * ${queijo ? '0.' : '.35'}) * no_ar;
      transformed.y += no_ar * ${queijo ? '5.5' : '5.'} + uSolta * (${queijo ? '1.25' : '1.95'} + (aCentro.z - .5) * .28);
      ${queijo ? '' : 'transformed.y += sin(uTempo * 1.2 + aCentro.z * 30.) * .05 * uSolta;'}
      vMapa = uv; vP = transformed; vI = vec3(aPeca, aCentro.z);`,
    normal: `${queda}
      vec3 n = normal;
      objectNormal = ${rodar('n')};`,
    recorte: `
      if (uCorte.z != 0.) {
        float a = atan(vP.z, vP.x);
        bool dentro = a > uCorte.x && a < uCorte.y;
        if (dentro != (uCorte.z > 0.)) discard;
      }
      ${queijo ? 'if (uQueijo <= .001) discard;' : 'if (uFolhas <= .001 || texture2D(tFoto, vMapa).a < .76) discard;'}`,
    extra: { tFoto: { value: tex.foto }, uCorte: corte },
    cor: queijo
      ? `
      vec3 foto = texture2D(tFoto, vMapa).rgb;
      foto = mix(foto, foto * vec3(1.12, 1.06, .96), .8);
      vec3 cru = vec3(.93, .90, .82) * (.93 + .1 * vn(vMapa * 60.));
      // O tostado aparece com o forno.
      float tosta = smoothstep(.62, .78, vn(vMapa * 34. + vI.z * 9.)) * smoothstep(.95, .4, vI.x);
      foto = mix(foto, vec3(.55, .27, .07), tosta * .45);
      // Na beirada o óleo do molho tinge o queijo.
      foto = mix(foto, vec3(.80, .27, .06), smoothstep(.62, 1.02, vI.x + (vn(vMapa * 70.) - .5) * .5) * .75);
      diffuseColor.rgb = mix(cru, foto, smoothstep(.2, .9, uAssa));`
      : `
      vec3 foto = texture2D(tFoto, vMapa).rgb;
      diffuseColor.rgb = mix(foto * vec3(.95, 1.15, .85), foto * .92, uAssa);
      if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .42, .12), .4);`,
    relevo: queijo
      ? 'alt = dot(texture2D(tFoto, vMapa).rgb, vec3(.33)) * .03 * uAssa + vn(vMapa * 90.) * .005;'
      : 'alt = dot(texture2D(tFoto, vMapa).rgb, vec3(.33)) * .035;',
  });
}

export const criarCorte = (lado: 0 | 1 | -1) => ({
  value: new THREE.Vector3(CORTE[0], CORTE[1], lado),
});
export const criarQueijoMat = (
  e: Estado,
  t: Texturas,
  c: THREE.IUniform<THREE.Vector3>
) => criarSoltos(e, t, 'queijo', c);
export const criarFolhaMat = (
  e: Estado,
  t: Texturas,
  c: THREE.IUniform<THREE.Vector3>
) => criarSoltos(e, t, 'folha', c);

/** Miolo aerado que aparece no corte da fatia. */
export function criarMioloMat(estado: Estado) {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  return vestir(m, estado, {
    vertice: '',
    posicao:
      'transformed = position; vMapa = uv; vP = position; vI = position;',
    cor: `
      vec2 p = vec2(vMapa.x * 13., vP.y * 26.);
      float furo = smoothstep(.52, .7, fbm(p)) * smoothstep(1.1, 1.35, vMapa.x);
      vec3 c = mix(vec3(.93, .80, .56), vec3(.62, .42, .2), furo);
      c = mix(vec3(.66, .4, .17), c, smoothstep(.0, .16, vMapa.y) * smoothstep(1., .86, vMapa.y));
      diffuseColor.rgb = c;`,
  }) as THREE.MeshPhysicalMaterial;
}
