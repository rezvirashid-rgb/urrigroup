import * as THREE from 'three';
import { ball, define, dome, ends, fade, hoop, K, ringGeo, size, arc, type Parts } from './define';
import { crate, person, phone, plinth, scaffold, tree, truck } from './props';
import { beat, BLUE, CORAL, DARK, GREEN, INK, LILAC, PURPLE, smooth, STEEL, STONE, WHITE, YELLOW } from './shared';
import type { V3 } from '../kit';

const many = (n: number, name: string, f: (i: number) => Parts[string]): Parts => Object.fromEntries(Array.from({ length: n }, (_, i) => [name + i, f(i)]));

/** Urri Trade: a small port. Import and export run the same crane in opposite directions. */
export const Trade = define(YELLOW, 0.13, () => {
  const cols = [CORAL, PURPLE, BLUE, YELLOW, GREEN, WHITE], base = plinth();
  for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < 1 + ((x * 2 + z * 5) % 3); y++) base.box(2.1, 0.8, 0.85, cols[(x + z * 2 + y * 3) % 6], { p: [-2.5 + x * 2.5, 0.3 + y * 0.82, -3.9 + z * 1.1] });
  base.box(9.4, 0.04, 3, '#1f3fae', { p: [0, 0.3, 3.1], glow: 0.35 });
  for (const x of [-4.2, 4.2]) { for (const z of [-0.6, 1.2]) base.bar([x, 0.3, z], [x, 6, z], 0.28, CORAL); base.bar([x, 6, -3.6], [x, 6, 4.4], 0.32, CORAL); }
  const ship = K().extrude([[-2.6, 0.75], [2.3, 0.75], [3, 1.05], [2.2, 0], [-2.3, 0]], 1.5, INK).box(5, 0.08, 1.4, CORAL, { p: [-0.2, 0.72, 0] }).box(0.9, 1.3, 1.1, WHITE, { p: [-1.95, 0.78, 0], facade: 1 }).cyl(0.16, 0.2, 0.6, CORAL, { p: [-1.95, 2.08, 0] }, 14);
  for (let i = 0; i < 3; i++) ship.box(1.05, 0.55, 0.62, cols[i], { p: [-0.7 + i * 1.15, 0.8, -0.33] });
  return {
    base,
    always: { trolley: K().box(8.6, 0.4, 0.5, CORAL).box(1, 0.6, 0.9, WHITE, { p: [0.5, -0.55, 0], glow: 0.6 }) },
    live: { ship: { kit: ship, p: [0, 0.25, 3.2] }, cable: { geo: new THREE.CylinderGeometry(0.03, 0.03, 1, 6).translate(0, -0.5, 0) }, load: K().box(2, 0.75, 0.8, YELLOW), ...many(4, 'arrow', () => ({ kit: K().extrude([[-0.3, -0.35], [0.3, 0], [-0.3, 0.35], [-0.1, 0]], 0.1, YELLOW, { r: [Math.PI / 2, 0, 0], glow: 1.6 }) })) },
    idle: (o, t, e) => { if (e < 0.01) o.trolley.position.set(0, 6, Math.sin(t * 0.2) * 2); },
    frame: (o, { w, e, t }) => {
      const out = w[1] > w[0], u0 = beat(8), u = out ? 1 - u0 : u0;   // import: ship to yard. export: yard to ship.
      const go = smooth((u - 0.3) * 2.6), z = 3.2 - go * 5.2, lift = smooth(u * 5) - smooth((u - 0.75) * 5), y = 1.35 + lift * 2.9 + (1 - go) * 0.2;
      o.trolley.position.set(0, 6, z); o.load.position.set(0.5, y, z); size(o.load, e * ends(u0, 14)); o.cable.position.set(0.5, 5.5, z); o.cable.scale.y = Math.max(4.7 - y, 0.1);
      o.ship.position.y = 0.25 + Math.sin(t * 1.1) * 0.05; o.ship.rotation.x = Math.sin(t * 0.9) * 0.02; o.ship.position.x = (1 - e) * -4;
      for (let i = 0; i < 4; i++) { const v = beat(3, i / 4), a = o['arrow' + i], f = out ? 1 - v : v; a.position.set(3.2, 0.5, 3.8 - f * 5); a.rotation.y = out ? -Math.PI / 2 : Math.PI / 2; size(a, ends(v, 5) * Math.max(w[0], w[1])); }
    },
  };
});

