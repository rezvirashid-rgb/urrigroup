/** Urri International: a gateway that parts, with a globe of routes descending between its towers. */
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { Kit } from '../kit';
import { live } from '../live';
import { beat, BLUE, CORAL, DARK, GREEN, INK, LILAC, pop, PURPLE, smooth, STONE, useParts, useShow, WHITE, YELLOW, type ShowProps } from './shared';

const at = (lat: number, lon: number, r: number) => new THREE.Vector3().setFromSphericalCoords(r, Math.PI / 2 - lat, lon);
const HOME = at(0.4, 0.5, 1.2);
const ROUTES = [[0.85, -0.6], [0.1, 2.0], [-0.45, -0.4], [0.75, 2.4], [0.3, -1.5], [-0.3, 1.5]].map(([a, b]) => {
  const to = at(a, b, 1.2), mid = HOME.clone().add(to).normalize().multiplyScalar(1.2 + HOME.distanceTo(to) * 0.42);
  return new THREE.QuadraticBezierCurve3(HOME, mid, to);
});

function puzzle(tab: boolean, color: string) {
  const s = new THREE.Shape(), d = tab ? 1 : -1;
  s.moveTo(-0.5 * d, -0.5); s.lineTo(0.5 * d, -0.5);
  if (tab) { s.lineTo(0.5, -0.12); s.absarc(0.64, 0, 0.18, -2.4, 2.4, false); s.lineTo(0.5, 0.12); s.lineTo(0.5, 0.5); }
  else s.lineTo(-0.5, 0.5);
  s.lineTo(-0.5 * d, 0.5); s.closePath();
  if (!tab) s.holes.push(new THREE.Path().absarc(-0.34, 0, 0.19, 0, Math.PI * 2, false) as THREE.Path);
  const k = new Kit(3).add(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false, curveSegments: 14 }), color, { glow: 0.45 });
  const x = tab ? -0.05 : 0.12;     // a person on one piece, a building on the other
  if (tab) k.add(new THREE.SphereGeometry(0.11, 14, 10), WHITE, { p: [x, 0.17, 0.26], glow: 0.7 }).add(new THREE.CapsuleGeometry(0.1, 0.16, 4, 10), WHITE, { p: [x, -0.12, 0.26], glow: 0.7 });
  else for (const y of [-0.24, 0, 0.24]) k.box(0.3, 0.15, 0.06, WHITE, { p: [x + 0.08, y - 0.07, 0.25], glow: 0.7 });
  return k.build();
}

