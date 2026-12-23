/**
 * Urri Travels: the finished showcase building.
 * An airport that opens up when you visit it, with one live scene per service:
 * flights take off, the hotel lights up, visas get stamped, balloons lift for tours.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Kit, cityMaterial, type V3 } from '../kit';
import { damp, live } from '../live';

const WHITE = '#f1edfb', STONE = '#8d86ab', DARK = '#241c45', PURPLE = '#4902BC', LILAC = '#a57bff', CORAL = '#F97171', YELLOW = '#FFD319';
const RUNWAY_Z = 9.3;

function planeGeometry(): THREE.BufferGeometry {
  const k = new Kit(7);
  const body: [number, number][] = [[0, -1.75], [0.05, -1.72], [0.16, -1.3], [0.26, -0.7], [0.28, 0], [0.28, 0.95], [0.24, 1.35], [0.13, 1.62], [0, 1.72]];
  k.add(new THREE.LatheGeometry(body.map(([x, y]) => new THREE.Vector2(x, y)), 20).rotateZ(-Math.PI / 2), WHITE);
  for (const s of [-1, 1]) {
    const wing = new THREE.ExtrudeGeometry(new THREE.Shape([[0.5, 0.15], [-0.12, 0.15], [-0.72, 1.95], [-0.46, 1.95]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.05, bevelEnabled: false });
    k.add(wing.rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2), WHITE, { p: [0, s > 0 ? -0.05 : -0.1, 0] });
    const tail = new THREE.ExtrudeGeometry(new THREE.Shape([[-1.2, 0.05], [-1.55, 0.05], [-1.8, 0.75], [-1.62, 0.75]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.035, bevelEnabled: false });
    k.add(tail.rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2), LILAC, { p: [0, 0.08, 0] });
    k.add(new THREE.CylinderGeometry(0.12, 0.1, 0.42, 14).rotateZ(-Math.PI / 2), PURPLE, { p: [0.18, -0.2, s * 0.72] });
    k.box(0.05, 0.04, 0.05, s > 0 ? '#3dff9a' : '#ff4a4a', { p: [-0.6, -0.08, s * 1.95], glow: 5 });
    for (let i = 0; i < 11; i++) k.box(0.075, 0.075, 0.02, YELLOW, { p: [-0.75 + i * 0.17, 0.05, s * 0.272], glow: 1.5 });
  }
  k.extrude([[-1.05, 0.2], [-1.55, 0.2], [-1.86, 0.95], [-1.56, 0.95]], 0.05, PURPLE, { glow: 0.5 });
  k.box(0.16, 0.09, 0.3, '#0b0818', { p: [1.36, 0.1, 0] });
  for (const [x, z] of [[1.05, 0], [-0.2, 0.3], [-0.2, -0.3]]) k.box(0.1, 0.26, 0.06, STONE, { p: [x, -0.42, z] });
  return k.build();
}

function staticGeometry(): THREE.BufferGeometry {
  const k = new Kit(2024);
  // Apron, runway and lights
  k.box(24, 0.05, 6.4, '#2a2250', { p: [0, 0, 4.2] }).box(23, 0.06, 2.2, '#0e0a1d', { p: [0, 0, RUNWAY_Z] });
  for (let x = -10; x <= 10; x += 1.7) k.box(0.9, 0.02, 0.1, WHITE, { p: [x, 0.06, RUNWAY_Z], glow: 0.5 });
  for (let x = -11.2; x <= 11.2; x += 1.12) for (const s of [-1, 1]) k.box(0.1, 0.1, 0.1, s > 0 ? '#ffd9a0' : '#9fc4ff', { p: [x, 0.06, RUNWAY_Z + s * 1.18], glow: 3 });
  for (const x of [-3.6, 3.6]) k.box(0.1, 0.02, 4.4, YELLOW, { p: [x, 0.05, 4.4], glow: 0.4 });
  // Terminal shell (open at the front so you can look in)
  k.box(13.6, 0.28, 6, STONE, { p: [0, 0, -1.5] }).box(13.2, 0.04, 5.6, '#cfc6ea', { p: [0, 0.28, -1.5] });
  k.box(13.4, 2.9, 0.25, DARK, { p: [0, 0.28, -4.3], facade: 1 });
  for (const s of [-1, 1]) k.box(0.2, 2.6, 5.6, DARK, { p: [s * 6.6, 0.28, -1.5], facade: 2 });
  for (let i = 0; i < 4; i++) {
    const x = -6.5 + i * 4.33;
    k.cyl(0.1, 0.13, 2.5, WHITE, { p: [x, 0.28, 1.2] }, 12);
    for (const s of [-1, 1]) if (Math.abs(x + s * 1.1) < 6.6) k.bar([x, 1.7, 1.2], [x + s * 1.1, 3.1, 1.2], 0.08, WHITE);
  }
  // Check-in desks
  for (let i = 0; i < 5; i++) k.box(0.9, 0.42, 0.4, PURPLE, { p: [-5.4 + i * 1.15, 0.32, -2.7] }).box(0.7, 0.26, 0.05, LILAC, { p: [-5.4 + i * 1.15, 1.25, -2.9], glow: 1.1 });
  // Luggage carousel
  k.cyl(0.62, 0.7, 0.3, '#4a4269', { p: [0.7, 0.32, -1.4] }, 28).cyl(0.62, 0.7, 0.3, '#4a4269', { p: [2.5, 0.32, -1.4] }, 28).box(1.8, 0.3, 1.3, '#4a4269', { p: [1.6, 0.32, -1.4] });
  k.box(1.7, 0.36, 0.3, CORAL, { p: [1.6, 0.62, -1.4], glow: 0.35 });
  // Visa desk with an open passport
  k.box(2.4, 0.5, 1.7, STONE, { p: [5, 0.32, -1.6] });
  for (const s of [-1, 1]) k.box(1, 0.08, 1.35, PURPLE, { p: [5 + s * 0.5, 0.84, -1.6], r: [0, 0, s * 0.09] }).box(0.9, 0.03, 1.22, WHITE, { p: [5 + s * 0.48, 0.93, -1.6], r: [0, 0, s * 0.09], glow: 0.22 });
  k.box(0.3, 0.02, 0.38, LILAC, { p: [4.45, 0.97, -1.8], glow: 0.5 });
  // Jet bridges
  for (const x of [-1.5, 5.7]) k.box(0.6, 0.6, 2.6, WHITE, { p: [x, 0.9, 2.5], facade: 2 }).cyl(0.12, 0.12, 0.9, STONE, { p: [x, 0, 3.3] }, 10);
  // Control tower
  k.cyl(0.55, 0.8, 6.6, WHITE, { p: [10, 0, -2.2] }).cyl(1.35, 0.8, 0.9, DARK, { p: [10, 6.6, -2.2] }).cyl(1.5, 1.3, 0.95, '#ffcf8a', { p: [10, 7.5, -2.2], glow: 0.75 }).cyl(1.6, 1.6, 0.18, WHITE, { p: [10, 8.45, -2.2] }).cyl(0.04, 0.07, 1.5, WHITE, { p: [10, 8.6, -2.2] });
  return k.build();
}

function roofGeometry(): THREE.BufferGeometry {
  const k = new Kit(9);
  const half = 2.24, R = 3.3, a0 = Math.asin(half / R), n = 16;
  for (let v = -1; v <= 1; v++) {
    const pts: [number, number][] = [];
    const arc = (r: number, i: number): [number, number] => { const a = -a0 + (2 * a0 * i) / n; return [Math.sin(a) * r, Math.cos(a) * r - Math.cos(a0) * R]; };
    for (let i = 0; i <= n; i++) pts.push(arc(R + 0.14, i));
    for (let i = n; i >= 0; i--) pts.push(arc(R, i));
    k.extrude(pts, 7, WHITE, { p: [v * 4.45, 3.1, -1.3] });
    const rim: [number, number][] = [];
    for (let i = 0; i <= n; i++) rim.push(arc(R + 0.17, i));
    for (let i = n; i >= 0; i--) rim.push(arc(R + 0.09, i));
    for (const z of [2.24, -1.3, -4.84]) k.extrude(rim, 0.08, LILAC, { p: [v * 4.45, 3.1, z], glow: 1.7 });
  }
  return k.build();
}

function hotelGeometry(): THREE.BufferGeometry {
  const k = new Kit(55).box(3.4, 0.7, 3.4, WHITE, { facade: 2 }).box(2.6, 6.6, 2.4, DARK, { p: [0, 0.7, 0], facade: 1 }).box(2.8, 0.2, 2.6, WHITE, { p: [0, 7.3, 0] });
  k.box(1.9, 0.12, 0.9, CORAL, { p: [0, 0.75, 1.95], glow: 0.9 });
  for (let i = 0; i < 5; i++) k.add(new THREE.OctahedronGeometry(0.17), YELLOW, { p: [-0.8 + i * 0.4, 7.85, 1.1], glow: 1.8 });
  return k.build();
}

function balloonGeometry(a: string, b: string): THREE.BufferGeometry {
  const k = new Kit(66);
  for (let i = 0; i < 12; i++) k.add(new THREE.SphereGeometry(1, 3, 16, (i / 12) * Math.PI * 2, Math.PI / 6, 0, Math.PI * 0.82), i % 2 ? a : b, { p: [0, 1.95, 0], glow: 0.38 });
  k.box(0.42, 0.32, 0.42, '#8a5a3c').box(0.12, 0.16, 0.12, YELLOW, { p: [0, 0.68, 0], glow: 4 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.bar([x * 0.19, 0.3, z * 0.19], [x * 0.42, 1.15, z * 0.42], 0.02, WHITE);
  return k.build();
}

const flight = new THREE.CatmullRomCurve3(([
  [-11, 0.62, 9.3], [-3, 0.62, 9.3], [5, 0.62, 9.3], [12, 2.6, 9.3], [22, 7.4, 8], [37, 14, -4], [44, 19, -30], [28, 23, -62],
  [-8, 25, -84], [-50, 23, -74], [-74, 19, -42], [-68, 14, -8], [-46, 8.5, 8], [-26, 3.6, 9.3], [-16, 1.1, 9.3],
] as V3[]).map((p) => new THREE.Vector3(...p)), true, 'centripetal');
flight.arcLengthDivisions = 600;
const LENGTH = flight.getLength();

const ROWS = [['FLIGHTS', 'NOW BOARDING'], ['HOTELS', 'CHECK IN OPEN'], ['VISAS', 'DOCUMENTS'], ['TOURS', 'DEPARTING']];
const GLYPHS = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';

function useBoard() {
  return useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 768; canvas.height = 256;
    const g = canvas.getContext('2d')!;
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
    let started = -9;
    const draw = (t: number, active: number) => {
      const age = t - started;
      g.fillStyle = '#0b0818'; g.fillRect(0, 0, 768, 256);
      g.font = '600 34px Poppins, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
      ROWS.forEach((row, y) => {
        const text = row[0].padEnd(9) + row[1].padEnd(15);
        [...text].forEach((ch, x) => {
          const settle = x * 0.045 + y * 0.12;
          const c = ch !== ' ' && age < settle + 0.35 ? GLYPHS[Math.floor((t * 24 + x * 7 + y * 3) % GLYPHS.length)] : ch;
          g.fillStyle = '#1b1436'; g.fillRect(8 + x * 31.4, 14 + y * 60, 28, 48);
          g.fillStyle = y === active ? '#FFD319' : '#f1edfb'; g.fillText(c, 22 + x * 31.4, 39 + y * 60);
        });
      });
      tex.needsUpdate = true;
    };
    draw(0, -1);
    return { tex, draw, restart: (t: number) => { started = t; } };
  }, []);
}

function useSign(text: string) {
  return useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 192;
    const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const draw = () => {
      const g = canvas.getContext('2d')!; g.clearRect(0, 0, 1024, 192);
      g.font = '150px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      g.fillText(text, 512, 104); tex.needsUpdate = true;
    };
    draw(); document.fonts?.load('150px Anton').then(draw).catch(() => {});
    return tex;
  }, [text]);
}

const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), one = new THREE.Vector3(1.5, 1.5, 1.5), up = new THREE.Vector3(0, 1, 0);
const PEOPLE = 30, BAGS = 12;

export function Travels({ open, service, hovered }: { open: boolean; service: number; hovered: boolean }) {
  const geo = useMemo(() => ({
    base: staticGeometry(), roof: roofGeometry(), hotel: hotelGeometry(), plane: planeGeometry(),
    balloons: [balloonGeometry(CORAL, WHITE), balloonGeometry(PURPLE, YELLOW), balloonGeometry(LILAC, WHITE)],
    stamp: new Kit(8).cyl(0.3, 0.3, 0.12, CORAL, { glow: 0.5 }).cyl(0.1, 0.16, 0.5, '#8a5a3c', { p: [0, 0.12, 0] }).add(new THREE.SphereGeometry(0.17, 16, 12), '#8a5a3c', { p: [0, 0.72, 0] }).build(),
    person: new THREE.CapsuleGeometry(0.075, 0.2, 3, 8).translate(0, 0.18, 0), bag: new THREE.BoxGeometry(0.2, 0.17, 0.13),
  }), []);
  const mat = useMemo(() => cityMaterial(0.8, LILAC), []);
  const hotelMat = useMemo(() => cityMaterial(0.55, CORAL), []);
  const board = useBoard(), sign = useSign('URRI TRAVELS');
  const roof = useRef<THREE.Group>(null), plane = useRef<THREE.Mesh>(null), stamp = useRef<THREE.Mesh>(null), ink = useRef<THREE.Mesh>(null);
  const beacon = useRef<THREE.Mesh>(null), balloons = useRef<THREE.Group>(null), people = useRef<THREE.InstancedMesh>(null), bags = useRef<THREE.InstancedMesh>(null);
  const s = useRef({ open: 0, flightU: 0.86, pop: 1, tours: 0, visas: 0, hotel: 0, boardAt: 0, lastStamp: 0 });

  useEffect(() => {
    if (open) board.restart(live.time);
    if (open && service === 0) { s.current.flightU = 0; s.current.pop = 0; }
  }, [open, service, board]);

  useEffect(() => {
    const cols = [CORAL, YELLOW, LILAC, '#6aaef5', '#45d0a6', WHITE];
    for (let i = 0; i < PEOPLE; i++) people.current?.setColorAt(i, new THREE.Color(cols[i % cols.length]));
    for (let i = 0; i < BAGS; i++) bags.current?.setColorAt(i, new THREE.Color(cols[(i * 5) % cols.length]));
    if (people.current?.instanceColor) people.current.instanceColor.needsUpdate = true;
    if (bags.current?.instanceColor) bags.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05), t = live.time, st = s.current;
    st.open = damp(st.open, open ? 1 : 0, 2.6, dt);
    mat.city.uHover.value = damp(mat.city.uHover.value, hovered && !open ? 1 : 0, 8, dt);
    hotelMat.city.uHover.value = damp(hotelMat.city.uHover.value, (hovered && !open) || (open && service === 1) ? 0.8 : 0, 6, dt);
    if (roof.current) { roof.current.position.y = st.open * 7 + Math.sin(t * 0.8) * 0.12 * st.open; }

    // Flight: roll, take off, circle the whole district, land again.
    st.pop = damp(st.pop, 1, 4, dt);
    flight.getPointAt(st.flightU, v);
    const speed = 3.6 + Math.min(Math.max(v.y - 0.6, 0) * 1.1, 8.5) + (st.flightU < 0.06 ? st.flightU * 60 : 0);
    st.flightU = (st.flightU + (speed * dt * live.motion) / LENGTH) % 1;
    if (plane.current) {
      flight.getTangentAt(st.flightU, v2);
      const flat = Math.atan2(-v2.z, v2.x), before = flight.getTangentAt((st.flightU + 0.985) % 1), turn = Math.atan2(-before.z, before.x);
      let bank = flat - turn; bank = Math.atan2(Math.sin(bank), Math.cos(bank));
      plane.current.position.set(v.x, Math.max(v.y, 0.62), v.z);
      plane.current.rotation.set(-bank * 1.6 * Math.min(v.y / 8, 1), flat, Math.asin(v2.y), 'YZX');
      plane.current.scale.setScalar(1.3 * Math.max(st.pop, 0.001));
    }

    // Hotel: rooms light up floor by floor.
    st.hotel = damp(st.hotel, open && service === 1 ? 1 : 0.5, 1.4, dt);
    hotelMat.city.uLit.value = st.hotel;

    // Visas: the stamp comes down on the passport.
    st.visas = damp(st.visas, open && service === 2 ? 1 : 0, 4, dt);
    const beat = (t * 0.62) % 1, down = beat < 0.18 ? beat / 0.18 : beat < 0.28 ? 1 : Math.max(1 - (beat - 0.28) / 0.25, 0);
    if (stamp.current) stamp.current.position.y = 1.02 + (0.55 + st.visas * 0.7) * (1 - down * down * (3 - 2 * down) * live.motion);
    if (ink.current) { const a = beat > 0.18 ? Math.max(1 - (beat - 0.18) * 1.5, 0) : 0; ink.current.scale.setScalar(0.5 + (1 - a) * 1.3); (ink.current.material as THREE.MeshBasicMaterial).opacity = a * (0.25 + st.visas * 0.75); }

    // Tours: balloons rise and drift.
    st.tours = damp(st.tours, open && service === 3 ? 1 : 0.12, 1.1, dt);
    balloons.current?.children.forEach((b, i) => {
      b.position.y = 0.1 + st.tours * (4.4 + i * 1.7) + Math.sin(t * 0.7 + i * 2) * 0.35 * (0.3 + st.tours);
      b.position.x = i * 2.1 - 2 + Math.sin(t * 0.23 + i) * 0.7 * st.tours;
      b.rotation.y = t * 0.12 + i;
    });

    if (beacon.current) beacon.current.scale.setScalar(0.5 + 0.7 * Math.max(Math.sin(t * 2.4), 0));
    if (st.open > 0.02 || hovered) {
      for (let i = 0; i < PEOPLE; i++) {
        const lane = i % 5, sp = 0.35 + ((i * 7) % 5) * 0.08, dir = i % 2 ? 1 : -1;
        let x = ((i * 2.37 + t * sp * dir) % 12.4 + 12.4) % 12.4 - 6.2;
        const z = -2.1 + lane * 0.78 + (lane === 0 ? 0 : lane === 1 ? 1.1 : 0.55);
        v.set(x, 0.32 + Math.abs(Math.sin(t * sp * 14 + i)) * 0.03, Math.min(z, 1));
        q.setFromAxisAngle(up, dir * Math.PI / 2);
        people.current?.setMatrixAt(i, m4.compose(v, q, one));
      }
      for (let i = 0; i < BAGS; i++) {
        const L = 1.8 * 2 + Math.PI * 2 * 0.55; let d = ((i / BAGS) * L + t * 0.45) % L; let a = 0;
        if (d < 1.8) v.set(0.7 + d, 0.71, -0.85);
        else if ((d -= 1.8) < Math.PI * 0.55) { a = d / 0.55; v.set(2.5 + Math.sin(a) * 0.55, 0.71, -1.4 + Math.cos(a) * 0.55); }
        else if ((d -= Math.PI * 0.55) < 1.8) v.set(2.5 - d, 0.71, -1.95);
        else { a = (d - 1.8) / 0.55; v.set(0.7 - Math.sin(a) * 0.55, 0.71, -1.4 - Math.cos(a) * 0.55); }
        bags.current?.setMatrixAt(i, m4.compose(v, q.setFromAxisAngle(up, a), one));
      }
      if (people.current) people.current.instanceMatrix.needsUpdate = true;
      if (bags.current) bags.current.instanceMatrix.needsUpdate = true;
    }
    if (open && t - st.boardAt > 0.07) { st.boardAt = t; board.draw(t, service); }
  });

  return (
    <group>
      <mesh geometry={geo.base} material={mat} castShadow receiveShadow />
      <group ref={roof}><mesh geometry={geo.roof} material={mat} castShadow />
        <mesh position={[0, 3.05, 2.4]}><planeGeometry args={[6.4, 1.2]} /><meshBasicMaterial map={sign} transparent color={[1.25, 1.15, 1.5]} depthWrite={false} toneMapped={false} /></mesh></group>
      <mesh position={[0, 1.7, 1.32]}><planeGeometry args={[13, 2.7]} /><meshStandardMaterial color="#b9a8ff" transparent opacity={0.13} roughness={0.05} metalness={0.6} depthWrite={false} /></mesh>
      <mesh position={[1.7, 2.05, -4.1]}><planeGeometry args={[5, 1.67]} /><meshBasicMaterial map={board.tex} color={[1.25, 1.2, 1.3]} toneMapped={false} /></mesh>
      <pointLight position={[0, 2.8, -1]} intensity={26} distance={13} color="#ffd6a3" />
      <instancedMesh ref={people} args={[geo.person, undefined, PEOPLE]} frustumCulled={false}><meshStandardMaterial roughness={0.7} emissive="#ffffff" emissiveIntensity={0.06} /></instancedMesh>
      <instancedMesh ref={bags} args={[geo.bag, undefined, BAGS]} frustumCulled={false}><meshStandardMaterial roughness={0.5} /></instancedMesh>
      <mesh geometry={geo.plane} material={mat} position={[-3.6, 0.62, 4.6]} rotation-y={Math.PI / 2} scale={1.25} castShadow />
      <mesh geometry={geo.plane} material={mat} position={[3.6, 0.62, 4.6]} rotation-y={Math.PI / 2} scale={1.25} castShadow />
      <mesh ref={plane} geometry={geo.plane} material={mat} />
      <mesh ref={stamp} geometry={geo.stamp} material={mat} position={[5.5, 1.6, -1.5]} />
      <mesh ref={ink} position={[5.5, 1.04, -1.5]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.26, 0.36, 40]} /><meshBasicMaterial color={[2.2, 0.7, 0.7]} transparent depthWrite={false} toneMapped={false} /></mesh>
      <mesh geometry={geo.hotel} material={hotelMat} position={[-10.4, 0, -1.6]} castShadow />
      <group ref={balloons} position={[-9, 0, 4.6]}>{geo.balloons.map((g, i) => <mesh key={i} geometry={g} material={mat} scale={0.9} />)}</group>
      <mesh ref={beacon} position={[10, 10.2, -2.2]}><sphereGeometry args={[0.13, 12, 10]} /><meshBasicMaterial color={[5, 0.5, 0.5]} toneMapped={false} /></mesh>
    </group>
  );
}
