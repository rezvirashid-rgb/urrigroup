import * as THREE from 'three';
import { arc, define, ends, fade, hoop, K, ringGeo, size } from './define';
import { house, person, plinth, tick } from './props';
import { beat, BLUE, CORAL, DARK, GREEN, INK, LILAC, PURPLE, smooth, STONE, WHITE, YELLOW } from './shared';
import type { V3 } from '../kit';

const AMBER = '#ff9f5a';
const coin = () => K().add(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 28).rotateX(Math.PI / 2), YELLOW, { glow: 0.7 }).add(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 24).rotateX(Math.PI / 2), '#c98f12', { glow: 0.4 });

/** Urri Pay (planned, needs approval): a tower of coins, a tap to pay, money sent home. */
export const Pay = define(AMBER, 0.08, () => {
  const base = plinth(), always: Record<string, { kit: ReturnType<typeof K>; p: V3 }> = {};
  for (let i = 0; i < 9; i++) always['disc' + i] = { kit: K().cyl(1.8, 1.8, 0.6, i % 2 ? DARK : STONE, {}, 40).add(hoop(1.82, 0.04), AMBER, { p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0], glow: 0.7 }).box(0.5, 0.25, 0.05, AMBER, { p: [0, 0.17, 1.79], glow: 0.6 }), p: [0, 0.3 + i * 0.7, -2.4] };
  base.box(1.5, 0.9, 1.1, DARK, { p: [-2.6, 0.3, 2.9] }); house(base, 0.9, 3, 0.75, WHITE, CORAL, 0.3); house(base, 4, 3, 0.75, WHITE, PURPLE, 0.3);
  const path = arc([0.9, 1.7, 3], [4, 1.7, 3], 2.3);
  const term = K().box(0.95, 0.2, 1.2, INK, { r: [0.25, 0, 0] }).box(0.7, 0.03, 0.45, GREEN, { p: [0, 0.27, -0.2], r: [0.25, 0, 0], glow: 0.9 }), card = K().box(1, 0.06, 0.64, PURPLE, { glow: 0.3 }).box(0.2, 0.07, 0.16, YELLOW, { p: [-0.28, 0, 0], glow: 0.6 }).box(1.01, 0.065, 0.1, LILAC, { p: [0, 0, 0.18], glow: 0.5 });
  return {
    base, always, live: { term: { kit: term, p: [-2.6, 1.22, 2.9] }, card, ok: { kit: tick(GREEN, 1.3), p: [-2.6, 2.7, 2.8] }, ...Object.fromEntries([0, 1, 2].map((i) => ['wave' + i, { geo: ringGeo(0.6), p: [-2.6, 1.7, 2.9] as V3, r: [-Math.PI / 2, 0, 0] as V3, fx: [0.8, 2.6, 1.6] as V3 }])), ...Object.fromEntries([0, 1, 2, 3].map((i) => ['coin' + i, coin()])), trail: { geo: new THREE.TubeGeometry(path, 40, 0.025, 6), fx: [2.6, 1.6, 0.6] } },
    idle: (o, t, e) => { for (let i = 0; i < 9; i++) { const d = o['disc' + i], a = i * 1.1 + t * 0.25 * e; d.position.set(Math.sin(a) * (0.28 + e * 0.35), 0.3 + i * (0.7 + e * 0.12), -2.4 + Math.cos(a) * (0.28 + e * 0.35)); d.rotation.y = e * Math.sin(t * 0.5 + i) * 0.5; } },
    frame: (o, { w, e, t }) => {
      const u = beat(3.6), near = smooth(u * 4) - smooth((u - 0.5) * 3); size(o.term, e * (0.95 + w[0] * 0.3)); o.card.position.set(-2.6 - (1 - near) * 0.5, 1.95 + (1 - near) * 0.9, 2.95); o.card.rotation.set(0.25, 0, (1 - near) * 0.5); size(o.card, e * (0.9 + w[0] * 0.25));
      for (let i = 0; i < 3; i++) { const v = Math.max(u - 0.24 - i * 0.06, 0) * 2.4; o['wave' + i].scale.setScalar(0.5 + v); fade(o['wave' + i], v > 0 ? Math.max(1 - v, 0) * w[0] : 0); } size(o.ok, e * smooth((u - 0.36) * 8) * (1 - smooth((u - 0.86) * 8)) * (0.6 + w[0] * 0.6)); o.ok.rotation.y = Math.sin(t) * 0.3;
      for (let i = 0; i < 4; i++) { const v = beat(4.4, i / 4), c = o['coin' + i]; path.getPoint(v, c.position); c.rotation.y = t * 3 + i; size(c, e * ends(v, 9) * (0.7 + w[1] * 0.55)); } fade(o.trail, e * (0.15 + w[1] * 0.55));
    },
  };
});

