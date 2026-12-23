/**
 * First-pass massing for the 19 other companies: each has its own silhouette
 * so the district reads clearly. Their signature animations come after the
 * prototype is approved (see travels.tsx for a finished building).
 */
import * as THREE from 'three';
import { Kit, type V3 } from './kit';
import type { Status } from '../data/roster';

export interface Spin { geo: THREE.BufferGeometry; pos: V3; axis: 'x' | 'y' | 'z'; speed: number; tilt?: V3 }
export interface Building { geo: THREE.BufferGeometry; height: number; radius: number; spins?: Spin[] }

const WHITE = '#e8e3f6', STONE = '#8d86ab', DARK = '#241c45', INK = '#15102b', PURPLE = '#4902BC', LILAC = '#a57bff',
  CORAL = '#F97171', YELLOW = '#FFD319', BLUE = '#6aaef5', GREEN = '#45d0a6', STEEL = '#5d577c';

const torus = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, 72, arc);
const sphere = (r: number) => new THREE.SphereGeometry(r, 28, 18);
const dome = (r: number, w = 28) => new THREE.SphereGeometry(r, w, 12, 0, Math.PI * 2, 0, Math.PI / 2);

/** Scaffolding around a w × d footprint, from y0 to y1. */
function scaffold(k: Kit, w: number, d: number, y0: number, y1: number, x = 0, z = 0) {
  const X = w / 2 + 0.25, Z = d / 2 + 0.25;
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
    if (!sx && !sz) continue;
    k.bar([x + sx * X, y0, z + sz * Z], [x + sx * X, y1, z + sz * Z], 0.07, STEEL);
    k.box(0.14, 0.14, 0.14, YELLOW, { p: [x + sx * X, y1, z + sz * Z], glow: 1.6 });
  }
  for (let y = y0 + 0.9; y <= y1; y += 0.9) {
    for (const s of [-1, 1]) {
      k.box(w + 0.6, 0.05, 0.28, STEEL, { p: [x, y, z + s * Z] });
      k.box(0.28, 0.05, d + 0.6, STEEL, { p: [x + s * X, y, z] });
    }
  }
}

function pitchedHouse(k: Kit, x: number, z: number, s: number, color: string) {
  k.box(1.5 * s, 1 * s, 1.4 * s, color, { p: [x, 0, z], facade: 1 });
  k.extrude([[-0.95 * s, 0], [0.95 * s, 0], [0, 0.75 * s]], 1.6 * s, CORAL, { p: [x, 1 * s, z] });
}

const rotor = (r: number) => {
  const k = new Kit(5).cyl(0.14, 0.14, 0.3, WHITE, { r: [Math.PI / 2, 0, 0], p: [0, 0, -0.1] });
  for (let i = 0; i < 3; i++) {
    k.add(new THREE.BoxGeometry(0.2, r, 0.05).translate(0, r / 2, 0), WHITE, { r: [0, 0, (i * Math.PI * 2) / 3] });
  }
  return k.build();
};

