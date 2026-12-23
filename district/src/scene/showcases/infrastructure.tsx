import * as THREE from 'three';
import { ball, define, ends, fade, hoop, K, ringGeo, size, type Parts } from './define';
import { house, person, plinth, rotor, scaffold, tree, truck } from './props';
import { beat, BLUE, CORAL, DARK, GREEN, INK, LILAC, PURPLE, smooth, STEEL, STONE, WHITE, YELLOW } from './shared';
import type { V3 } from '../kit';

const many = (n: number, name: string, f: (i: number) => Parts[string]): Parts => Object.fromEntries(Array.from({ length: n }, (_, i) => [name + i, f(i)]));

/** Urri Real Estate: land is marked out, homes rise, then offices. */
export const RealEstate = define(YELLOW, 0.13, () => {
  const base = plinth();
  ([[-2.6, 8.6, WHITE], [0.2, 12, DARK], [2.9, 6.6, WHITE]] as [number, number, string][]).forEach(([x, h, c]) => { base.box(2.1, h, 2.1, c, { p: [x, 0.3, -3], facade: 1 }).box(1.5, 0.4, 1.5, STONE, { p: [x, h + 0.3, -3] }); for (let y = 1.5; y < h; y += 1.25) base.box(2.4, 0.08, 0.45, STONE, { p: [x, y, -1.85] }); });
  tree(base, -4.2, -0.8, 1, 0.3); tree(base, 4.2, -0.8, 1.1, 0.3);
  const block = K().box(2, 0.85, 1.8, DARK, { facade: 2 }).box(2.08, 0.08, 1.88, YELLOW, { p: [0, 0.84, 0], glow: 0.8 });
  return {
    base, scaffold: scaffold(2.1, 2.1, 7.5, 12.8, 0.2, -3),
    live: { ...many(4, 'tile', (i) => ({ kit: K().box(1.05, 0.16, 1.05, i % 2 ? '#5fae6b' : '#4f9d5d', { glow: 0.12 }), p: [-3.8 + (i % 2) * 1.12, 0.3, 2.1 + Math.floor(i / 2) * 1.12] as V3 })), ...many(4, 'peg', (i) => ({ kit: K().cyl(0.04, 0.04, 0.8, WHITE, {}, 8).extrude([[0, 0], [0.36, 0.12], [0, 0.24]], 0.03, CORAL, { p: [0.03, 0.54, 0], glow: 0.9 }), p: [-4.35 + (i % 2) * 2.24, 0.3, 1.55 + Math.floor(i / 2) * 2.24] as V3 })),
      ...many(3, 'home', (i) => { const k = K(); house(k, 0, 0, 0.75, i % 2 ? '#cfc6ea' : WHITE, [CORAL, PURPLE, CORAL][i]); k.box(0.24, 0.45, 0.04, YELLOW, { p: [0, 0, 0.54], glow: 1.2 }); return { kit: k, p: [-0.95 + (i % 2) * 1.5, 0.3, 1.7 + i * 0.85] as V3 }; }), ...many(5, 'storey', (i) => ({ kit: block, p: [3.2, 0.3 + i * 0.93, 2.6] as V3 })) },
    frame: (o, { w, e, t }) => {
      const u = beat(6.5), gone = 1 - smooth((u - 0.93) * 14);
      for (let i = 0; i < 4; i++) { size(o['peg' + i], e * smooth((u - i * 0.05) * 9) * gone); const k = smooth((u - 0.25 - i * 0.07) * 7) * gone; o['tile' + i].position.y = 0.3 + (1 - k) * 0.5; size(o['tile' + i], e * k); o['peg' + i].rotation.y = Math.sin(t * 2 + i) * 0.25; }
      for (let i = 0; i < 3; i++) { const k = smooth((u - 0.08 - i * 0.12) * 5), h = o['home' + i]; h.visible = e > 0.02; const s = e * (0.95 + w[1] * 0.15); h.scale.set(s, Math.max(s * (0.05 + 0.95 * k * gone) * (1 + Math.sin(Math.min(k, 1) * Math.PI) * 0.15), 0.001), s); }
      for (let i = 0; i < 5; i++) { const k = smooth((u - 0.05 - i * 0.1) * 7) * gone, s = o['storey' + i]; s.position.y = 0.3 + i * 0.93 + (1 - k) * 2; size(s, e * k); }
    },
  };
});