/** Urri Insurance (planned, needs approval): a home under a dome, a family under an umbrella. */
export const Insurance = define(AMBER, 0.08, () => {
  const base = plinth().cyl(3.1, 3.2, 0.2, DARK, { p: [0, 0.3, -1.4] }, 48); house(base, 0, -1.4, 1.6, WHITE, CORAL, 0.5);
  const cage = K(); for (let i = 0; i < 8; i++) cage.add(hoop(3, 0.045, Math.PI), AMBER, { r: [0, (i * Math.PI) / 8, 0], glow: 0.75 }); for (const y of [0.8, 1.9]) cage.add(hoop(Math.sqrt(9 - y * y), 0.04), AMBER, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], glow: 0.75 });
  const canopy = K().cyl(0.04, 0.04, 2, WHITE, { p: [0, -1.9, 0] }, 8); for (let i = 0; i < 8; i++) canopy.add(new THREE.SphereGeometry(1.5, 4, 8, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.15), i % 2 ? PURPLE : LILAC, { p: [0, -0.9, 0], glow: 0.3 }).add(new THREE.SphereGeometry(1.48, 4, 8, (i / 8) * Math.PI * 2, Math.PI / 4, 0, 1.15).scale(-1, 1, 1), '#3b2a72', { p: [0, -0.9, 0] });
  const drops = 14;
  return {
    base, always: { cage: { kit: cage, p: [0, 0.45, -1.4] } },
    live: { shield: { geo: new THREE.SphereGeometry(3.02, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), p: [0, 0.45, -1.4], fx: [1.6, 0.9, 0.4] }, canopy: { kit: canopy, p: [2.9, 2.55, 3] }, dad: { kit: person(BLUE), p: [2.5, 0.3, 3] }, mum: { kit: person(CORAL), p: [3.3, 0.3, 3.05] }, kid: { kit: person(YELLOW), p: [2.9, 0.3, 3.35] }, ...Object.fromEntries(Array.from({ length: drops }, (_, i) => ['drop' + i, K().add(new THREE.CapsuleGeometry(0.05, 0.22, 3, 8), BLUE, { glow: 1.1 })])), ...Object.fromEntries([0, 1, 2, 3].map((i) => ['splash' + i, { geo: ringGeo(0.5), fx: [2.4, 1.6, 0.8] as V3 }])) },
    idle: (o, t, e) => { o.cage.rotation.y = t * 0.08 * e; },
    frame: (o, { w, e, t }) => {
      fade(o.shield, e * (0.04 + w[1] * (0.1 + 0.05 * Math.sin(t * 3))));
      const k = 0.3 + 0.7 * smooth(Math.sin(t * 0.8) + 0.9); const s = e * (0.85 + w[0] * 0.3); o.canopy.visible = e > 0.01; o.canopy.scale.set(s * k, s, s * k); o.canopy.rotation.z = Math.sin(t) * 0.05; size(o.dad, s * 1.15); size(o.mum, s * 1.05); size(o.kid, s * 0.75); o.kid.position.y = 0.3 + Math.abs(Math.sin(t * 3)) * 0.12;
      for (let i = 0; i < drops; i++) { const v = beat(1.7, (i * 0.37) % 1), a = i * 2.4, r = 0.4 + ((i * 7) % 10) * 0.23, top = 0.45 + Math.sqrt(Math.max(9 - r * r, 0)); const hit = 0.72, d = o['drop' + i]; const out = v > hit ? (v - hit) / (1 - hit) : 0; d.position.set(Math.cos(a) * (r + out * 0.9), v < hit ? top + 0.25 + (1 - v / hit) * 5 : top + 0.25 + Math.sin(out * Math.PI) * 0.35 - out * 0.3, -1.4 + Math.sin(a) * (r + out * 0.9)); size(d, w[1] * (1 - out)); if (i < 4) { const p = o['splash' + i]; p.position.set(Math.cos(a) * r, top + 0.06, -1.4 + Math.sin(a) * r); p.lookAt(p.position.x * 2, p.position.y * 2, p.position.z * 2); p.scale.setScalar(0.2 + out); fade(p, out > 0 ? (1 - out) * w[1] : 0); } }
    },
  };
});
