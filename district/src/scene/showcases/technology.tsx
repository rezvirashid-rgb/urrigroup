import * as THREE from 'three';
import { ball, define, dome, fade, K, size, V } from './define';
import { person, plinth, tree } from './props';
import { beat, BLUE, CORAL, GREEN, INK, LILAC, PURPLE, smooth, STONE, WHITE, YELLOW } from './shared';
import type { V3 } from '../kit';

const TOWERS: [number, number][] = [[-2.8, 5], [0, 6.8], [2.8, 4.2]];
const NODES: V3[] = [[-3.4, 1.6, 3], [-1.5, 3, 2.6], [0.2, 1.3, 3.4], [1.7, 2.9, 2.4], [3.5, 1.7, 3.1]];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3], [0, 2], [2, 4]];
/** Urri Solutions: server towers with software writing itself and systems linking up. */
export const Solutions = define(YELLOW, 0.13, () => {
  const base = plinth(), always: Record<string, { kit: ReturnType<typeof K>; p: V3 }> = {};
  TOWERS.forEach(([x, h], i) => { const k = K().box(2.1, h, 3, INK).box(2.15, 0.08, 3.05, BLUE, { p: [0, h, 0], glow: 0.8 }); for (let y = 0.5; y < h - 0.2; y += 0.55) k.box(1.6, 0.08, 0.06, y % 1.1 < 0.55 ? BLUE : GREEN, { p: [0, y, 1.52], glow: 1.5 }); always['tower' + i] = { kit: k, p: [x, 0.3, -2.6] }; });
  const win = K().box(4.4, 2.8, 0.12, INK).box(4.4, 0.34, 0.14, PURPLE, { p: [0, 2.46, 0] }); [CORAL, YELLOW, GREEN].forEach((c, i) => win.box(0.13, 0.13, 0.03, c, { p: [-2 + i * 0.24, 2.56, 0.08], glow: 1.2 }));
  const lines: [number, number, string][] = [[0, 1.5, LILAC], [0.4, 2.2, BLUE], [0.4, 1.3, WHITE], [0.8, 1.9, GREEN], [0.8, 1.1, YELLOW], [0.4, 0.8, WHITE], [0, 0.5, LILAC]];
  return {
    base, always,
    live: { win: { kit: win, p: [0, 0.75, 1.9] }, ...Object.fromEntries(lines.map(([x, , c], i) => ['win/l' + i, { kit: K().box(1, 0.13, 0.04, c, { p: [0.5, 0, 0], glow: 0.9 }), p: [-1.95 + x, 2.12 - i * 0.28, 0.09] as V3 }])), 'win/caret': { kit: K().box(0.06, 0.2, 0.04, WHITE, { glow: 2.4 }), p: [0, 0, 0.1] }, 'win/run': { kit: K().add(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 28).rotateX(Math.PI / 2), GREEN, { glow: 0.7 }).extrude([[-0.13, -0.2], [0.22, 0], [-0.13, 0.2]], 0.06, WHITE, { p: [0, 0, 0.06], glow: 1.2 }), p: [1.55, 0.6, 0.12] },
      net: {}, ...Object.fromEntries(NODES.map((p, i) => ['net/n' + i, { kit: K().add(new THREE.BoxGeometry(0.7, 0.7, 0.7), [CORAL, BLUE, YELLOW, GREEN, LILAC][i], { glow: 0.5 }).add(new THREE.BoxGeometry(0.4, 0.4, 0.74), WHITE, { glow: 0.4 }), p }])), 'net/links': LINKS.reduce((k, [a, b]) => k.bar(NODES[a], NODES[b], 0.045, WHITE, { glow: 0.7 }), K()), ...Object.fromEntries(LINKS.map((_, i) => ['net/d' + i, K().add(ball(0.12), YELLOW, { glow: 3 })])) },
    idle: (o, t, e) => { TOWERS.forEach(([x], i) => { o['tower' + i].position.y = 0.3 + e * (0.35 + Math.sin(t * 0.9 + i * 1.4) * 0.25); o['tower' + i].position.x = x * (1 + e * 0.12); }); },
    frame: (o, { w, e, t }) => {
      size(o.win, e * (1 - w[1]) * (0.85 + w[0] * 0.25)); const u = beat(7), n = u * 9.5; lines.forEach(([x, l], i) => { const k = Math.min(Math.max(n - i, 0), 1); const q = o['win/l' + i]; q.visible = k > 0.01; q.scale.x = Math.max(l * k, 0.01); if (k > 0 && (k < 1 || i === lines.length - 1)) { o['win/caret'].position.set(-1.88 + x + l * k, 2.08 - i * 0.28, 0.1); } }); o['win/caret'].visible = Math.sin(t * 9) > -0.2;
      const r = smooth((n - 7.2) * 2) * (1 - smooth((u - 0.95) * 20)); size(o['win/run'], r * (1 + Math.sin(t * 6) * 0.06));
      size(o.net, e * w[1]); NODES.forEach((p, i) => { o['net/n' + i].rotation.set(0, t * 0.6 + i, 0); o['net/n' + i].position.y = p[1]; }); LINKS.forEach(([a, b], i) => { o['net/d' + i].position.lerpVectors(V(...NODES[a]), V(...NODES[b]), beat(1.8, i * 0.29)); });
    },
  };
}, 0);