/** Urri Construction: floors are craned into place; the plan tracks every stage. */
export const Construction = define(YELLOW, 0.13, () => {
  const base = plinth().box(0.55, 15, 0.55, YELLOW, { p: [3.7, 0.3, -2.6] }).box(5, 0.3, 5, DARK, { p: [-1, 0.3, -1.9] });
  const floor = () => { const k = K().box(4.6, 0.2, 4.4, STONE); for (const x of [-2, 0, 2]) for (const z of [-1.9, 1.9]) k.box(0.24, 1.25, 0.24, STONE, { p: [x, 0.2, z] }); return k.box(0.25, 0.12, 0.25, YELLOW, { p: [0, 1.2, 0], glow: 2.6 }); };
  const jib = K().box(9.4, 0.32, 0.36, YELLOW, { p: [-2.8, 0, 0] }).box(1.3, 0.8, 0.7, STONE, { p: [2, -0.5, 0] }).box(0.7, 0.8, 0.7, WHITE, { p: [0, -0.6, 0.5], glow: 0.5 }).bar([0, 1.8, 0], [-7.2, 0.3, 0], 0.05, STEEL).bar([0, 1.8, 0], [2.4, 0.3, 0], 0.05, STEEL).box(0.2, 1.8, 0.2, YELLOW);
  const board = K().box(4, 2.3, 0.12, INK, { p: [0, 0.5, 0] }).box(0.12, 0.6, 0.12, STEEL, { p: [-1.7, 0, 0] }).box(0.12, 0.6, 0.12, STEEL, { p: [1.7, 0, 0] }); for (let i = 0; i < 6; i++) board.box(0.015, 2, 0.02, STEEL, { p: [-1.7 + i * 0.68, 0.65, 0.07], glow: 0.4 });
  const spans = [[0, 1.1], [0.7, 1.3], [1.5, 1], [2, 1.2]];
  return {
    base, always: { ...many(6, 'floor', (i) => ({ kit: floor(), p: [-1, 0.6 + i * 1.45, -1.9] as V3 })), jib: { kit: jib, p: [3.7, 15.3, -2.6] }, 'jib/hook': { kit: K().bar([0, 0, 0], [0, -3.4, 0], 0.05, WHITE).box(1.8, 0.16, 0.34, CORAL, { p: [0, -3.5, 0] }), p: [-5, 0, 0] } },
    live: { board: { kit: board, p: [0.4, 0.3, 3.3] }, ...Object.fromEntries(spans.map(([x], i) => ['board/bar' + i, { kit: K().box(1, 0.3, 0.06, [BLUE, YELLOW, CORAL, GREEN][i], { p: [0.5, 0, 0], glow: 0.7 }), p: [-1.7 + x, 2.2 - i * 0.48, 0.1] as V3 }])), 'board/now': { kit: K().box(0.04, 2.1, 0.04, WHITE, { glow: 2.2 }), p: [0, 0.6, 0.16] }, ...many(3, 'crew', (i) => person([CORAL, BLUE, GREEN][i], YELLOW)) },
    idle: (o, t, e) => { o.jib.rotation.y = 0.25 + Math.sin(t * 0.25) * 0.35; if (e < 0.01) for (let i = 0; i < 6; i++) { o['floor' + i].position.y = 0.6 + i * 1.45; size(o['floor' + i], 1); } },
    frame: (o, { w, e, t }) => {
      const u = beat(9); for (let i = 0; i < 6; i++) { const k = smooth((u - i * 0.11) * 8) * (1 - smooth((u - 0.94) * 17)), a = Math.max(w[0], 0), f = o['floor' + i]; f.position.y = 0.6 + i * 1.45 + a * (1 - k) * 4.5; size(f, 1 - a * (1 - k)); }
      o['jib/hook'].scale.y = 1 + w[0] * (0.7 + Math.sin(t * 1.4) * 0.6);
      size(o.board, e * (0.8 + w[1] * 0.3)); const v = beat(7) * 1.15; spans.forEach(([x, l], i) => { const k = Math.min(Math.max((v * 3.4 - x) / l, 0.02), 1); o['board/bar' + i].scale.x = l * k; }); o['board/now'].position.x = -1.7 + Math.min(v * 3.4, 3.4);
      for (let i = 0; i < 3; i++) { const c = o['crew' + i]; c.position.set(-3.6 + i * 0.7, 0.3 + Math.abs(Math.sin(t * 2.4 + i)) * 0.07, 2.4 + i * 0.4); size(c, e); }
    },
  };
});