const shirt = (c: string) => K().extrude([[-0.28, 0], [0.28, 0], [0.28, 0.5], [0.46, 0.36], [0.58, 0.52], [0.26, 0.82], [0.1, 0.76], [-0.1, 0.76], [-0.26, 0.82], [-0.58, 0.52], [-0.46, 0.36], [-0.28, 0.5]], 0.07, c, { glow: 0.3 }).bar([0, 0.76, 0], [0, 1.02, 0], 0.035, WHITE);
/** Urri Manufacturing: a garment factory, from cloth to finished shirt. */
export const Manufacturing = define(YELLOW, 0.13, () => {
  const base = plinth().box(8, 2.4, 0.25, STONE, { p: [0, 0.3, -4], facade: 1 }).box(0.25, 2.4, 3.4, STONE, { p: [-3.9, 0.3, -2.4], facade: 1 }).box(0.25, 2.4, 3.4, STONE, { p: [3.9, 0.3, -2.4], facade: 1 });
  for (let i = 0; i < 4; i++) base.box(1.2, 0.6, 0.6, DARK, { p: [-2.7 + i * 1.8, 0.3, -2.6] }).box(0.35, 0.3, 0.2, WHITE, { p: [-2.7 + i * 1.8, 0.9, -2.6] });
  for (const z of [-3.4, -1.6]) base.cyl(0.32, 0.42, 6, WHITE, { p: [4.45, 0.3, z] }).cyl(0.35, 0.35, 0.3, CORAL, { p: [4.45, 5.8, z], glow: 1 });
  base.box(8.4, 0.09, 0.09, STEEL, { p: [0, 2.95, 0.7] }).box(0.1, 2.7, 0.1, STEEL, { p: [-4.1, 0.3, 0.7] }).box(0.1, 2.7, 0.1, STEEL, { p: [4.1, 0.3, 0.7] });
  base.box(2.4, 0.7, 1.4, DARK, { p: [-2.9, 0.3, 3] }).box(2.3, 0.04, 1.3, LILAC, { p: [-2.9, 1, 3], glow: 0.3 }).add(new THREE.CylinderGeometry(0.3, 0.3, 1.5, 20).rotateX(Math.PI / 2), CORAL, { p: [-4.1, 1.3, 3] });
  const roof = K(); for (let i = 0; i < 4; i++) roof.extrude([[0, 0], [2, 0], [2, 1.3]], 3.6, DARK, { p: [-4 + i * 2, 0, 0] }).box(0.05, 1, 3.3, YELLOW, { p: [-1.98 + i * 2, 0.15, 0], glow: 0.55 });
  const sew = K().box(2.5, 0.28, 0.9, WHITE).box(0.5, 1.4, 0.7, WHITE, { p: [0.9, 0.28, 0] }).box(2.1, 0.46, 0.6, WHITE, { p: [0.05, 1.45, 0] }).box(0.45, 0.65, 0.5, PURPLE, { p: [-0.85, 1.05, 0] }).cyl(0.1, 0.14, 0.34, CORAL, { p: [0.3, 1.9, 0], glow: 0.5 }, 14).box(2.5, 0.03, 0.5, CORAL, { p: [-0.4, 0.3, 0.1], glow: 0.3 });
  const wheel = K().add(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 24).rotateZ(Math.PI / 2), PURPLE).box(0.16, 0.1, 0.1, YELLOW, { p: [0.02, 0.22, 0], glow: 1 });
  return {
    base, scaffold: scaffold(8, 3.4, 0.3, 3.2, 0, -2.4), always: { roof: { kit: roof, p: [0, 2.7, -2.4] } },
    live: { cutter: K().box(0.12, 0.6, 1.6, STEEL, { p: [0, 0.35, 0] }).box(0.4, 0.3, 0.4, YELLOW, { p: [0, 0.5, 0], glow: 0.4 }).box(0.03, 0.4, 0.5, WHITE, { p: [0, 0, 0], glow: 1.4 }), laser: { geo: new THREE.PlaneGeometry(1.8, 0.05).rotateX(-Math.PI / 2), fx: [3, 0.6, 0.6] },
      sew: { kit: sew, p: [0.6, 0.3, 3.1] }, 'sew/wheel': { kit: wheel, p: [1.24, 1.6, 0] }, 'sew/needle': { kit: K().cyl(0.03, 0.01, 0.6, STEEL, {}, 8), p: [-0.85, 0.5, 0] }, ...many(7, 'shirt', (i) => shirt([CORAL, BLUE, YELLOW, GREEN, WHITE, LILAC, CORAL][i])) },
    idle: (o, _t, e) => { o.roof.position.y = 2.7 + e * 3.6; o.roof.rotation.x = -e * 0.12; },
    frame: (o, { w, e, t }) => {
      const x = -2.9 + Math.sin(t * (0.7 + w[0])) * 0.95; o.cutter.position.set(x, 1.05, 3); size(o.cutter, e * (0.85 + w[0] * 0.25)); o.laser.position.set(-2.9, 1.06, 3 + Math.sin(t * 0.5) * 0.4); fade(o.laser, w[0]);
      size(o.sew, e * (0.8 + w[1] * 0.35)); o['sew/wheel'].rotation.x = t * (2 + w[1] * 7); o['sew/needle'].position.y = 0.55 + Math.abs(Math.sin(t * (3 + w[1] * 7))) * 0.42;
      for (let i = 0; i < 7; i++) { const v = beat(14 - w[2] * 4, i / 7), s = o['shirt' + i]; s.position.set(-4 + v * 8, 1.93 - w[2] * 0.12, 0.7); s.rotation.set(0, Math.sin(t * 1.4 + i) * 0.4 * (0.4 + w[2]), Math.sin(t * 2 + i) * 0.05); size(s, e * ends(v, 12) * (1 + w[2] * 0.12)); }
    },
  };
});