export function International(p: ShowProps) {
  const { st, mat } = useShow(p, LILAC, 0.55);
  const { o, set } = useParts();
  const g = useMemo(() => {
    const base = new Kit(11).box(9.4, 0.35, 8.6, STONE, { p: [0, 0, 0.3] }).box(1.9, 0.03, 8.4, PURPLE, { p: [0, 0.35, 0.3], glow: 0.5 });
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) base.box(0.1, 0.1, 0.1, YELLOW, { p: [s * 1.05, 0.35, -3.4 + i * 1.25], glow: 2 });
    // Visa counter: belt and scanner arch
    base.box(4.3, 0.4, 0.9, DARK, { p: [-2.55, 0.35, 3.5] }).box(4.3, 0.04, 0.66, '#4a4269', { p: [-2.55, 0.75, 3.5] });
    for (const z of [2.95, 4.05]) base.box(0.18, 1.35, 0.14, WHITE, { p: [-2.4, 0.35, z] });
    base.box(0.26, 0.2, 1.25, WHITE, { p: [-2.4, 1.7, 3.5] }).box(0.05, 0.05, 0.9, LILAC, { p: [-2.26, 1.66, 3.5], glow: 2.4 });
    const left = new Kit(12).box(3, 0.7, 3.6, WHITE, { p: [-1.6, 0.35, 0], facade: 2 }).extrude([[-2.6, 0], [-0.5, 0], [-0.5, 13], [-1.3, 14.5]], 2.4, DARK, { p: [0, 1, 0], facade: 1 });
    const right = new Kit(13).box(3, 0.7, 3.6, WHITE, { p: [1.6, 0.35, 0], facade: 2 }).extrude([[0.5, 0], [2.6, 0], [1.3, 12.5], [0.5, 11]], 2.4, PURPLE, { p: [0, 1, 0], facade: 1 });
    const bridges = new Kit(14); for (const y of [8.6, 10.6]) bridges.box(1, 0.3, 1.3, WHITE, { p: [0, y, 0], glow: 0.5 });
    const globe = new Kit(15).add(new THREE.IcosahedronGeometry(1.15, 4), '#1d1c66', { glow: 0.4 });
    // Dots on a sphere: a stylised globe, not a real map
    for (let i = 0; i < 150; i++) {
      const y = 1 - (i / 149) * 2, a = i * 2.39996, r = Math.sqrt(1 - y * y);
      if (Math.sin(a * 2 + y * 5) + Math.cos(y * 7 + a) < -0.1) continue;
      globe.add(new THREE.OctahedronGeometry(0.04), BLUE, { p: [Math.cos(a) * r * 1.16, y * 1.16, Math.sin(a) * r * 1.16], glow: 1.1 });
    }
    const halo = new Kit(16).add(new THREE.TorusGeometry(1.5, 0.025, 8, 90), LILAC, { r: [Math.PI / 2 + 0.3, 0, 0], glow: 2 }).add(new THREE.TorusGeometry(1.62, 0.018, 8, 90), WHITE, { r: [Math.PI / 2 - 0.35, 0.3, 0], glow: 1.4 });
    const arcs = new Kit(17); ROUTES.forEach((c, i) => arcs.add(new THREE.TubeGeometry(c, 28, 0.014, 6), i % 2 ? YELLOW : CORAL, { glow: 1.9 }));
    const worker = (c: string) => new Kit(18).add(new THREE.CapsuleGeometry(0.13, 0.3, 4, 10), c, { p: [0, 0.3, 0] }).add(new THREE.SphereGeometry(0.11, 14, 10), '#d9a889', { p: [0, 0.72, 0] })
      .add(new THREE.SphereGeometry(0.135, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), YELLOW, { p: [0, 0.74, 0], glow: 0.35 }).box(0.16, 0.22, 0.09, INK, { p: [0.2, 0.12, 0] }).build();
    const paper = new Kit(19).box(0.52, 0.05, 0.4, WHITE, { glow: 0.35 }).box(0.13, 0.01, 0.15, LILAC, { p: [-0.14, 0.051, -0.06], glow: 0.5 }).box(0.18, 0.01, 0.03, STONE, { p: [0.1, 0.051, -0.08] }).box(0.18, 0.01, 0.03, STONE, { p: [0.1, 0.051, 0] }).build();
    const tick = new Kit(20).bar([-0.16, 0.14, 0], [-0.03, 0, 0], 0.07, GREEN, { glow: 2.4 }).bar([-0.03, 0, 0], [0.24, 0.32, 0], 0.07, GREEN, { glow: 2.4 }).build();
    return { base: base.build(), left: left.build(), right: right.build(), bridges: bridges.build(), globe: globe.build(), halo: halo.build(), arcs: arcs.build(),
      workers: [worker(CORAL), worker(BLUE), worker(GREEN)], paper, tick, p1: puzzle(true, CORAL), p2: puzzle(false, PURPLE), dot: new THREE.SphereGeometry(0.05, 10, 8) };
  }, []);

  useFrame(() => {
    const { open, w } = st.current, t = live.time, e = smooth(open);
    o.left.position.x = -1.75 * e; o.right.position.x = 1.75 * e; o.bridges.scale.x = 1 + 3.5 * e;
    o.globe.position.set(0, 16.4 - 11 * e, 0.6 * e); o.globe.scale.setScalar(1 + e * (0.75 + w[1] * 0.35));
    o.spin.rotation.y = t * (0.22 + w[1] * 0.12); o.halo.rotation.y = -t * 0.3;
    pop(o.arcs, 0.35 + 0.65 * Math.max(w[1], 1 - e)); o.arcs.scale.setScalar(1); o.arcs.visible = e > 0.3;
    ROUTES.forEach((c, i) => { const d = o['dot' + i]; d.visible = e > 0.3; c.getPoint(smooth(beat(3.2, i * 0.23)), d.position as THREE.Vector3); d.scale.setScalar(0.7 + w[1] * 0.9); });
    // Work visas: papers go through the scanner and come out approved.
    for (let i = 0; i < 4; i++) {
      const u = beat(8, i / 4), x = -4.5 + u * 4; o['paper' + i].position.set(x, 0.79, 3.5);
      pop(o['paper' + i], Math.min(u * 14, (1 - u) * 14, 1) * smooth(open * 2));
      const k = smooth((x + 2.25) * 4); o['tick' + i].visible = k > 0.01; o['tick' + i].scale.setScalar(k * (1 + w[0] * 0.5) + 0.001); o['tick' + i].rotation.y = t * 1.5;
    }
    // Recruitment: people set out through the gateway.
    for (let i = 0; i < 8; i++) {
      const u = beat(9, i / 8), m = o['worker' + i]; m.position.set((i % 2 ? 0.42 : -0.42) + Math.sin(i) * 0.12, 0.38 + Math.abs(Math.sin(t * 6 + i)) * 0.05, 4.4 - u * 7.4); m.rotation.y = Math.PI;
      pop(m, Math.min(u * 10, (1 - u) * 8, 1) * smooth(open * 2), 1 + w[2] * 0.25);
    }
    // Matching: two pieces click together.
    const u = beat(3.4), join = smooth(u * 3) - smooth((u - 0.75) * 4), y = 1.75 + Math.sin(t * 1.4) * 0.07;
    o.p1.position.set(2.75 - (1 - join) * 0.55, y, 3); o.p2.position.set(3.75 + (1 - join) * 0.55, y, 3); o.p1.rotation.z = (1 - join) * 0.25; o.p2.rotation.z = -(1 - join) * 0.25;
    for (const k of ['p1', 'p2']) pop(o[k], smooth(open * 2) * (0.75 + w[3] * 0.35));
    const flash = THREE.MathUtils.clamp((u - 0.3) * 2.2, 0, 1); o.ring.position.set(3.25, y, 3.05); o.ring.scale.setScalar(0.3 + flash * 1.5 * (0.6 + w[3] * 0.4));
    ((o.ring as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = u > 0.3 ? (1 - flash) * open : 0;
  });

  return (
    <group>
      <mesh geometry={g.base} material={mat} receiveShadow />
      <mesh ref={set('left')} geometry={g.left} material={mat} castShadow /><mesh ref={set('right')} geometry={g.right} material={mat} castShadow /><mesh ref={set('bridges')} geometry={g.bridges} material={mat} />
      <group ref={set('globe')}>
        <mesh ref={set('halo')} geometry={g.halo} material={mat} />
        <group ref={set('spin')}><mesh geometry={g.globe} material={mat} /><mesh ref={set('arcs')} geometry={g.arcs} material={mat} />
          {ROUTES.map((_, i) => <mesh key={i} ref={set('dot' + i)} geometry={g.dot}><meshBasicMaterial color={[3, 2.7, 2]} toneMapped={false} /></mesh>)}</group>
      </group>
      {[0, 1, 2, 3].map((i) => <group key={i} ref={set('paper' + i)}><mesh geometry={g.paper} material={mat} /><mesh ref={set('tick' + i)} geometry={g.tick} material={mat} position={[0, 0.22, 0]} /></group>)}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} ref={set('worker' + i)} geometry={g.workers[i % 3]} material={mat} />)}
      <mesh ref={set('p1')} geometry={g.p1} material={mat} /><mesh ref={set('p2')} geometry={g.p2} material={mat} />
      <mesh ref={set('ring')}><ringGeometry args={[0.8, 0.88, 48]} /><meshBasicMaterial color={[2.4, 2.1, 0.9]} transparent depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}
