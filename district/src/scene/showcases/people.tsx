import * as THREE from 'three';
import { ball, define, K, size } from './define';
import { gear, person, plinth, scaffold, tick, tree } from './props';
import { beat, BLUE, CORAL, GREEN, INK, LILAC, PURPLE, smooth, STONE, WHITE, YELLOW } from './shared';

/** Urri Education: a campus hall whose roof opens like a book. */
export const Education = define(YELLOW, 0.13, () => {
  const base = plinth().box(7.4, 0.3, 4.4, WHITE, { p: [0, 0.3, -2] }).box(6.4, 2.5, 3, WHITE, { p: [0, 0.6, -2.4], facade: 1 }).box(6.8, 0.35, 4.2, STONE, { p: [0, 3.1, -2] });
  for (let i = 0; i < 6; i++) base.cyl(0.16, 0.19, 2.5, WHITE, { p: [-2.75 + i * 1.1, 0.6, -0.25] }, 14);
  tree(base, -4, -4, 1, 0.3); tree(base, 4, -4, 1.1, 0.3);
  const page = (s: number, c: string) => { const k = K().box(3.4, 0.16, 3.8, c, { p: [s * 1.7, 0, 0], glow: 0.12 }); for (let i = 0; i < 5; i++) k.box(2.4, 0.02, 0.12, i % 2 ? LILAC : PURPLE, { p: [s * 1.75, 0.165, -1.3 + i * 0.6], glow: 0.4 }); return k; };
  const sheet = K().box(2, 2.6, 0.1, WHITE, { glow: 0.3 }).box(1.4, 0.14, 0.02, PURPLE, { p: [0, 2.28, 0.06] });
  for (let i = 0; i < 4; i++) sheet.box(0.95, 0.08, 0.02, STONE, { p: [0.28, 1.82 - i * 0.48, 0.06] }).box(0.28, 0.28, 0.02, '#cfc6ea', { p: [-0.6, 1.72 - i * 0.48, 0.06] });
  const pencil = K().cyl(0.09, 0.09, 1.1, YELLOW, { p: [0, 0.22, 0], glow: 0.3 }, 6).cyl(0.09, 0.01, 0.22, INK, {}, 6).cyl(0.09, 0.09, 0.14, CORAL, { p: [0, 1.32, 0] }, 12);
  const plane = K().add(new THREE.CapsuleGeometry(0.1, 0.5, 4, 10).rotateZ(Math.PI / 2), WHITE).box(0.2, 0.03, 0.95, LILAC).box(0.12, 0.24, 0.03, CORAL, { p: [-0.3, 0.03, 0] });
  return {
    base, scaffold: scaffold(6.8, 4.2, 0.6, 4.2, 0, -2),
    always: { left: { kit: page(-1, LILAC), p: [0, 3.5, -2] }, right: { kit: page(1, WHITE), p: [0, 3.5, -2] } },
    live: {
      exam: { p: [-3, 0.3, 2.6], r: [0, 0.2, 0] }, 'exam/sheet': sheet, ...Object.fromEntries([0, 1, 2, 3].map((i) => ['exam/t' + i, { kit: tick(GREEN, 0.62), p: [-0.62, 1.77 - i * 0.48, 0.12] as [number, number, number] }])), 'exam/pencil': pencil,
      shop: { p: [0, 1.55, 2.9] }, 'shop/big': { kit: gear(0.78, 12, BLUE) }, 'shop/small': { kit: gear(0.46, 7, YELLOW), p: [1.02, 0.78, 0] }, 'shop/pupil': { kit: person(CORAL, YELLOW), p: [-1.25, -1.25, 0.3] },
      trip: { p: [3.1, 0.3, 2.7], r: [0, -0.25, 0] }, 'trip/case': K().box(1.7, 0.6, 1.1, CORAL).box(1.5, 0.05, 0.9, INK, { p: [0, 0.57, 0] }).box(0.5, 0.12, 0.36, PURPLE, { p: [-0.35, 0.6, 0.1], glow: 0.4 }).box(0.55, 0.16, 0.5, WHITE, { p: [0.35, 0.6, 0] }),
      'trip/lid': { kit: K().box(1.7, 0.2, 1.1, CORAL, { p: [0, 0, 0.55] }).box(0.4, 0.1, 0.1, INK, { p: [0, 0.05, 1.14] }), p: [0, 0.62, -0.55] }, 'trip/globe': { kit: K().add(ball(0.5), BLUE, { glow: 0.5 }).add(new THREE.TorusGeometry(0.72, 0.02, 6, 50), YELLOW, { r: [Math.PI / 2, 0, 0], glow: 1.8 }), p: [0, 2.05, 0] }, 'trip/globe/plane': plane,
    },
    idle: (o, _t, e) => { o.left.rotation.z = -0.2 - e * 0.45; o.right.rotation.z = 0.2 + e * 0.45; },
    frame: (o, { w, e, t }) => {
      size(o.exam, e * (0.75 + w[0] * 0.3)); size(o.shop, e * (0.75 + w[1] * 0.35)); size(o.trip, e * (0.75 + w[2] * 0.35));
      const u = beat(5), n = u * 5.4; for (let i = 0; i < 4; i++) size(o['exam/t' + i], smooth((n - i - 0.4) * 4) * (1 - smooth((u - 0.94) * 16)));
      const r = Math.min(n, 3.6), j = r % 1; o['exam/pencil'].position.set(-0.6 + Math.min(j * 2, 1) * 0.3, 1.85 - Math.min(Math.floor(r), 3) * 0.48, 0.2 + (j > 0.6 ? 0.25 : 0)); o['exam/pencil'].rotation.set(0.5, 0, -0.5);
      o['shop/big'].rotation.z = t * 0.6; o['shop/small'].rotation.z = -t * 0.6 * (12 / 7) + 0.2; o['shop/pupil'].position.y = -1.25 + Math.abs(Math.sin(t * 3)) * 0.06;
      o['trip/lid'].rotation.x = -smooth(Math.sin(t * 0.8) * 0.5 + 0.9) * 1.75; o['trip/globe'].rotation.y = t * 0.6; o['trip/globe/plane'].position.set(0.72, 0.05, 0); o['trip/globe/plane'].rotation.y = -Math.PI / 2 + Math.PI; size(o['trip/globe'], 0.5 + 0.5 * smooth(Math.sin(t * 0.8) + 0.8));
    },
  };
});