/** Urri Agro: from greenhouse to market to packaged food. */
export const Agro = define(YELLOW, 0.13, () => {
  const base = plinth(), cover = K();
  for (let i = 0; i < 3; i++) {
    base.box(2.2, 0.14, 4.4, '#4a3a55', { p: [-3.1 + i * 2.6, 0.3, -2.2] });
    for (let z = 0; z < 5; z++) for (const x of [-0.55, 0, 0.55]) base.add(new THREE.IcosahedronGeometry(0.2, 0), (z + i) % 3 ? GREEN : '#8fd06a', { p: [-3.1 + i * 2.6 + x, 0.62, -3.9 + z * 0.85], glow: 0.2 }).add(ball(0.07), i === 1 ? YELLOW : CORAL, { p: [-3 + i * 2.6 + x, 0.78, -3.8 + z * 0.85], glow: 0.8 });
    const g = new THREE.CylinderGeometry(1.15, 1.15, 4.6, 20, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2); g.computeBoundingBox(); g.translate(0, -g.boundingBox!.min.y, 0);
    cover.add(g, '#2f7d5e', { p: [-3.1 + i * 2.6, 0, 0], glow: 0.5 }); for (let z = -2; z <= 2; z++) cover.add(hoop(1.17, 0.035, Math.PI), WHITE, { p: [-3.1 + i * 2.6, 0, z] });
  }
  for (const z of [-3.4, -1.2]) base.cyl(0.85, 0.85, 3.4, WHITE, { p: [4.1, 0.3, z] }).add(dome(0.85), GREEN, { p: [4.1, 3.7, z], glow: 0.3 });
  for (let r = 0; r < 3; r++) base.box(4, 0.1, 0.4, '#4a3a55', { p: [-2.5, 0.3, 1.5 + r * 0.95] });
  base.box(4, 0.5, 0.8, DARK, { p: [2.4, 0.3, 3.5] }).box(4, 0.05, 0.6, '#4a4269', { p: [2.4, 0.8, 3.5] });
  // Market stall
  base.box(1.6, 0.7, 0.8, WHITE, { p: [3.7, 0.3, 1.2] }); for (let i = 0; i < 5; i++) base.box(0.34, 0.07, 1.2, i % 2 ? WHITE : CORAL, { p: [3.02 + i * 0.34, 1.75, 1.25], r: [0.25, 0, 0], glow: 0.15 }); for (const x of [2.95, 4.45]) base.box(0.06, 1.5, 0.06, STEEL, { p: [x, 0.3, 1.2] });
  const jar = K().cyl(0.22, 0.22, 0.42, CORAL, { glow: 0.3 }, 18).cyl(0.23, 0.23, 0.18, WHITE, { p: [0, 0.12, 0] }, 18), lid = K().cyl(0.24, 0.24, 0.1, YELLOW, { glow: 0.5 }, 18);
  const tractor = K().box(0.9, 0.45, 0.55, CORAL, { p: [0.1, 0.35, 0] }).box(0.5, 0.6, 0.55, WHITE, { p: [-0.3, 0.6, 0] }).cyl(0.04, 0.04, 0.4, INK, { p: [0.4, 0.8, 0] }, 8); for (const z of [-0.34, 0.34]) tractor.add(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 20).rotateX(Math.PI / 2), INK, { p: [-0.32, 0.36, z] }).add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 18).rotateX(Math.PI / 2), INK, { p: [0.4, 0.2, z] });
  return {
    base, always: { cover: { kit: cover, p: [0, 0.4, -2.2] } },
    live: { ...many(18, 'crop', () => K().cyl(0.03, 0.04, 0.5, '#4f9d5d', {}, 6).add(new THREE.IcosahedronGeometry(0.17, 0), YELLOW, { p: [0, 0.55, 0], glow: 0.45 })), tractor, van: truck(GREEN, 1.5), ...many(4, 'jar', () => jar), ...many(4, 'lid', () => lid), press: K().box(0.5, 0.24, 0.5, PURPLE).cyl(0.07, 0.07, 1, STEEL, { p: [0, 0.24, 0] }, 10) },
    idle: (o, _t, e) => { o.cover.position.y = 0.4 + e * 3.4; },
    frame: (o, { w, e, t }) => {
      const u = beat(7); for (let i = 0; i < 18; i++) { const c = o['crop' + i], col = i % 6, row = Math.floor(i / 6); c.position.set(-4.2 + col * 0.68, 0.38, 1.5 + row * 0.95); c.scale.set(1, 1, 1).multiplyScalar(e * (0.35 + 0.95 * smooth((u - col * 0.06) * 3) * (1 - smooth((u - 0.92) * 12))) + 0.001); }
      o.tractor.position.set(-2.5 + Math.sin(t * 0.5) * 2, 0.3, 4.3); o.tractor.rotation.y = Math.cos(t * 0.5) > 0 ? 0 : Math.PI; size(o.tractor, e * (0.85 + w[0] * 0.25));
      const v = beat(6); o.van.position.set(-0.6 + smooth(v * 1.6) * 2.6, 0.3, 0.75); size(o.van, e * ends(v, 9) * (0.75 + w[1] * 0.25));
      let press = 1; for (let i = 0; i < 4; i++) { const q = beat(8, i / 4), x = 0.7 + q * 3.4; o['jar' + i].position.set(x, 0.85, 3.5); size(o['jar' + i], e * ends(q, 12) * (1 + w[2] * 0.2)); o['lid' + i].position.set(x, 1.27 + w[2] * 0.08, 3.5); size(o['lid' + i], x > 2.4 ? e * ends(q, 12) * (1 + w[2] * 0.2) : 0); press = Math.min(press, Math.abs(x - 2.4) * 3); }
      o.press.position.set(2.4, 1.42 + smooth(press) * 0.6, 3.5); size(o.press, e * (1 - w[1]));
    },
  };
});

