/** Urri Sourcing: a trading hub whose shell lifts, ringed by the factories it connects to buyers. */
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { Kit } from '../kit';
import { live } from '../live';
import { beat, BLUE, CORAL, DARK, GREEN, pop, PURPLE, smooth, STEEL, STONE, useParts, useShow, WHITE, YELLOW, type ShowProps } from './shared';

const HUB = new THREE.Vector3(0, 0, -1.2);
const FACTORIES = [[-3.9, -3], [3.9, -3], [-4, 1.3], [4, 1.1]];
const FLIGHTS = FACTORIES.map(([x, z], i) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 2.6, z), new THREE.Vector3(x * 0.5, 7.4 + (i % 2) * 0.8, z * 0.5), new THREE.Vector3(HUB.x + Math.sign(x) * 1.1, 4.6, HUB.z + 0.6)));

export function Sourcing(p: ShowProps) {
  const { st, mat } = useShow(p, CORAL, 0.55);
  const { o, set } = useParts();
  const g = useMemo(() => {
    const base = new Kit(31).cyl(2.7, 2.9, 0.3, STONE, { p: [0, 0, HUB.z] }, 6).cyl(2.2, 2.3, 1, DARK, { p: [0, 0.3, HUB.z], facade: 2 }, 6).cyl(2.25, 2.25, 0.08, WHITE, { p: [0, 1.3, HUB.z] }, 6);
    FACTORIES.forEach(([x, z], i) => {
      base.box(1.7, 1.2, 1.7, i % 2 ? STONE : WHITE, { p: [x, 0, z], facade: 1 });
      for (const d of [-0.42, 0.42]) base.extrude([[-0.42, 0], [0.42, 0], [0.42, 0.55]], 1.7, i % 2 ? PURPLE : DARK, { p: [x + d, 1.2, z] });
      base.cyl(0.11, 0.14, 2.3, WHITE, { p: [x + 0.62, 0, z - 0.6] }, 10).cyl(0.13, 0.13, 0.12, CORAL, { p: [x + 0.62, 2.2, z - 0.6], glow: 1.4 }, 10);
      base.bar([x, 0.05, z], [HUB.x + Math.sign(x) * 2, 0.05, HUB.z], 0.1, CORAL, { glow: 1.1 });
    });
    // Inspection line
    base.box(7.4, 0.55, 0.95, DARK, { p: [0.2, 0, 3.6] }).box(7.4, 0.05, 0.7, '#4a4269', { p: [0.2, 0.55, 3.6] });
    for (const z of [3.05, 4.15]) base.box(0.2, 1.5, 0.14, WHITE, { p: [0.2, 0, z] });
    base.box(0.5, 0.3, 1.3, WHITE, { p: [0.2, 1.5, 3.6] }).box(1.1, 0.5, 0.7, STEEL, { p: [1.65, 0, 4.55] });
    // Balance
    base.cyl(0.55, 0.65, 0.14, YELLOW, { p: [0, 1.38, HUB.z] }).cyl(0.06, 0.09, 2, YELLOW, { p: [0, 1.4, HUB.z], glow: 0.3 }, 12);
    const shell = new Kit(32).cyl(2.2, 2.2, 3, DARK, { facade: 1 }, 6).cyl(2.4, 2.4, 0.28, CORAL, { p: [0, 3, 0], glow: 1.1 }, 6).cyl(0.05, 0.1, 1.3, WHITE, { p: [0, 3.2, 0] }, 10);
    const halo = new Kit(33).add(new THREE.TorusGeometry(1.5, 0.05, 8, 60), CORAL, { r: [Math.PI / 2, 0, 0], glow: 2 });
    for (let i = 0; i < 3; i++) halo.add(new THREE.SphereGeometry(0.2, 14, 10), WHITE, { p: [Math.sin(i * 2.094) * 1.5, 0, Math.cos(i * 2.094) * 1.5], glow: 1.4 });
    const beam = new Kit(34).box(2.6, 0.09, 0.09, YELLOW, { p: [0, -0.04, 0], glow: 0.4 }).add(new THREE.SphereGeometry(0.13, 14, 10), YELLOW, { glow: 0.6 });
    const pan = (goods: boolean) => {
      const k = new Kit(35).cyl(0.52, 0.36, 0.12, YELLOW, { p: [0, -1.05, 0], glow: 0.25 }, 28);
      for (let i = 0; i < 3; i++) k.bar([0, 0, 0], [Math.sin(i * 2.094) * 0.46, -0.94, Math.cos(i * 2.094) * 0.46], 0.025, WHITE);
      if (goods) k.box(0.4, 0.36, 0.4, CORAL, { p: [0, -0.93, 0] }).box(0.42, 0.06, 0.1, WHITE, { p: [0, -0.77, 0] });
      else for (let i = 0; i < 4; i++) k.cyl(0.2, 0.2, 0.07, GREEN, { p: [(i % 2) * 0.05, -0.93 + i * 0.085, 0], glow: 0.7 }, 20);
      return k.build();
    };
    const crate = (c: string, bad = false) => { const k = new Kit(36).box(0.5, 0.44, 0.5, c).box(0.52, 0.45, 0.1, WHITE); if (bad) for (const s of [-1, 1]) k.bar([-0.13, 0.62 - s * 0.13, 0], [0.13, 0.62 + s * 0.13, 0], 0.06, CORAL, { glow: 2.4 }); return k.build(); };
    const drone = new Kit(37).box(0.42, 0.13, 0.32, WHITE).box(0.08, 0.05, 0.05, GREEN, { p: [0.22, 0.03, 0], glow: 3 }).box(0.42, 0.34, 0.36, YELLOW, { p: [0, -0.42, 0] }).bar([0, 0, 0], [0, -0.1, 0], 0.05, STEEL);
    for (const x of [-1, 1]) for (const z of [-1, 1]) drone.bar([0, 0.09, 0], [x * 0.38, 0.13, z * 0.34], 0.05, STEEL).cyl(0.2, 0.2, 0.015, BLUE, { p: [x * 0.38, 0.16, z * 0.34], glow: 0.9 }, 18);
    const pin = new Kit(38).add(new THREE.SphereGeometry(0.3, 20, 14), GREEN, { p: [0, 0.75, 0], glow: 0.9 }).cyl(0.26, 0.01, 0.6, GREEN, { glow: 0.9 }, 20).add(new THREE.SphereGeometry(0.13, 14, 10), WHITE, { p: [0, 0.78, 0.22], glow: 1.4 });
    return { base: base.build(), shell: shell.build(), halo: halo.build(), beam: beam.build(), goods: pan(true), coins: pan(false), crates: [crate(BLUE), crate(PURPLE), crate(STONE, true), crate(BLUE), crate(PURPLE)], drone: drone.build(), pin: pin.build() };
  }, []);

  useFrame(() => {
    const { open, w } = st.current, t = live.time, e = smooth(open);
    o.shell.position.y = 1.38 + e * 4.4; o.shell.rotation.y = e * 1.05; o.halo.rotation.y = t * 0.6;
    // Suppliers: a sweep circles the hub; each factory is pinned as it passes.
    const sweep = t * 1.25; o.radar.rotation.z = -sweep; o.radar.visible = w[0] > 0.01;
    ((o.radar as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.3 * w[0];
    FACTORIES.forEach(([x, z], i) => {
      const a = Math.atan2(z - HUB.z, x), since = ((((sweep + 0.45 - a) % 6.283) + 6.283) % 6.283) / 6.283;
      pop(o['pin' + i], smooth(open * 2) * (0.6 + w[0] * (0.35 + 0.7 * Math.exp(-since * 7)))); o['pin' + i].position.y = 2.15 + Math.sin(t * 2 + i) * 0.08; o['pin' + i].rotation.y = Math.sin(t + i) * 0.5;
    });
    // Pricing: the balance swings, then settles level.
    const u = beat(5), tilt = Math.exp(-u * 4.5) * Math.cos(u * 22) * 0.42 * (0.25 + w[1] * 0.75);
    o.beam.rotation.z = tilt; o.panL.rotation.z = -tilt; o.panR.rotation.z = -tilt;
    // Quality: every box is scanned; the faulty one is taken off the line.
    let scanning = 0;
    for (let i = 0; i < 5; i++) {
      const v = beat(10, i / 5), x = -3.3 + v * 7; let z = 3.6, y = 0.6, turn = 0;
      if (i === 2 && x > 0.9) { const k = smooth((x - 0.9) / 0.9); z += k * 0.98; y -= k * k * 0.12; turn = k * 0.7; }
      const c = o['crate' + i]; c.position.set(i === 2 ? Math.min(x, 1.65) : x, y, z); c.rotation.y = turn; pop(c, Math.min(v * 14, (1 - v) * 14, 1) * smooth(open * 2.5));
      if (Math.abs(x - 0.2) < 0.45) scanning = i === 2 ? 2 : 1;
    }
    const lamp = (o.lamp as THREE.Mesh).material as THREE.MeshBasicMaterial; lamp.opacity = scanning ? 0.18 + w[2] * 0.3 : 0; lamp.color.setRGB(scanning === 2 ? 2.6 : 0.3, scanning === 2 ? 0.4 : 2.2, scanning === 2 ? 0.4 : 1.2);
    // Delivery: drones carry goods between factories and the hub.
    FLIGHTS.forEach((c, i) => { const v = beat(6.5, i * 0.27), d = o['drone' + i]; c.getPoint(smooth(v), d.position as THREE.Vector3); d.rotation.set(0, i * 1.3 + t * 0.2, Math.sin(t * 3 + i) * 0.07); pop(d, Math.min(v * 9, (1 - v) * 9, 1) * smooth(open * 2) * (0.65 + w[3] * 0.65)); });
  });

  return (
    <group>
      <mesh geometry={g.base} material={mat} castShadow receiveShadow />
      <group ref={set('shell')} position-z={HUB.z}><mesh geometry={g.shell} material={mat} castShadow /><mesh ref={set('halo')} geometry={g.halo} material={mat} position-y={4.3} /></group>
      <mesh ref={set('radar')} position={[0, 0.34, HUB.z]} rotation-x={-Math.PI / 2}><circleGeometry args={[5.6, 32, 0, 0.9]} /><meshBasicMaterial color={[0.4, 2, 1.3]} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      {FACTORIES.map(([x, z], i) => <mesh key={i} ref={set('pin' + i)} geometry={g.pin} material={mat} position={[x, 2.2, z]} />)}
      <group position={[0, 3.35, HUB.z]}><group ref={set('beam')}><mesh geometry={g.beam} material={mat} /><mesh ref={set('panL')} geometry={g.goods} material={mat} position-x={-1.25} /><mesh ref={set('panR')} geometry={g.coins} material={mat} position-x={1.25} /></group></group>
      {g.crates.map((c, i) => <mesh key={i} ref={set('crate' + i)} geometry={c} material={mat} />)}
      <mesh ref={set('lamp')} position={[0.2, 1.05, 3.6]}><boxGeometry args={[0.42, 0.9, 0.85]} /><meshBasicMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
      {FLIGHTS.map((_, i) => <mesh key={i} ref={set('drone' + i)} geometry={g.drone} material={mat} />)}
    </group>
  );
}
