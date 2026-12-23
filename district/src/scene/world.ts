/** Sky, water, islands and roads. */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { Kit } from './kit';
import { PLATE_R, PLATE_Y, placements, plateCentre } from './layout';
import { liveScenes } from '../data/scenes';
import { bySlug, pillarColor, pillarKeys, statusColor } from '../data/roster';

export const HORIZON = '#2a1650';

const skyGlsl = /* glsl */ `
  vec3 dusk(vec3 d){
    float h = d.y;
    float west = pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(-0.35, 0.0, -1.0))), 0.0), 3.0);
    vec3 zenith = vec3(0.018, 0.010, 0.050), mid = vec3(0.026, 0.011, 0.085), low = vec3(0.060, 0.020, 0.125);
    vec3 c = mix(low, mid, smoothstep(0.0, 0.26, h)); c = mix(c, zenith, smoothstep(0.18, 0.75, h));
    c += vec3(0.50, 0.085, 0.15) * west * exp(-abs(h) * 11.0) * 0.36;
    c += vec3(1.0, 0.62, 0.22) * pow(west, 4.0) * exp(-abs(h) * 34.0) * 0.30;
    return c;
  }`;

export function makeSky(): THREE.Mesh {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; ${skyGlsl}
      float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main(){ vec3 d = normalize(vD); vec3 c = dusk(d);
        vec3 g = d * 130.0; float s = hash(floor(g)); float r = length(fract(g) - 0.5);
        c += step(0.9965, s) * smoothstep(0.32, 0.0, r) * smoothstep(0.12, 0.5, d.y) * 0.9;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), m);
  sky.frustumCulled = false;
  return sky;
}

