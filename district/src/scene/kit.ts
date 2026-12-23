/**
 * Building kit: turns simple shapes into ONE merged geometry per building,
 * drawn with one shared shader. Windows are generated in the shader, so a
 * tower with 400 lit windows costs the same as a plain box.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type V3 = [number, number, number];
export interface PartOptions {
  /** Position of the part's base centre. */
  p?: V3;
  r?: V3;
  /** Glow strength (0 = none). */
  glow?: number;
  /** 0 = solid, 1 = office windows, 2 = curtain-wall glass. */
  facade?: 0 | 1 | 2;
}

export class Kit {
  private parts: THREE.BufferGeometry[] = [];
  private seed: number;
  constructor(seed = 1) { this.seed = seed; }

  add(source: THREE.BufferGeometry, color: string, o: PartOptions = {}): this {
    const g = source.index ? source.toNonIndexed() : source;
    for (const name of Object.keys(g.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    }
    if (o.r) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.r)));
    if (o.p) g.translate(...o.p);
    const n = g.attributes.position.count;
    const c = new THREE.Color(color);
    const colors = new Float32Array(n * 3);
    const data = new Float32Array(n * 3);
    const s = (this.seed = (this.seed * 16807) % 2147483647) / 2147483647;
    const normal = g.attributes.normal;
    for (let i = 0; i < n; i++) {
      colors.set([c.r, c.g, c.b], i * 3);
      const wall = Math.abs(normal.getY(i)) < 0.5;
      data.set([o.glow ?? 0, wall ? o.facade ?? 0 : 0, s], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.setAttribute('aData', new THREE.BufferAttribute(data, 3));
    this.parts.push(g);
    return this;
  }

  box(w: number, h: number, d: number, color: string, o?: PartOptions): this {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    g.translate(0, h / 2, 0);
    // UVs in world units so windows keep their size on every building.
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const [a, b] = dims[Math.floor(i / 6)];
      uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b);
    }
    return this.add(g, color, o);
  }

  cyl(rTop: number, rBottom: number, h: number, color: string, o?: PartOptions, seg = 24): this {
    const g = new THREE.CylinderGeometry(rTop, rBottom, h, seg);
    g.translate(0, h / 2, 0);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const around = Math.round(Math.PI * 2 * Math.max(rTop, rBottom));
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * around, uv.getY(i) * h);
    return this.add(g, color, o);
  }

  /** Straight bar between two points (cables, scaffolding, jibs). */
  bar(a: V3, b: V3, t: number, color: string, o: PartOptions = {}): this {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const len = A.distanceTo(B);
    const g = new THREE.BoxGeometry(t, len, t).toNonIndexed();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    g.applyQuaternion(q);
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    return this.add(g, color, o);
  }

  /** Extrude a 2D outline by `depth` along z (centred). */
  extrude(points: [number, number][], depth: number, color: string, o?: PartOptions): this {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    return this.add(g, color, o);
  }

  build(): THREE.BufferGeometry {
    const g = mergeGeometries(this.parts, false);
    if (!g) throw new Error('Kit: parts could not be merged');
    this.parts.forEach((p) => p.dispose());
    g.computeBoundingSphere();
    return g;
  }
}

export interface CityUniforms { uLit: { value: number }; uHover: { value: number }; uTint: { value: THREE.Color }; uGlow: { value: number } }
export type CityMaterial = THREE.MeshStandardMaterial & { city: CityUniforms };

/** The shared city shader. `lit` = share of windows with their lights on. */
export function cityMaterial(lit: number, tint = '#ffffff'): CityMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.12 }) as CityMaterial;
  m.city = { uLit: { value: lit }, uHover: { value: 0 }, uTint: { value: new THREE.Color(tint) }, uGlow: { value: 1 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.city);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aData;\nflat varying vec3 vData;\nvarying vec2 vFac;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvData = aData;\nvFac = uv;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        flat varying vec3 vData; varying vec2 vFac;
        uniform float uLit, uHover, uGlow; uniform vec3 uTint;
        float cHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fac = step(0.5, vData.y);
        vec2 cell = vData.y > 1.5 ? vec2(0.5, 0.85) : vec2(0.42, 0.62);
        float edge = vData.y > 1.5 ? 0.07 : 0.24;
        vec2 q = vFac / cell; vec2 id = floor(q); vec2 f = fract(q);
        vec2 fw = fwidth(q) + 1e-4;
        vec2 a = smoothstep(edge - fw, edge + fw, f) * (1.0 - smoothstep(1.0 - edge - fw, 1.0 - edge + fw, f));
        float far = clamp(max(fw.x, fw.y) * 1.6 - 0.35, 0.0, 1.0);   // average out distant windows: no shimmer
        float win = mix(a.x * a.y, (1.0 - 2.0 * edge) * (1.0 - 2.0 * edge), far);
        float h1 = cHash(id + vData.z * 91.7), h2 = cHash(id * 1.7 + vData.z * 37.1);
        float on = mix(step(h1, uLit), uLit, far);
        vec3 lamp = mix(vec3(1.0, 0.66, 0.32), vec3(0.72, 0.82, 1.0), step(0.78, h2));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.035, 0.09), fac * win * 0.85);
        roughnessFactor = mix(roughnessFactor, 0.12, fac * win);
        metalnessFactor = mix(metalnessFactor, 0.55, fac * win);
        totalEmissiveRadiance += fac * win * on * lamp * (0.45 + 1.1 * h2) * uGlow;
        totalEmissiveRadiance += vColor.rgb * vData.x * uGlow;
        float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.5);
        totalEmissiveRadiance += uTint * uHover * (0.05 + rim * 0.9);`);
  };
  m.customProgramCacheKey = () => 'urri-city';
  return m;
}