/** Urri Energy: panels follow the sun, turbines catch the wind, a battery feeds the home. */
export const Energy = define(YELLOW, 0.13, () => {
  const base = plinth().cyl(0.13, 0.27, 8.8, WHITE, { p: [-2.2, 0.3, -3.6] }).cyl(0.13, 0.25, 7.2, WHITE, { p: [1.4, 0.3, -3.6] }).box(1.5, 1.2, 1.2, WHITE, { p: [3.7, 0.3, -3.4], facade: 1 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) base.box(0.1, 0.55, 0.1, STEEL, { p: [-3.7 + c * 1.75, 0.3, -1.4 + r * 1.5] });
  base.box(2.2, 0.2, 1.5, DARK, { p: [-1.6, 0.3, 3.4] }).box(2, 1.5, 1.1, INK, { p: [-1.6, 0.5, 3.4] }); house(base, 2.7, 3.2, 1.05, WHITE, CORAL, 0.3); base.bar([-0.6, 0.42, 3.4], [1.9, 0.42, 3.4], 0.1, STEEL);
  const panels: Parts = many(8, 'panel', (i) => ({ kit: K().box(1.6, 0.07, 1.05, '#1c3f9e', { glow: 0.35 }).box(0.03, 0.08, 1.05, WHITE, { p: [0, 0, 0] }).box(1.6, 0.08, 0.03, WHITE), p: [-3.7 + (i % 4) * 1.75, 0.88, -1.4 + Math.floor(i / 4) * 1.5] as V3 }));
  return {
    base, always: { ...panels, r1: { kit: rotor(3), p: [-2.2, 9.1, -3.35] }, r2: { kit: rotor(2.4), p: [1.4, 7.5, -3.35] } },
    live: { sun: K().add(ball(0.75), YELLOW, { glow: 3 }), ...many(6, 'gust', () => ({ geo: new THREE.PlaneGeometry(1.8, 0.05), fx: [1.2, 1.8, 2.8] })), ...many(5, 'cell', (i) => ({ kit: K().box(0.28, 1.1, 0.05, GREEN, { glow: 1.6 }), p: [-2.3 + i * 0.35, 0.7, 3.98] as V3 })), ...many(4, 'pulse', () => K().add(ball(0.12), YELLOW, { glow: 3.5 })), glow: { geo: ringGeo(1.2, 0.08), p: [2.7, 1, 4.1], fx: [2.6, 2.1, 0.7] } },
    idle: (o, t, e) => { o.r1.rotation.z = t * 1.1; o.r2.rotation.z = t * 1.35; if (e < 0.01) for (let i = 0; i < 8; i++) o['panel' + i].rotation.z = -0.35; },
    frame: (o, { w, e, t }) => {
      const a = Math.sin(t * 0.45) * 1.05; o.sun.position.set(Math.sin(a) * 5.6, 1.2 + Math.cos(a) * 5, -0.6); size(o.sun, e * (0.5 + w[0] * 0.6)); for (let i = 0; i < 8; i++) o['panel' + i].rotation.z = -a * 0.62;
      o.r1.rotation.z = t * 1.1 + 0; for (let i = 0; i < 6; i++) { const v = beat(1.9, i / 6), g = o['gust' + i]; g.position.set(-5 + v * 9, 6.2 + ((i * 7) % 6) * 0.75, -2.9); fade(g, Math.sin(v * Math.PI) * w[1] * 0.9); }
      o.r1.scale.setScalar(1 + w[1] * 0.06); o.r2.scale.setScalar(1 + w[1] * 0.06);
      const c = beat(5); for (let i = 0; i < 5; i++) size(o['cell' + i], e * smooth((c * 6 - i) * 2) * (1 - smooth((c - 0.95) * 20))); for (let i = 0; i < 4; i++) { const v = beat(2, i / 4); o['pulse' + i].position.set(-0.6 + v * 2.5, 0.48, 3.4); size(o['pulse' + i], e * ends(v, 8) * (0.7 + w[2] * 0.7)); } const g = beat(2); o.glow.scale.setScalar(0.4 + g); fade(o.glow, (1 - g) * w[2]);
    },
  };
});

/** Urri Logistics: freight on the road, a courier on a route, shuttles in the warehouse. */
export const Logistics = define(YELLOW, 0.13, () => {
  const base = plinth().box(8.4, 2.5, 0.2, WHITE, { p: [0, 0.3, -4.2] }).box(0.2, 2.5, 3.8, WHITE, { p: [-4.1, 0.3, -2.4] }).box(0.2, 2.5, 3.8, WHITE, { p: [4.1, 0.3, -2.4] });
  for (const z of [-3.7]) for (let y = 0; y < 3; y++) { base.box(7.4, 0.06, 0.7, STEEL, { p: [0, 0.35 + y * 0.8, z] }); for (let i = 0; i < 9; i++) if ((i * 5 + y * 3 + z * 10) % 4 !== 0) base.box(0.5, 0.48, 0.5, [CORAL, YELLOW, BLUE, PURPLE, GREEN][(i + y) % 5], { p: [-3.4 + i * 0.85, 0.41 + y * 0.8, z] }); }
  base.box(9.4, 0.03, 1.5, INK, { p: [0, 0.3, 1.1] }); for (let i = 0; i < 6; i++) base.box(0.8, 0.02, 0.07, YELLOW, { p: [-4 + i * 1.6, 0.33, 1.1], glow: 0.8 });
  const stops: V3[] = [[-3.9, 0.35, 2.7], [-1.9, 0.35, 4.1], [0.4, 0.35, 2.8], [2.3, 0.35, 4.1], [4, 0.35, 2.8]]; for (let i = 0; i < 4; i++) base.bar(stops[i], stops[i + 1], 0.09, LILAC, { glow: 0.9 });
  const scooter = K().box(0.95, 0.16, 0.26, CORAL, { p: [0, 0.22, 0] }).box(0.42, 0.42, 0.4, YELLOW, { p: [-0.42, 0.42, 0], glow: 0.2 }).bar([0.42, 0.25, 0], [0.32, 0.85, 0], 0.07, STEEL).add(new THREE.CapsuleGeometry(0.13, 0.28, 4, 10), BLUE, { p: [-0.02, 0.68, 0] }).add(ball(0.13), WHITE, { p: [0.02, 1.05, 0], glow: 0.3 }); for (const x of [-0.42, 0.46]) scooter.add(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 16).rotateX(Math.PI / 2), INK, { p: [x, 0.17, 0] });
  const pin = K().add(ball(0.2), CORAL, { p: [0, 0.62, 0], glow: 0.9 }).cyl(0.17, 0.01, 0.5, CORAL, { glow: 0.9 }, 16), shuttle = K().box(0.7, 0.18, 0.62, YELLOW, { glow: 0.3 }).box(0.08, 0.06, 0.4, GREEN, { p: [0.33, 0.18, 0], glow: 3 }).box(0.5, 0.48, 0.5, CORAL, { p: [0, 0.18, 0] }).box(0.12, 2.6, 0.12, STEEL, { p: [-0.4, 0, 0] });
  const L = stops.map((s) => new THREE.Vector3(...s)), lens = L.slice(1).map((p, i) => p.distanceTo(L[i])), total = lens.reduce((a, b) => a + b, 0);
  return {
    base, scaffold: scaffold(8.4, 3.8, 0.3, 3.2, 0, -2.4), always: { roof: { kit: K().box(8.8, 0.3, 4.3, BLUE, { glow: 0.3 }).box(8.8, 0.08, 4.35, WHITE, { p: [0, 0.3, 0] }), p: [0, 2.8, -2.4] } },
    live: { big: truck(PURPLE, 2.6), back: truck(CORAL, 2.2), scooter, ...many(5, 'pin', (i) => ({ kit: pin, p: stops[i] })), s1: shuttle, s2: shuttle },
    idle: (o, _t, e) => { o.roof.position.y = 2.8 + e * 3.8; },
    frame: (o, { w, e, t }) => {
      const a = beat(7), b = beat(8, 0.4); o.big.position.set(-4.5 + a * 9, 0.33, 1.45); size(o.big, e * ends(a, 8) * (0.7 + w[0] * 0.2)); o.back.position.set(4.5 - b * 9, 0.33, 0.7); o.back.rotation.y = Math.PI; size(o.back, e * ends(b, 8) * (0.6 + w[0] * 0.15));
      const v = beat(8); let d = v * total, i = 0; while (i < lens.length - 1 && d > lens[i]) d -= lens[i++]; o.scooter.position.lerpVectors(L[i], L[i + 1], Math.min(d / lens[i], 1)); const q = L[i + 1].clone().sub(L[i]); o.scooter.rotation.y = Math.atan2(-q.z, q.x); size(o.scooter, e * ends(v, 14) * (0.95 + w[1] * 0.35));
      let run = 0; for (let j = 0; j < 5; j++) { const at = run / total; run += lens[j] ?? 0; const done = v >= at - 0.01; size(o['pin' + j], e * (done ? 1.15 : 0.7) * (0.75 + w[1] * 0.35)); o['pin' + j].position.y = 0.35 + (done ? 0 : Math.abs(Math.sin(t * 3 + j)) * 0.12); }
      for (const [k, z, s] of [['s1', -2.4, 0], ['s2', -1.4, 2.5]] as [string, number, number][]) { const m = o[k]; m.position.set(Math.sin(t * (0.5 + w[2] * 0.5) + s) * 3.1, 0.34, z); size(m, e * (0.95 + w[2] * 0.25)); }
    },
  };
});