/** Urri Retail: a shop you can walk into, and a phone that delivers. */
export const Retail = define(YELLOW, 0.13, () => {
  const base = plinth().box(6.8, 0.1, 4.6, WHITE, { p: [0, 0.3, -2] }).box(6.6, 3.1, 0.2, DARK, { p: [0, 0.3, -4.2], facade: 2 }).box(0.2, 3.1, 4.4, DARK, { p: [-3.2, 0.3, -2], facade: 2 }).box(0.2, 3.1, 4.4, DARK, { p: [3.2, 0.3, -2], facade: 2 }).box(6.8, 0.3, 4.6, WHITE, { p: [0, 3.4, -2] });
  for (let i = 0; i < 8; i++) base.box(0.84, 0.1, 1.1, i % 2 ? CORAL : WHITE, { p: [-2.94 + i * 0.84, 2.6, 0.65], r: [0.35, 0, 0], glow: 0.15 });
  for (const x of [-2.2, 2.2]) for (let y = 0; y < 3; y++) { base.box(1.5, 0.06, 0.5, STONE, { p: [x, 0.9 + y * 0.7, -3.8] }); for (let j = 0; j < 3; j++) base.box(0.3, 0.4, 0.3, [CORAL, YELLOW, BLUE, GREEN][(j + y) % 4], { p: [x - 0.48 + j * 0.48, 0.96 + y * 0.7, -3.8], glow: 0.25 }); }
  base.box(1.4, 0.8, 0.5, PURPLE, { p: [2.1, 0.4, -1.6] });
  const bag = K().box(1.7, 1.8, 0.7, CORAL, { glow: 0.55 }).add(hoop(0.45, 0.07, Math.PI), WHITE, { p: [0, 1.8, 0], glow: 1.2 });
  const dress = K().cyl(0.14, 0.4, 0.75, LILAC, { p: [0, 0.35, 0], glow: 0.3 }, 18).add(new THREE.CapsuleGeometry(0.14, 0.2, 4, 10), LILAC, { p: [0, 1.2, 0], glow: 0.3 }).add(ball(0.13), WHITE, { p: [0, 1.6, 0] }).cyl(0.03, 0.03, 0.4, STEEL, {}, 8);
  const p = phone(); [CORAL, YELLOW, GREEN, BLUE, LILAC, WHITE].forEach((c, i) => p.box(0.54, 0.6, 0.03, c, { p: [i % 2 ? 0.31 : -0.31, 0.72 + Math.floor(i / 2) * 0.68, 0.13], glow: 0.45 })); p.box(1.15, 0.3, 0.03, CORAL, { p: [0, 0.26, 0.13], glow: 0.9 });
  const path = arc([-2.9, 2, 2.8], [2.9, 0.75, 2.6], 2.2);
  const door = K().box(1, 1.5, 0.12, WHITE, { p: [0, 0, 0] }).box(0.84, 1.3, 0.05, PURPLE, { p: [0, 0.05, 0.06], glow: 0.3 }).add(ball(0.06), YELLOW, { p: [0.3, 0.7, 0.12], glow: 1.2 });
  return {
    base, scaffold: scaffold(6.6, 4.4, 0.3, 3.9, 0, -2), always: { bag: { kit: bag, p: [0, 3.75, -1.2] } },
    live: { turn: { kit: K().cyl(0.75, 0.8, 0.14, YELLOW, { glow: 0.4 }, 32), p: [-1.7, 0.4, -0.7] }, 'turn/a': { kit: dress, p: [-0.3, 0.12, 0] }, 'turn/b': { kit: shirt(CORAL), p: [0.32, 0.5, 0] }, ...many(5, 'shopper', (i) => person([BLUE, YELLOW, GREEN, CORAL, LILAC][i])), ...many(5, 'sbag', (i) => crate([CORAL, WHITE, YELLOW, PURPLE, BLUE][i], 0.22)),
      phone: { kit: p, p: [-3, 0.3, 2.6], r: [0, 0.25, 0] }, door: { kit: door, p: [3.1, 0.3, 2.4] }, parcel: crate(YELLOW, 0.55), tap: { geo: ringGeo(0.4), p: [-2.9, 0.75, 2.85], r: [0, 0.25, 0], fx: [3, 1.2, 1.2] } },
    idle: (o, t, e) => { o.bag.rotation.y = e * t * 0.5; },
    frame: (o, { w, e, t }) => {
      o.turn.rotation.y = t * 0.7; size(o.turn, e * (0.85 + w[0] * 0.25));
      for (let i = 0; i < 5; i++) { const v = beat(11, i / 5), g = v < 0.5 ? v * 2 : 2 - v * 2, x = -0.9 + i * 0.5, z = 1.9 - smooth(g) * 4.2, s = o['shopper' + i], b = o['sbag' + i]; s.position.set(x, 0.4 + Math.abs(Math.sin(t * 5 + i)) * 0.04, z); s.rotation.y = v < 0.5 ? Math.PI : 0; const q = e * ends(v, 12) * (0.95 + w[0] * 0.15); size(s, q); b.position.set(x + 0.24, 0.62, z); size(b, v > 0.5 ? q : 0); }
      size(o.phone, e * (0.8 + w[1] * 0.25)); size(o.door, e * (0.9 + w[1] * 0.2));
      const u = beat(4.5); path.getPoint(smooth((u - 0.2) * 1.7), o.parcel.position); o.parcel.rotation.y = u * 5; size(o.parcel, e * smooth((u - 0.16) * 10) * (1 - smooth((u - 0.93) * 14)) * (0.8 + w[1] * 0.4)); o.tap.scale.setScalar(0.5 + u * 6); fade(o.tap, u < 0.18 ? (1 - u / 0.18) * w[1] : 0);
    },
  };
});

