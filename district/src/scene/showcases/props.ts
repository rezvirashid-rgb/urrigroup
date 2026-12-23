/** Props shared by several buildings. */
import * as THREE from 'three';
import type { Kit } from '../kit';
import { ball, K } from './define';
import { BLUE, CORAL, INK, PURPLE, STEEL, STONE, WHITE, YELLOW } from './shared';

export const SKIN = '#d9a889';
export const person = (c: string, hat?: string) => {
  const k = K().add(new THREE.CapsuleGeometry(0.15, 0.34, 4, 10), c, { p: [0, 0.34, 0] }).add(ball(0.125), SKIN, { p: [0, 0.82, 0] });
  return hat ? k.add(new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat, { p: [0, 0.84, 0], glow: 0.35 }) : k;
};
export const tree = (k: Kit, x: number, z: number, s = 1, y = 0) => k.cyl(0.06 * s, 0.09 * s, 0.6 * s, '#4a3a55', { p: [x, y, z] }, 6).add(new THREE.IcosahedronGeometry(0.5 * s, 1), '#2f6e62', { p: [x, y + 0.95 * s, z] });
export const house = (k: Kit, x: number, z: number, s: number, c = WHITE, roof = CORAL, y = 0) =>
  k.box(1.5 * s, s, 1.4 * s, c, { p: [x, y, z], facade: 1 }).extrude([[-0.95 * s, 0], [0.95 * s, 0], [0, 0.75 * s]], 1.6 * s, roof, { p: [x, y + s, z] });
/** Drives along +x. */
export const truck = (c: string, long = 2) => {
  const k = K().box(long, 1, 0.85, c, { p: [-0.3, 0.28, 0] }).box(0.62, 0.8, 0.8, WHITE, { p: [long / 2 + 0.08, 0.25, 0] }).box(0.06, 0.3, 0.68, INK, { p: [long / 2 + 0.39, 0.66, 0] }).box(0.05, 0.1, 0.65, YELLOW, { p: [long / 2 + 0.4, 0.34, 0], glow: 3 });
  for (const x of [-long / 2 + 0.05, long / 2 - 0.5, long / 2 + 0.1]) for (const z of [-0.42, 0.42]) k.add(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 16).rotateX(Math.PI / 2), INK, { p: [x, 0.2, z] });
  return k;
};
export const crate = (c: string, s = 0.5) => K().box(s, s * 0.85, s, c).box(s * 1.03, s * 0.87, s * 0.2, WHITE);
export const phone = () => K().box(1.5, 2.9, 0.18, INK).box(1.34, 2.62, 0.03, '#2d2372', { p: [0, 0.14, 0.1], glow: 0.6 });
export const tick = (c: string, s = 1) => K().bar([-0.2 * s, 0.17 * s, 0], [-0.04 * s, 0, 0], 0.09 * s, c, { glow: 2 }).bar([-0.04 * s, 0, 0], [0.3 * s, 0.42 * s, 0], 0.09 * s, c, { glow: 2 });
export const gear = (r: number, n: number, c: string) => {
  const k = K().add(new THREE.CylinderGeometry(r, r, 0.24, 36).rotateX(Math.PI / 2), c, { glow: 0.25 }).add(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.27, 24).rotateX(Math.PI / 2), INK);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.add(new THREE.BoxGeometry(r * 0.3, r * 0.3, 0.24), c, { p: [Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 0], r: [0, 0, a], glow: 0.25 }); }
  return k;
};
export const rotor = (r: number) => {
  const k = K().add(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 14).rotateX(Math.PI / 2), WHITE);
  for (let i = 0; i < 3; i++) k.add(new THREE.BoxGeometry(0.2, r, 0.05).translate(0, r / 2, 0), WHITE, { r: [0, 0, (i * Math.PI * 2) / 3] });
  return k;
};
export function scaffold(w: number, d: number, y0: number, y1: number, x = 0, z = 0, k = K()) {
  const X = w / 2 + 0.25, Z = d / 2 + 0.25;
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) if (sx || sz) k.bar([x + sx * X, y0, z + sz * Z], [x + sx * X, y1, z + sz * Z], 0.07, STEEL).box(0.14, 0.14, 0.14, YELLOW, { p: [x + sx * X, y1, z + sz * Z], glow: 1.6 });
  for (let y = y0 + 0.9; y <= y1; y += 0.9) for (const s of [-1, 1]) k.box(w + 0.6, 0.05, 0.28, STEEL, { p: [x, y, z + s * Z] }).box(0.28, 0.05, d + 0.6, STEEL, { p: [x + s * X, y, z] });
  return k;
}
export const plinth = () => K().box(9.4, 0.3, 9.4, STONE);
export { BLUE, CORAL, INK, PURPLE, STEEL, STONE, WHITE, YELLOW };