/** Urri Hospitality: a crescent hotel lighting up, and a poolside resort. */
export const Hospitality = define(YELLOW, 0.13, () => {
  const base = plinth();
  for (let i = 0; i < 9; i++) { const a = -1.1 + (i / 8) * 2.2, h = 5.6 - Math.abs(i - 4) * 0.65; base.box(1.35, h, 1.7, i % 2 ? WHITE : '#cfc6ea', { p: [Math.sin(a) * 4.1, 0.3, 0.6 - Math.cos(a) * 4.1], r: [0, -a, 0], facade: 1 }); }
  base.cyl(1.8, 1.8, 0.1, '#38b6e8', { p: [1.2, 0.3, 1.9], glow: 0.8 }, 40).add(hoop(1.85, 0.12), WHITE, { p: [1.2, 0.38, 1.9], r: [Math.PI / 2, 0, 0] });
  base.box(1.9, 0.85, 0.9, PURPLE, { p: [-2.9, 0.3, 2.6] }).box(2, 0.08, 1, WHITE, { p: [-2.9, 1.15, 2.6] });
  for (const [x, z] of [[3.6, 3], [3.7, 0.9]]) base.box(0.5, 0.18, 1.2, WHITE, { p: [x, 0.42, z] }).box(0.5, 0.5, 0.12, WHITE, { p: [x, 0.5, z - 0.55], r: [-0.5, 0, 0] });
  const palm = () => { const k = K().cyl(0.07, 0.12, 1.9, '#8a6a5c', {}, 8); for (let j = 0; j < 7; j++) k.add(new THREE.BoxGeometry(1, 0.05, 0.22).translate(0.45, 0, 0), GREEN, { p: [0, 1.9, 0], r: [0, (j / 7) * Math.PI * 2, -0.3], glow: 0.12 }); return k; };
  const shade = K().cyl(0.03, 0.03, 1.5, WHITE, { p: [0, -1.4, 0] }, 8); for (let i = 0; i < 8; i++) shade.add(new THREE.ConeGeometry(0.95, 0.42, 2, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4), i % 2 ? CORAL : WHITE, { p: [0, 0.1, 0], glow: 0.25 }).add(new THREE.ConeGeometry(0.93, 0.4, 2, 1, true, (i / 8) * Math.PI * 2, Math.PI / 4).scale(-1, 1, 1), '#c9beea', { p: [0, 0.08, 0] });
  return {
    base, always: { p1: { kit: palm(), p: [-1.2, 0.3, 3.7] }, p2: { kit: palm(), p: [3.5, 0.3, 4.2] }, p3: { kit: palm(), p: [-0.9, 0.3, 0.6] } },
    live: { bell: { kit: K().cyl(0.5, 0.56, 0.1, INK, {}, 28).add(new THREE.SphereGeometry(0.46, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), YELLOW, { p: [0, 0.1, 0], glow: 0.45 }), p: [-2.9, 1.23, 2.6] }, 'bell/knob': { kit: K().cyl(0.09, 0.09, 0.14, WHITE, {}, 14), p: [0, 0.56, 0] }, ...many(3, 'ding', () => ({ geo: ringGeo(0.7), p: [-2.9, 1.7, 2.6] as V3, fx: [2.8, 2.2, 0.7] })), host: { kit: person(CORAL), p: [-3.5, 0.3, 1.7] }, cart: K().box(1, 0.1, 0.6, YELLOW).box(0.5, 0.45, 0.4, PURPLE, { p: [-0.15, 0.1, 0] }).box(0.35, 0.3, 0.35, CORAL, { p: [0.25, 0.1, 0] }).add(hoop(0.42, 0.03, Math.PI), YELLOW, { p: [0, 0.6, 0], glow: 0.5 }).bar([-0.42, 0.1, 0], [-0.42, 0.6, 0], 0.04, YELLOW).bar([0.42, 0.1, 0], [0.42, 0.6, 0], 0.04, YELLOW),
      s1: { kit: shade, p: [4.1, 1.85, 2.9] }, s2: { kit: shade, p: [4.2, 1.85, 0.9] }, float: K().add(hoop(0.42, 0.14), CORAL, { r: [Math.PI / 2, 0, 0], glow: 0.3 }).add(ball(0.13), '#d9a889', { p: [0.1, 0.26, 0] }), ...many(3, 'ripple', () => ({ geo: ringGeo(1, 0.05).rotateX(-Math.PI / 2), fx: [1.2, 2.2, 2.6] })) },
    idle: (o, t) => { for (const [i, k] of ['p1', 'p2', 'p3'].entries()) { o[k].rotation.z = Math.sin(t * 0.9 + i) * 0.05; } },
    frame: (o, { w, e, t, mat }) => {
      if (w[0] > 0.02) mat.city.uLit.value = THREE.MathUtils.lerp(mat.city.uLit.value, 0.12 + 0.85 * smooth(beat(6) * 1.8), w[0]);
      const u = beat(2.6), hit = u < 0.12 ? Math.sin((u / 0.12) * Math.PI) : 0; o['bell/knob'].position.y = 0.56 - hit * 0.1; size(o.bell, e * (0.9 + w[0] * 0.4)); for (let i = 0; i < 3; i++) { const v = Math.max(u - 0.08 - i * 0.1, 0) * 1.4; o['ding' + i].scale.setScalar(0.5 + v * 2); fade(o['ding' + i], v > 0 ? Math.max(1 - v * 1.3, 0) * w[0] : 0); }
      size(o.host, e * 1.1); const c = beat(8); o.cart.position.set(-4 + c * 4.6, 0.4, 3.9); size(o.cart, e * ends(c, 9));
      const k = 0.25 + 0.75 * smooth(Math.sin(t * 0.7) * 0.8 + 0.7); for (const s of ['s1', 's2']) { o[s].visible = e > 0.01; const q = e * (0.9 + w[1] * 0.15); o[s].scale.set(q * k, q, q * k); }
      const a = t * 0.4; o.float.position.set(1.2 + Math.cos(a) * 0.95, 0.5 + Math.sin(t * 2) * 0.04, 1.9 + Math.sin(a) * 0.95); size(o.float, e * (0.9 + w[1] * 0.3)); for (let i = 0; i < 3; i++) { const v = beat(3.6, i / 3); o['ripple' + i].position.set(1.2, 0.43, 1.9); o['ripple' + i].scale.setScalar(0.2 + v * 1.4); fade(o['ripple' + i], (1 - v) * (0.3 + w[1] * 0.6) * e); }
    },
  };
});