const make: Record<string, () => Building> = {
  'urri-international': () => {
    const k = new Kit(11).box(6, 0.8, 5, WHITE, { facade: 2 });
    k.extrude([[-2.6, 0], [-0.5, 0], [-0.5, 13], [-1.3, 14.5]], 2.4, DARK, { p: [0, 0.8, 0], facade: 1 });
    k.extrude([[2.6, 0], [0.5, 0], [0.5, 11], [1.3, 12.5]], 2.4, PURPLE, { p: [0, 0.8, 0], facade: 1 });
    for (const y of [4, 7.5, 11]) k.box(1.4, 0.35, 1.6, WHITE, { p: [0, y, 0], glow: 0.5 });
    const globe = new Kit(3).add(new THREE.IcosahedronGeometry(1.15, 2), '#2b2a7a', { glow: 0.5 });
    for (const r of [0, 0.9, 1.8]) globe.add(torus(1.35, 0.035), LILAC, { r: [Math.PI / 2, r, 0], glow: 2.2 });
    return { geo: k.build(), height: 17, radius: 4, spins: [{ geo: globe.build(), pos: [0, 16.4, 0], axis: 'y', speed: 0.35 }] };
  },
  'urri-education': () => {
    const k = new Kit(21).box(8, 0.5, 6, STONE).box(6.6, 2.4, 3.6, WHITE, { p: [0, 0.5, -0.6], facade: 1 });
    for (let i = 0; i < 6; i++) k.cyl(0.16, 0.18, 2.4, WHITE, { p: [-2.75 + i * 1.1, 0.5, 1.7] }, 12);
    k.box(6.8, 0.35, 1.5, WHITE, { p: [0, 2.9, 1.5] });
    // Roof shaped like an open book
    for (const s of [-1, 1]) k.box(3.5, 0.18, 4.2, s < 0 ? LILAC : WHITE, { p: [s * 1.7, 3.6, -0.5], r: [0, 0, s * 0.22] });
    for (let i = 0; i < 3; i++) k.box(4 - i * 0.3, 0.17, 0.4, WHITE, { p: [0, i * 0.17, 3.2 - i * 0.4] });
    scaffold(k, 6.8, 3.8, 0.5, 4.2, 0, -0.6);
    return { geo: k.build(), height: 5, radius: 4.6 };
  },
  'urri-sourcing': () => {
    const k = new Kit(31).cyl(2.2, 2.5, 4.4, DARK, { facade: 1 }, 6).cyl(2.35, 2.35, 0.3, CORAL, { p: [0, 4.4, 0], glow: 1.1 }, 6);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5, x = Math.sin(a) * 3.7, z = Math.cos(a) * 3.7;
      k.cyl(0.95, 1.05, 1.9, WHITE, { p: [x, 0, z], facade: 1 }, 6);
      k.bar([0, 3, 0], [x, 1.7, z], 0.28, CORAL, { glow: 0.7 });
    }
    const hub = new Kit(4).add(torus(1.5, 0.06), CORAL, { r: [Math.PI / 2, 0, 0], glow: 2 });
    for (let i = 0; i < 3; i++) hub.add(sphere(0.24), WHITE, { p: [Math.sin((i * Math.PI * 2) / 3) * 1.5, 0, Math.cos((i * Math.PI * 2) / 3) * 1.5], glow: 1.4 });
    return { geo: k.build(), height: 6, radius: 4.4, spins: [{ geo: hub.build(), pos: [0, 5.7, 0], axis: 'y', speed: 0.6 }] };
  },
  'urri-trade': () => {
    const k = new Kit(41); const cols = [CORAL, PURPLE, BLUE, YELLOW, GREEN, WHITE];
    for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < 1 + ((x * 2 + z * 5) % 3); y++)
      k.box(2.1, 0.8, 0.85, cols[(x + z * 2 + y * 3) % 6], { p: [-2.4 + x * 2.4, y * 0.82, -2.2 + z * 1.1] });
    for (const x of [-4, 4]) { for (const z of [-3.2, 1.2]) k.bar([x, 0, z], [x, 5.6, z], 0.28, CORAL); k.bar([x, 5.6, -3.4], [x, 5.6, 4], 0.32, CORAL); }
    k.box(8.6, 0.4, 0.5, CORAL, { p: [0, 5.6, -0.4] }).box(1, 0.6, 0.9, WHITE, { p: [1, 5, -0.4], glow: 0.6 });
    k.bar([1, 5, -0.4], [1, 3.2, -0.4], 0.05, WHITE).box(2.1, 0.8, 0.85, YELLOW, { p: [1, 2.4, -0.4] });
    return { geo: k.build(), height: 6, radius: 4.8 };
  },
  'urri-manufacturing': () => {
    const k = new Kit(51).box(7.6, 2.6, 5, STONE, { facade: 1 });
    for (let i = 0; i < 4; i++) k.extrude([[0, 0], [1.9, 0], [1.9, 1.3]], 5, DARK, { p: [-3.8 + i * 1.9, 2.6, 0] })
      .box(0.05, 1, 4.6, YELLOW, { p: [-1.88 + i * 1.9, 2.75, 0], glow: 0.55 });
    for (const z of [-1.5, 0.2]) k.cyl(0.36, 0.46, 6.2, WHITE, { p: [4.6, 0, z] }).cyl(0.4, 0.4, 0.3, CORAL, { p: [4.6, 5.6, z], glow: 1 });
    scaffold(k, 7.6, 5, 0, 3);
    return { geo: k.build(), height: 6, radius: 4.8 };
  },
  'urri-agro': () => {
    const k = new Kit(61);
    for (let i = 0; i < 3; i++) {
      const g = new THREE.CylinderGeometry(1.15, 1.15, 6, 20, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2);
      g.computeBoundingBox(); g.translate(0, -g.boundingBox!.min.y, 0);
      k.add(g, '#2f7d5e', { p: [-3 + i * 2.5, 0, 0], glow: 0.5 });
      for (let z = -2.5; z <= 2.5; z += 1) k.add(torus(1.17, 0.035, Math.PI), WHITE, { p: [-3 + i * 2.5, 0, z] });
    }
    for (const z of [-1.4, 1.1]) k.cyl(0.95, 0.95, 3.6, WHITE, { p: [4.2, 0, z] }).add(dome(0.95), GREEN, { p: [4.2, 3.6, z], glow: 0.3 });
    return { geo: k.build(), height: 4.6, radius: 4.8 };
  },
  'urri-retail': () => {
    const k = new Kit(71).box(6.4, 3.2, 4.2, DARK, { facade: 2 }).box(6.8, 0.35, 4.6, WHITE, { p: [0, 3.2, 0] });
    for (let i = 0; i < 8; i++) k.box(0.8, 0.12, 1.1, i % 2 ? CORAL : WHITE, { p: [-2.8 + i * 0.8, 1.7, 2.6], r: [0.35, 0, 0], glow: 0.15 });
    // Shopping-bag sign
    k.box(1.7, 1.8, 0.7, CORAL, { p: [0, 3.55, 0.6], glow: 0.55 }).add(torus(0.45, 0.07, Math.PI), WHITE, { p: [0, 5.35, 0.6], glow: 1.2 });
    scaffold(k, 6.6, 4.4, 0, 3.6);
    return { geo: k.build(), height: 5.5, radius: 4.2 };
  },
  'urri-global': () => {
    const k = new Kit(81).cyl(2, 2.3, 9.5, DARK, { facade: 1 }, 32).cyl(2.6, 2.6, 0.3, WHITE, { p: [0, 9.5, 0] }, 32).add(dome(1.6), BLUE, { p: [0, 9.8, 0], glow: 0.5 });
    const ring = (r: number, c: string) => new Kit(6).add(torus(r, 0.05), c, { r: [Math.PI / 2, 0, 0], glow: 1.7 }).add(sphere(0.22), WHITE, { p: [r, 0, 0], glow: 2.4 }).build();
    return { geo: k.build(), height: 11.5, radius: 3.6, spins: [
      { geo: ring(3.3, CORAL), pos: [0, 7.4, 0], axis: 'y', speed: 0.5, tilt: [0.35, 0, 0.1] },
      { geo: ring(3.8, BLUE), pos: [0, 5.4, 0], axis: 'y', speed: -0.35, tilt: [-0.28, 0, 0.2] }] };
  },
  'urri-real-estate': () => {
    const k = new Kit(91);
    [[-2.2, -1.6, 9.5, WHITE], [0.7, -2, 13, DARK], [3, -0.8, 7, WHITE]].forEach(([x, z, h, c]) => {
      k.box(2, h as number, 2, c as string, { p: [x as number, 0, z as number], facade: 1 });
      for (let y = 1.4; y < (h as number); y += 1.25) k.box(2.3, 0.08, 0.5, STONE, { p: [x as number, y, (z as number) + 1.2] });
      k.box(1.4, 0.4, 1.4, STONE, { p: [x as number, h as number, z as number] });
    });
    pitchedHouse(k, -2.6, 2.6, 0.9, WHITE); pitchedHouse(k, 0, 2.9, 0.9, STONE); pitchedHouse(k, 2.6, 2.6, 0.9, WHITE);
    scaffold(k, 2, 2, 7.5, 13.6, 0.7, -2);
    return { geo: k.build(), height: 13, radius: 4.4 };
  },
  'urri-construction': () => {
    const k = new Kit(101);
    for (let f = 0; f <= 6; f++) k.box(4.6, 0.2, 4.6, STONE, { p: [-0.8, f * 1.45, 0] });
    for (const x of [-2.9, -0.8, 1.3]) for (const z of [-2.1, 0, 2.1]) k.box(0.24, z > 0 ? 8.7 : 10, 0.24, STONE, { p: [x, 0, z] });
    k.box(4.4, 2.7, 4.4, DARK, { p: [-0.8, 0.2, 0], facade: 2 });
    for (let f = 2; f < 6; f++) k.box(0.3, 0.12, 0.3, YELLOW, { p: [-0.8, f * 1.45 + 1.2, 0], glow: 2.6 });
    k.box(0.5, 15.5, 0.5, YELLOW, { p: [3.6, 0, -1.6] });
    const jib = new Kit(7).box(9.5, 0.32, 0.36, YELLOW, { p: [-2.6, 0, 0] }).box(1.3, 0.8, 0.7, STONE, { p: [2, -0.5, 0] }).box(0.7, 0.8, 0.7, WHITE, { p: [0, -0.6, 0.5], glow: 0.5 });
    jib.bar([0, 1.8, 0], [-7, 0.3, 0], 0.05, STEEL).bar([0, 1.8, 0], [2, 0.3, 0], 0.05, STEEL).box(0.2, 1.8, 0.2, YELLOW).bar([-5.5, 0, 0], [-5.5, -3.4, 0], 0.04, WHITE).box(1.7, 0.15, 0.3, CORAL, { p: [-5.5, -3.5, 0] });
    return { geo: k.build(), height: 14, radius: 4.8, spins: [{ geo: jib.build(), pos: [3.6, 15.5, -1.6], axis: 'y', speed: 0.14 }] };
  },
  'urri-energy': () => {
    const k = new Kit(111).box(2.4, 1.3, 1.8, WHITE, { p: [-3, 0, -2.6], facade: 1 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = -3 + c * 2, z = -0.4 + r * 1.5;
      k.box(0.1, 0.5, 0.1, STEEL, { p: [x, 0, z] }).box(1.75, 0.07, 1.05, '#1c3f9e', { p: [x, 0.55, z], r: [0.5, 0, 0], glow: 0.35 });
    }
    k.cyl(0.13, 0.26, 9.5, WHITE, { p: [0.6, 0, -3.2] }).cyl(0.13, 0.24, 7.6, WHITE, { p: [3.6, 0, -2.8] });
    return { geo: k.build(), height: 9, radius: 4.8, spins: [
      { geo: rotor(3.1), pos: [0.6, 9.5, -2.95], axis: 'z', speed: 1.1 }, { geo: rotor(2.5), pos: [3.6, 7.6, -2.55], axis: 'z', speed: 1.35 }] };
  },
  'urri-logistics': () => {
    const k = new Kit(121).box(8, 2.6, 4, WHITE, { p: [0, 0, -1.4] }).box(8.1, 0.35, 4.1, BLUE, { p: [0, 2.6, -1.4], glow: 0.35 });
    for (let i = 0; i < 5; i++) k.box(1, 1.5, 0.08, YELLOW, { p: [-3.1 + i * 1.55, 0.2, 0.62], glow: 0.5 });
    [[-3.1, CORAL], [0, PURPLE], [3.1, BLUE]].forEach(([x, c]) => k.box(0.85, 1.05, 2.1, c as string, { p: [x as number, 0.25, 1.9] })
      .box(0.8, 0.8, 0.7, WHITE, { p: [x as number, 0.2, 3.35] }).box(0.6, 0.1, 0.05, YELLOW, { p: [x as number, 0.35, 3.72], glow: 3 }));
    scaffold(k, 8, 4, 0, 3, 0, -1.4);
    return { geo: k.build(), height: 3.6, radius: 4.9 };
  },
  'urri-hospitality': () => {
    const k = new Kit(131);
    for (let i = 0; i < 9; i++) {
      const a = -1.1 + (i / 8) * 2.2, h = 5.6 - Math.abs(i - 4) * 0.65;
      k.box(1.35, h, 1.7, i % 2 ? WHITE : '#cfc6ea', { p: [Math.sin(a) * 4.2, 0, 1.6 - Math.cos(a) * 4.2], r: [0, -a, 0], facade: 1 });
    }
    k.cyl(1.7, 1.7, 0.12, '#38b6e8', { p: [0, 0, 2], glow: 0.9 }, 40).add(torus(1.75, 0.12), WHITE, { p: [0, 0.08, 2], r: [Math.PI / 2, 0, 0] });
    for (const [x, z] of [[-3, 2.8], [3, 2.8], [-2.4, 0.6], [2.4, 0.6]]) {
      k.cyl(0.06, 0.1, 1.5, STONE, { p: [x, 0, z] }, 8);
      for (let j = 0; j < 6; j++) k.box(0.9, 0.05, 0.2, GREEN, { p: [x + Math.cos(j) * 0.35, 1.45, z + Math.sin(j) * 0.35], r: [0, -j, -0.25] });
    }
    return { geo: k.build(), height: 6, radius: 5 };
  },
  'urri-consultancy': () => {
    const k = new Kit(141);
    for (let i = 0; i < 16; i++) k.box(4 - i * 0.12, 1, 4 - i * 0.12, i % 5 === 4 ? PURPLE : DARK, { p: [0, i, 0], r: [0, i * 0.055, 0], facade: 1 });
    k.box(6, 0.7, 6, WHITE, { facade: 2 });
    for (const i of [5, 10, 15]) k.box(4.05 - i * 0.12, 0.09, 4.05 - i * 0.12, GREEN, { p: [0, i, 0], r: [0, i * 0.055, 0], glow: 1.6 });
    k.cyl(0.03, 0.09, 3, WHITE, { p: [0, 16, 0] }).add(sphere(0.16), GREEN, { p: [0, 19, 0], glow: 3 });
    return { geo: k.build(), height: 17, radius: 3.6 };
  },
  'urri-pay': () => {
    const k = new Kit(151);
    for (let i = 0; i < 9; i++) k.cyl(2.1, 2.1, 0.62, i % 2 ? DARK : STONE, { p: [Math.sin(i * 1.1) * 0.3, i * 0.72, Math.cos(i * 1.1) * 0.3], facade: 0 }, 40)
      .add(torus(2.12, 0.04), '#ff9f5a', { p: [Math.sin(i * 1.1) * 0.3, i * 0.72 + 0.31, Math.cos(i * 1.1) * 0.3], r: [Math.PI / 2, 0, 0], glow: 0.7 });
    return { geo: k.build(), height: 7, radius: 3 };
  },
  'urri-insurance': () => {
    const k = new Kit(161).cyl(3.4, 3.4, 0.3, STONE, {}, 40); pitchedHouse(k, 0, 0, 1.7, WHITE);
    for (let i = 0; i < 8; i++) k.add(torus(3.3, 0.045, Math.PI), '#ff9f5a', { p: [0, 0.3, 0], r: [0, (i * Math.PI) / 8, 0], glow: 0.75 });
    for (const y of [0.8, 2]) k.add(torus(Math.sqrt(3.3 ** 2 - y * y), 0.04), '#ff9f5a', { p: [0, y + 0.3, 0], r: [Math.PI / 2, 0, 0], glow: 0.75 });
    return { geo: k.build(), height: 4, radius: 3.6 };
  },
  'urri-media': () => {
    const k = new Kit(171).box(6.4, 4.2, 5, INK, { facade: 1 }).box(3, 7.4, 3, DARK, { p: [-1.6, 0, -0.8], facade: 1 });
    k.box(4.6, 2.5, 0.12, CORAL, { p: [0.4, 1.1, 2.58], glow: 0.9 }).extrude([[-0.5, -0.6], [-0.5, 0.6], [0.6, 0]], 0.1, WHITE, { p: [0.4, 2.35, 2.72], glow: 1.4 });
    k.box(0.12, 1.9, 3.2, YELLOW, { p: [3.26, 1.6, 0], glow: 0.7 }).box(2.6, 1.8, 0.1, LILAC, { p: [-1.6, 5.1, 0.75], glow: 0.9 });
    k.cyl(0.05, 0.12, 3.2, WHITE, { p: [-1.6, 7.4, -0.8] }).add(sphere(0.14), CORAL, { p: [-1.6, 10.6, -0.8], glow: 3.2 });
    return { geo: k.build(), height: 8, radius: 4.2 };
  },
  'urri-solutions': () => {
    const k = new Kit(181);
    for (const [x, h] of [[-2.5, 5.2], [0, 7], [2.5, 4.4]]) {
      k.box(2.1, h, 4.4, INK, { p: [x, 0, 0] });
      for (let y = 0.5; y < h - 0.2; y += 0.55) k.box(1.6, 0.08, 0.06, y % 1.1 < 0.55 ? BLUE : GREEN, { p: [x, y, 2.22], glow: 1.5 });
      k.box(2.15, 0.08, 4.45, BLUE, { p: [x, h, 0], glow: 0.8 });
    }
    return { geo: k.build(), height: 7, radius: 4.2 };
  },
  'urri-care': () => {
    const k = new Kit(191).cyl(3.4, 3.6, 1.8, WHITE, { facade: 2 }, 48).cyl(3.9, 3.9, 0.22, WHITE, { p: [0, 1.8, 0] }, 48);
    k.add(dome(2.2, 40), '#8fa3ff', { p: [0, 2, 0], glow: 0.35 });
    k.box(0.5, 1.7, 0.4, CORAL, { p: [0, 4.4, 0], glow: 1.3 }).box(1.7, 0.5, 0.4, CORAL, { p: [0, 5, 0], glow: 1.3 });
    return { geo: k.build(), height: 5.5, radius: 4 };
  },
};

export const makeBuilding = (slug: string): Building | undefined => make[slug]?.();

/** How much of each building is lit, by status. */
export const litByStatus: Record<Status, number> = { active: 0.8, launching: 0.55, soon: 0.13, regulated: 0.08, development: 0.12 };