const heart = () => { const s = new THREE.Shape(); s.moveTo(0, -0.8); s.bezierCurveTo(-1.4, 0.15, -0.85, 1.1, 0, 0.45); s.bezierCurveTo(0.85, 1.1, 1.4, 0.15, 0, -0.8); return new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 16 }); };
const pulseY = (x: number) => { const f = ((x % 2) + 2) % 2; return f > 0.8 && f < 0.9 ? -0.15 : f >= 0.9 && f < 1.02 ? 0.85 : f >= 1.02 && f < 1.14 ? -0.4 : f > 1.35 && f < 1.55 ? 0.18 : 0; };
/** Urri Care (still a plan): a wellness pavilion with heart, companionship and data. */
export const Care = define('#8fa3ff', 0.12, () => {
  const base = plinth().cyl(2.9, 3.1, 1.7, WHITE, { p: [0, 0.3, -1.5], facade: 2 }, 48).cyl(3.4, 3.4, 0.22, WHITE, { p: [0, 2, -1.5] }, 48).box(9, 0.04, 0.9, LILAC, { p: [0, 0.3, 3.8], glow: 0.2 }).box(1.4, 0.12, 0.5, WHITE, { p: [-3.4, 0.7, 2.8] }).box(0.1, 0.4, 0.4, STONE, { p: [-3.9, 0.3, 2.8] }).box(0.1, 0.4, 0.4, STONE, { p: [-2.9, 0.3, 2.8] });
  tree(base, -4, 1.4, 1, 0.3); tree(base, 4.1, 1.4, 1, 0.3);
  const cap = K().add(dome(2, 40), '#8fa3ff', { glow: 0.35 }).box(0.5, 1.7, 0.4, CORAL, { p: [0, 2.2, 0], glow: 1.1 }).box(1.7, 0.5, 0.4, CORAL, { p: [0, 2.8, 0], glow: 1.1 });
  const helix = K(); for (let i = 0; i < 22; i++) { const a = i * 0.42, y = i * 0.145, x = Math.cos(a) * 0.6, z = Math.sin(a) * 0.6; helix.add(ball(0.12), CORAL, { p: [x, y, z], glow: 0.8 }).add(ball(0.12), BLUE, { p: [-x, y, -z], glow: 0.8 }); if (i % 2 === 0) helix.bar([x, y, z], [-x, y, -z], 0.045, WHITE, { glow: 0.5 }); }
  const cane = K().cyl(0.025, 0.025, 0.55, WHITE, {}, 8);
  return {
    plan: true, base, always: { cap: { kit: cap, p: [0, 2.2, -1.5] } },
    live: { heart: { kit: K().add(heart(), CORAL, { glow: 0.7 }), p: [0, 3.9, -0.9] }, ...Object.fromEntries(Array.from({ length: 30 }, (_, i) => ['e' + i, { geo: new THREE.SphereGeometry(0.07, 8, 6), fx: [3, 0.9, 1] as V3 }])), elder: person(LILAC), cane, helper: person(GREEN), helix: { kit: helix, p: [3.3, 0.5, 2.2] }, ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => ['bit' + i, K().add(new THREE.OctahedronGeometry(0.1), YELLOW, { glow: 2 })])) },
    idle: (o, _t, e) => { o.cap.position.set(0, 2.2 + e * 0.1, -1.5 - e * 0.2); o.cap.scale.setScalar(1 - e * 0.3); },
    frame: (o, { w, e, t }) => {
      const b = beat(1.1), thump = Math.exp(-b * 9) + Math.exp(-Math.abs(b - 0.28) * 14) * 0.6; o.heart.position.z = 1.4; o.heart.position.y = 3.3; size(o.heart, e * (0.35 + w[0] * 0.65) * (1 + thump * 0.13));
      for (let i = 0; i < 30; i++) { const x = -3 + i * 0.207; o['e' + i].position.set(x, 1.35 + pulseY(x + t * 1.8) * 0.9, 2.1); fade(o['e' + i], w[0] * (0.35 + 0.65 * (i / 30))); }
      const v = Math.sin(t * 0.28), x = v * 2.3, d = Math.cos(t * 0.28) > 0 ? 1 : -1; o.elder.position.set(x, 0.34 + Math.abs(Math.sin(t * 2.2)) * 0.02, 3.8); o.elder.rotation.z = -0.1 * d; o.helper.position.set(x - 0.4 * d, 0.34 + Math.abs(Math.sin(t * 2.2 + 1)) * 0.03, 3.65); o.cane.position.set(x + 0.28 * d, 0.34, 3.95); o.cane.rotation.z = Math.sin(t * 2.2) * 0.12; const s = e * (1 + w[1] * 0.25); size(o.elder, s * 0.95); size(o.helper, s * 1.1); size(o.cane, s);
      o.helix.rotation.y = t * 0.7; size(o.helix, e * (0.65 + w[2] * 0.45)); for (let i = 0; i < 8; i++) { const q = beat(3.4, i / 8), a = i * 0.8 + t; o['bit' + i].position.set(3.3 + Math.cos(a) * (1.7 - q), 0.6 + q * 3, 2.2 + Math.sin(a) * (1.7 - q)); size(o['bit' + i], w[2] * Math.sin(q * Math.PI) * 1.2); }
    },
  };
});
