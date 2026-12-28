import * as THREE from 'three';
import { pontosDosFios } from './formas';

const LADOS = 7;
const SEGMENTOS = 22;

/** Fios de queijo entre a pizza e a fatia, recalculados a cada quadro. */
export class Fios {
  readonly malha: THREE.Mesh;
  private fios = pontosDosFios();
  private pos: Float32Array;
  private nor: Float32Array;

  constructor() {
    const n = this.fios.length * (SEGMENTOS + 1) * LADOS;
    this.pos = new Float32Array(n * 3);
    this.nor = new Float32Array(n * 3);
    const indice: number[] = [];
    this.fios.forEach((_, f) => {
      const base = f * (SEGMENTOS + 1) * LADOS;
      for (let i = 0; i < SEGMENTOS; i++) {
        for (let j = 0; j < LADOS; j++) {
          const a = base + i * LADOS + j;
          const b = base + i * LADOS + ((j + 1) % LADOS);
          indice.push(a, a + LADOS, b, b, a + LADOS, b + LADOS);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)
    );
    g.setAttribute(
      'normal',
      new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)
    );
    g.setIndex(indice);
    this.malha = new THREE.Mesh(
      g,
      new THREE.MeshPhysicalMaterial({
        color: '#fbdc93',
        emissive: '#a8661c',
        emissiveIntensity: 0.26,
        roughness: 0.55,
        clearcoat: 0.15,
        side: THREE.DoubleSide,
      })
    );
    this.malha.frustumCulled = false;
    this.malha.castShadow = true;
  }

  /** `fatia` leva do espaço da pizza ao da fatia; `queda` aponta para o chão. */
  posar(fatia: THREE.Matrix4, queda: THREE.Vector3, tempo: number) {
    const b = new THREE.Vector3();
    const p = new THREE.Vector3();
    const d = new THREE.Vector3();
    const u = new THREE.Vector3();
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    let k = 0;
    for (const f of this.fios) {
      b.copy(f.q).applyMatrix4(fatia);
      d.subVectors(b, f.p);
      const vao = d.length();
      d.normalize();
      u.crossVectors(
        d,
        Math.abs(d.y) > 0.9
          ? new THREE.Vector3(1, 0, 0)
          : new THREE.Vector3(0, 1, 0)
      ).normalize();
      v.crossVectors(d, u);
      const barriga = vao * (0.04 + 0.26 * f.fase * f.fase);
      const fino = 1 / (1 + vao * 2.1);
      for (let i = 0; i <= SEGMENTOS; i++) {
        const t = i / SEGMENTOS;
        p.lerpVectors(f.p, b, t);
        const c = 4 * t * (1 - t);
        p.addScaledVector(queda, barriga * c);
        p.addScaledVector(
          u,
          Math.sin(tempo * 1.3 + f.fase * 9 + t * 4) * 0.012 * c
        );
        const raio =
          0.045 * f.grosso * Math.abs(2 * t - 1) ** 7 +
          (0.046 * f.grosso * fino + 0.004) *
            (1 + 0.35 * Math.sin(t * 17 + f.fase * 20));
        for (let j = 0; j < LADOS; j++) {
          const a = (j / LADOS) * Math.PI * 2;
          n.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
          // Achatado nas pontas, para nascer da cobertura em vez de brotar dela.
          this.pos.set(
            [
              p.x + n.x * raio,
              p.y + n.y * raio * (1 - 0.6 * (1 - c)),
              p.z + n.z * raio,
            ],
            k
          );
          this.nor.set([n.x, n.y, n.z], k);
          k += 3;
        }
      }
    }
    this.malha.geometry.attributes.position.needsUpdate = true;
    this.malha.geometry.attributes.normal.needsUpdate = true;
  }
}

/** Fio de molho que cai da concha até a ponta da espiral. */
export function criarJorro() {
  const g = new THREE.CylinderGeometry(1, 1, 1, 14, 40, true).translate(
    0,
    0.5,
    0
  );
  const tempo = { value: 0 };
  const m = new THREE.MeshPhysicalMaterial({
    color: '#a80f08',
    roughness: 0.18,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTempo = tempo;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTempo;')
      .replace(
        '#include <begin_vertex>',
        `float r = .052 + .05 * exp(-position.y * 60.) + .008 * sin(position.y * 60. + uTempo * 14.) + .02 * position.y;
         vec3 transformed = vec3(position.x * r, position.y * 6., position.z * r);
         transformed.x += sin(position.y * 9. + uTempo * 5.) * .03 * smoothstep(0., .4, position.y);`
      );
  };
  const malha = new THREE.Mesh(g, m);
  malha.frustumCulled = false;
  return { malha, tempo };
}

/** Tomate San Marzano: comprido, com ombros e cabinho. */
export function criarTomate() {
  const grupo = new THREE.Group();
  const perfil: THREE.Vector2[] = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44;
    const a = t * Math.PI;
    const r = 0.3 * Math.sin(a) ** 0.78 * (1 + 0.14 * Math.cos(a));
    perfil.push(
      new THREE.Vector2(
        Math.max(r, 0),
        -Math.cos(a) * 0.56 - 0.1 * Math.exp(-(((t - 1) * 9) ** 2))
      )
    );
  }
  const corpo = new THREE.LatheGeometry(perfil, 56);
  const p = corpo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const topo = THREE.MathUtils.smoothstep(p.getY(i), 0.1, 0.5);
    const k = 1 + 0.03 * Math.sin(a * 3 + 1) + 0.055 * topo * Math.cos(a * 5);
    p.setXYZ(
      i,
      p.getX(i) * k + 0.05 * Math.sin(p.getY(i) * 2.4),
      p.getY(i),
      p.getZ(i) * k
    );
  }
  corpo.computeVertexNormals();
  const pele = new THREE.MeshPhysicalMaterial({
    color: '#c41408',
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  pele.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvL = position;'
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float topo = smoothstep(.3, .56, vL.y);
         diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .16, .015), topo * .75);
         diffuseColor.rgb *= .92 + .12 * sin(atan(vL.z, vL.x) * 22. + vL.y * 5.) * .4;`
      );
  };
  grupo.add(new THREE.Mesh(corpo, pele));

  const verde = new THREE.MeshPhysicalMaterial({
    color: '#3f6b1c',
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 6; i++) {
    const f = new THREE.PlaneGeometry(0.075, 0.27, 2, 10);
    const q = f.attributes.position;
    for (let k = 0; k < q.count; k++) {
      const t = q.getY(k) / 0.27 + 0.5;
      q.setXYZ(
        k,
        q.getX(k) * Math.sin(Math.min(t * 1.15 + 0.12, 1) * Math.PI) ** 0.8,
        0.05 * Math.sin(t * 3.4) - 0.03 * t + Math.abs(q.getX(k)) * 0.3,
        t * 0.25
      );
    }
    f.computeVertexNormals();
    const folha = new THREE.Mesh(f, verde);
    folha.position.set(0.045, 0.465, 0);
    folha.rotation.y = (i / 6) * Math.PI * 2 + (i % 2) * 0.2;
    grupo.add(folha);
  }
  const cabo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.026, 0.2, 10),
    verde
  );
  cabo.position.set(0.05, 0.56, 0);
  cabo.rotation.z = -0.25;
  grupo.add(cabo);
  return grupo;
}

/** Bola de mozzarella fresca, úmida e meio torta. */
export function criarMozzarella() {
  const g = new THREE.SphereGeometry(0.42, 64, 48);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n =
      0.03 * Math.sin(v.x * 7 + 1) * Math.cos(v.z * 6) +
      0.02 * Math.sin(v.y * 11 + v.x * 5);
    v.multiplyScalar(1 + n);
    v.y *= 0.84;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(
    g,
    new THREE.MeshPhysicalMaterial({
      color: '#f4eee0',
      roughness: 0.3,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16,
      sheen: 0.4,
      sheenColor: '#fff6e0',
    })
  );
}