/** Urri Global: a round tower with orbits, a bridge between markets and a door into new ones. */
export const Global = define(YELLOW, 0.13, () => {
  const base = plinth().cyl(1.9, 2.2, 9.2, DARK, { p: [0, 0.3, -2.3], facade: 1 }, 32).cyl(2.5, 2.5, 0.3, WHITE, { p: [0, 9.5, -2.3] }, 32).add(dome(1.5), BLUE, { p: [0, 9.8, -2.3], glow: 0.5 });
  const orbit = (r: number, c: string) => K().add(hoop(r, 0.05), c, { r: [Math.PI / 2, 0, 0], glow: 1.7 }).add(ball(0.22), WHITE, { p: [r, 0, 0], glow: 2.4 });
  for (const [x, c] of [[-3.7, GREEN], [0.1, BLUE]] as [number, string][]) base.cyl(1, 1.15, 0.4, c, { p: [x, 0.3, 2.9], glow: 0.15 }, 7).cyl(0.03, 0.03, 1.5, WHITE, { p: [x, 0.7, 2.3] }, 8).box(0.6, 0.36, 0.03, c === GREEN ? CORAL : YELLOW, { p: [x + 0.32, 1.8, 2.3], glow: 0.7 });
  base.box(0.16, 2.6, 0.3, WHITE, { p: [2.3, 0.3, 2.8] }).box(0.16, 2.6, 0.3, WHITE, { p: [3.9, 0.3, 2.8] }).box(1.8, 0.18, 0.3, WHITE, { p: [3.1, 2.9, 2.8] });
  return {
    base, scaffold: scaffold(4, 4, 6, 9.6, 0, -2.3), always: { r1: { kit: orbit(3, CORAL), p: [0, 7.4, -2.3], r: [0.35, 0, 0.1] }, r2: { kit: orbit(3.4, BLUE), p: [0, 5.2, -2.3], r: [-0.28, 0, 0.2] } },
    live: { ...many(7, 'plank', (i) => ({ kit: K().box(0.3, 0.1, 0.9, WHITE, { glow: 0.25 }), p: [-2.65 + i * 0.3, 0.7, 2.9] as V3 })), lorry: truck(CORAL, 1.1), door: { kit: K().box(1.42, 2.55, 0.12, PURPLE, { p: [0.71, 0, 0] }).box(1.1, 0.9, 0.03, LILAC, { p: [0.71, 1.4, 0.07], glow: 0.4 }).box(1.1, 0.9, 0.03, LILAC, { p: [0.71, 0.25, 0.07], glow: 0.4 }).add(ball(0.08), YELLOW, { p: [1.22, 1.25, 0.12], glow: 1.5 }), p: [2.39, 0.32, 2.8] },
      light: { geo: new THREE.PlaneGeometry(1.42, 2.55), p: [3.1, 1.6, 2.74], fx: [3, 2.4, 1.2] }, visitor: person(CORAL), brief: K().box(0.28, 0.22, 0.1, INK) },
    idle: (o, t, e) => { o.r1.rotation.y = t * (0.5 + e * 0.4); o.r2.rotation.y = -t * (0.35 + e * 0.3); },
    frame: (o, { w, e, t }) => {
      const u = beat(6.5); for (let i = 0; i < 7; i++) { const k = smooth((u - i * 0.035) * 9) * (1 - smooth((u - 0.86 - i * 0.01) * 12)); o['plank' + i].position.y = 0.72 + (1 - k) * 1.3; size(o['plank' + i], e * k); }
      const g = smooth((u - 0.34) * 2.3); o.lorry.position.set(-3.8 + g * 3.8, 0.76, 2.95); size(o.lorry, e * 0.75 * smooth(u * 8) * (1 - smooth((u - 0.86) * 9)) * (1 + w[0] * 0.15));
      const v = beat(6), open = smooth((v - 0.08) * 4) * (1 - smooth((v - 0.86) * 9)); o.door.rotation.y = -open * 1.9; size(o.door, e); fade(o.light, open * e * (0.45 + w[1] * 0.5));
      const z = 4.5 - smooth((v - 0.3) * 2.3) * 1.9; o.visitor.position.set(3.1, 0.3 + Math.abs(Math.sin(t * 6)) * 0.04, z); o.visitor.rotation.y = Math.PI; size(o.visitor, e * smooth(v * 8) * (1 - smooth((v - 0.7) * 12)) * (1.1 + w[1] * 0.2)); o.brief.position.set(3.42, 0.55, z); size(o.brief, o.visitor.scale.x);
    },
  };
});