/** Rippling water. With `mirror`, it reflects the lit city (stronger devices only). */
export function makeWater(mirror: boolean): { mesh: THREE.Mesh; time: { value: number }; dispose: () => void } {
  const uniforms = { color: { value: null }, tDiffuse: { value: null as THREE.Texture | null }, textureMatrix: { value: new THREE.Matrix4() }, uTime: { value: 0 } };
  const shader = {
    name: 'DuskWater', uniforms,
    vertexShader: `uniform mat4 textureMatrix; varying vec4 vUvP; varying vec3 vW;
      void main(){ vUvP = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; varying vec4 vUvP; varying vec3 vW; ${skyGlsl}
      float n2(vec2 p){ return sin(p.x * 1.3 + uTime * 0.9) * cos(p.y * 1.7 - uTime * 0.7) + 0.5 * sin(p.x * 3.1 - p.y * 2.3 + uTime * 1.6); }
      void main(){
        float dist = length(cameraPosition - vW); float calm = 1.0 / (1.0 + dist * dist * 0.0011);
        vec2 n = vec2(n2(vW.xz * 0.55), n2(vW.zx * 0.6 + 7.0)) * 0.045 * calm;
        vec3 v = normalize(vW - cameraPosition);
        vec3 r = reflect(v, normalize(vec3(n.x, 1.0, n.y))); r.y = abs(r.y);
        float fres = 0.06 + 0.94 * pow(1.0 - max(-v.y, 0.0), 4.0);
        vec3 refl = dusk(r);
        ${mirror ? 'vec2 uv = vUvP.xy / vUvP.w + n * 0.26; refl = texture2D(tDiffuse, uv).rgb; fres = 0.34 + 0.50 * fres;' : 'fres = 0.12 + 0.88 * fres;'}
        vec3 c = mix(vec3(0.010, 0.008, 0.035), refl, fres);
        c = mix(c, dusk(normalize(vec3(v.x, 0.0, v.z))), smoothstep(300.0, 1400.0, dist));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const geo = new THREE.CircleGeometry(1480, 96);
  let mesh: THREE.Mesh, time: { value: number };
  if (mirror) {
    const r = new Reflector(geo, { textureWidth: 1024, textureHeight: 640, clipBias: 0.003, multisample: 0, shader });
    mesh = r; time = (r.material as THREE.ShaderMaterial).uniforms.uTime as { value: number };
  } else {
    const m = new THREE.ShaderMaterial({ ...shader, uniforms: THREE.UniformsUtils.clone(uniforms) });
    mesh = new THREE.Mesh(geo, m); time = m.uniforms.uTime as { value: number };
  }
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.9;
  return { mesh, time, dispose: () => { geo.dispose(); (mesh.material as THREE.Material).dispose(); if (mesh instanceof Reflector) mesh.dispose(); } };
}

/** Islands, bridges, plots and the central monument: one static mesh. */
export function makeGround(): THREE.BufferGeometry {
  const k = new Kit(777);
  const disc = (r: number, x: number, z: number, y: number, h: number, c: string) => k.cyl(r, r - 0.6, h, c, { p: [x, y, z] }, 72);
  const ring = (r: number, t: number, x: number, z: number, y: number, c: string, glow: number) =>
    k.add(new THREE.RingGeometry(r - t, r, 96).rotateX(-Math.PI / 2), c, { p: [x, y, z], glow });
  disc(15.5, 0, 0, -1.4, PLATE_Y + 1.4, '#1d1738');
  ring(15.4, 0.16, 0, 0, PLATE_Y + 0.03, '#8f5bff', 1.5);
  ring(14, 2.4, 0, 0, PLATE_Y + 0.02, '#0f0b20', 0);
  disc(8.5, 0, 0, PLATE_Y, 0.3, '#2c2454');
  ring(8.4, 0.1, 0, 0, PLATE_Y + 0.32, '#FFD319', 1);
  for (const key of pillarKeys) {
    const [x, , z] = plateCentre[key], c = pillarColor[key];
    disc(PLATE_R, x, z, -1.4, PLATE_Y + 1.4, '#1d1738');
    ring(PLATE_R - 0.1, 0.16, x, z, PLATE_Y + 0.03, c, 1.5);
    ring(PLATE_R - 0.7, 1.5, x, z, PLATE_Y + 0.02, '#0f0b20', 0);
    // Bridge from the central plaza
    const a = Math.atan2(x, z), d = Math.hypot(x, z), mid = (14.5 + d - PLATE_R + 1) / 2, len = d - PLATE_R - 12;
    k.box(3.2, 0.5, len, '#1d1738', { p: [Math.sin(a) * mid, PLATE_Y - 0.49, Math.cos(a) * mid], r: [0, a, 0] });
    for (const s of [-1, 1]) k.box(0.1, 0.12, len, c, { p: [Math.sin(a) * mid + Math.cos(a) * 1.55 * s, PLATE_Y, Math.cos(a) * mid - Math.sin(a) * 1.55 * s], r: [0, a, 0], glow: 1.4 });
    // Trees along the edge
    for (let i = 0; i < 26; i++) {
      const t = (i / 26) * Math.PI * 2 + 0.1, tx = x + Math.sin(t) * (PLATE_R - 2.9), tz = z + Math.cos(t) * (PLATE_R - 2.9);
      if (key === 'mobility' && tz - z > 6) continue;   // keep the runway clear
      if (placements.some((p) => p.pillar === key && Math.hypot(p.pos[0] - tx, p.pos[2] - tz) < (p.slug in liveScenes && p.slug !== 'urri-travels' ? 7.4 : 5.2))) continue;
      const s = 0.7 + ((i * 7) % 5) * 0.12;
      k.cyl(0.06, 0.09, 0.6 * s, '#4a3a55', { p: [tx, PLATE_Y, tz] }, 6).add(new THREE.IcosahedronGeometry(0.62 * s, 1), i % 3 ? '#2f6e62' : '#5b3f8f', { p: [tx, PLATE_Y + 1.05 * s, tz] });
    }
  }
  for (const p of placements) {
    if (p.slug === 'urri-travels') continue;
    const c = statusColor[bySlug(p.slug)!.status], s = 10.2;
    k.box(s, 0.06, s, '#2a2250', { p: [p.pos[0], PLATE_Y, p.pos[2]] });
    for (const d of [-1, 1]) k.box(s, 0.05, 0.09, c, { p: [p.pos[0], PLATE_Y + 0.05, p.pos[2] + (d * s) / 2], glow: 1.1 }).box(0.09, 0.05, s, c, { p: [p.pos[0] + (d * s) / 2, PLATE_Y + 0.05, p.pos[2]], glow: 1.1 });
  }
  return k.build();
}

/** The Urri "forward U" at the centre of the district. */
export function makeMonument(): THREE.BufferGeometry {
  const k = new Kit(888).cyl(3.2, 3.5, 0.6, '#e8e3f6', {}, 48);
  const u = new THREE.CatmullRomCurve3([[-2.4, 9, 0], [-2.4, 6.6, 0], [-2.35, 4.4, 0], [-1.6, 2.7, 0], [0, 2, 0], [1.6, 2.7, 0], [2.35, 4.4, 0], [2.4, 6.6, 0], [2.4, 9, 0]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  k.add(new THREE.TubeGeometry(u, 64, 0.62, 14), '#7a35f5', { glow: 0.75 });
  for (const x of [-2.4, 2.4]) k.add(new THREE.SphereGeometry(0.62, 16, 12), '#7a35f5', { p: [x, 9, 0], glow: 0.75 });
  k.bar([0.4, 1.9, 0.75], [4.6, 1.9, 0.75], 0.42, '#FFD319', { glow: 1.2 }).bar([3.2, 3.3, 0.75], [4.6, 1.9, 0.75], 0.42, '#FFD319', { glow: 1.2 }).bar([3.2, 0.7, 0.75], [4.6, 1.9, 0.75], 0.42, '#FFD319', { glow: 1.2 });
  return k.build();
}

/** Cars: small lights circling the plaza and each island's ring road. */
export interface Car { cx: number; cz: number; r: number; a: number; v: number }
export function makeCars(perRing: number): Car[] {
  const cars: Car[] = [];
  const rings: [number, number, number][] = [[0, 0, 12.8], ...pillarKeys.map((k) => [plateCentre[k][0], plateCentre[k][2], PLATE_R - 1.45] as [number, number, number])];
  rings.forEach(([cx, cz, r], ri) => {
    for (let i = 0; i < perRing; i++) {
      const dir = i % 2 ? 1 : -1;
      cars.push({ cx, cz, r: r + dir * 0.36, a: (i / perRing) * Math.PI * 2 + ri + ((i * 37) % 10) * 0.03, v: dir * (1.5 + ((i * 13) % 7) * 0.16) / r });
    }
  });
  return cars;
}
