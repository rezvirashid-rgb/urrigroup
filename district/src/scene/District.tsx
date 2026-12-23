import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { bySlug, statusColor } from '../data/roster';
import { litByStatus, makeBuilding, type Building } from './buildings';
import { cityMaterial } from './kit';
import { placementOf, placements, PLATE_Y, type Placement } from './layout';
import { damp, live, rig } from './live';
import { Travels } from './travels';
import { HORIZON, makeCars, makeGround, makeMonument, makeSky, makeWater } from './world';

export type Mode = 'hero' | 'explore' | 'focus';
export interface Quality { dpr: number; bloom: boolean; mirror: boolean; shadows: boolean; cars: number }
export const QUALITY: Quality[] = [
  { dpr: 0.8, bloom: false, mirror: false, shadows: false, cars: 6 },
  { dpr: 1.25, bloom: false, mirror: false, shadows: false, cars: 9 },
  { dpr: 1.5, bloom: true, mirror: false, shadows: true, cars: 12 },
  { dpr: 1.75, bloom: true, mirror: true, shadows: true, cars: 16 },
];

interface SceneProps {
  mode: Mode; slug: string | null; service: number; hovered: string | null; level: number; autoTune: boolean;
  onHover: (slug: string | null) => void; onPick: (slug: string) => void; onSlow: () => void; onReady: () => void;
  markers: React.RefObject<HTMLDivElement | null>;
}

// Building sizes are needed by both the camera and the labels.
const built = new Map<string, Building>();
const building = (slug: string) => {
  if (!built.has(slug)) built.set(slug, makeBuilding(slug) ?? { geo: new THREE.BufferGeometry(), height: 7, radius: 9 });
  return built.get(slug)!;
};

/** Where the camera should be for each view. */
function viewFor(mode: Mode, slug: string | null, service: number, aspect: number) {
  const tall = aspect < 0.85, far = aspect < 1.5 ? Math.min(1.5 / aspect, 2.1) : 1;
  if (mode === 'focus' && slug) {
    const { pos: [x, , z] } = placementOf(slug), b = building(slug);
    let v = { x, y: PLATE_Y + b.height * 0.45, z, radius: Math.max(b.height * 2.5, b.radius * 5), theta: 0.42, phi: 1.2 };
    if (slug === 'urri-travels') {
      const at = (dx: number, y: number, dz: number, radius: number, theta: number, phi: number) => ({ x: x + dx, y: PLATE_Y + y, z: z + dz, radius, theta, phi });
      v = [at(1, 2, 5, 34, -0.55, 1.24), at(-9.4, 3.8, -1, 21, 0.42, 1.27), at(4.6, 1.5, -1.4, 12, 0.06, 1.08), at(-7.5, 6, 3.5, 32, 0.32, 1.33)][service] ?? at(0, 2.7, 1, 28, -0.1, 1.29);
    }
    return { ...v, radius: v.radius * (tall ? Math.min(far, 1.45) : 1), shiftX: tall ? 0 : -0.15, shiftY: tall ? 0.2 : 0 };
  }
  if (mode === 'explore') return { x: 0, y: 3, z: 3, radius: 122 * far, theta: 0.16, phi: 1.04, shiftX: 0, shiftY: -0.06 };
  return { x: 0, y: 5, z: 4, radius: (tall ? 92 : 104) * far, theta: 0.42, phi: 1.36, shiftX: tall ? 0 : 0.14, shiftY: tall ? -0.17 : -0.04 };
}

function CameraRig({ mode, slug, service }: Pick<SceneProps, 'mode' | 'slug' | 'service'>) {
  const { camera, gl, size } = useThree();
  const base = useRef(100), arrived = useRef(false);

  useEffect(() => {
    const v = viewFor(mode, slug, service, size.width / size.height);
    base.current = v.radius;
    rig.theta = Math.atan2(Math.sin(rig.theta - v.theta), Math.cos(rig.theta - v.theta)) + v.theta;   // shortest way round
    gsap.killTweensOf(rig, 'x,y,z,radius,theta,phi,shiftX,shiftY');
    if (!live.motion) { Object.assign(rig, v); return; }
    if (!arrived.current) { arrived.current = true; Object.assign(rig, v, { radius: v.radius * 1.35, theta: v.theta - 0.5, phi: v.phi - 0.16 }); }
    gsap.to(rig, { ...v, duration: mode === 'focus' ? 2.1 : 2.4, ease: 'power3.inOut' });
  }, [mode, slug, service, size.width, size.height]);

  // Drag to orbit, wheel or pinch to zoom. Off in hero mode so the page scrolls normally.
  useEffect(() => {
    if (mode === 'hero') return;
    const el = gl.domElement, points = new Map<number, { x: number; y: number }>();
    let spread = 0;
    const zoom = (f: number) => {
      gsap.killTweensOf(rig, 'radius');
      rig.radius = THREE.MathUtils.clamp(rig.radius * f, base.current * 0.45, base.current * 1.5);
    };
    const down = (e: PointerEvent) => { points.set(e.pointerId, { x: e.clientX, y: e.clientY }); spread = 0; };
    const move = (e: PointerEvent) => {
      const p = points.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (points.size === 1) {
        gsap.killTweensOf(rig, 'theta,phi');
        rig.theta -= dx * 0.005; rig.phi = THREE.MathUtils.clamp(rig.phi - dy * 0.004, 0.5, 1.44);
      } else if (points.size === 2) {
        const [a, b] = [...points.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (spread) zoom(spread / d);
        spread = d;
      }
    };
    const release = (e: PointerEvent) => { points.delete(e.pointerId); spread = 0; };
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(THREE.MathUtils.clamp(e.deltaY, -120, 120) * 0.0012)); };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release);
      el.removeEventListener('wheel', wheel);
    };
  }, [mode, gl]);

  useFrame((state, dt) => {
    rig.px = damp(rig.px, state.pointer.x * live.motion, 2, dt); rig.py = damp(rig.py, state.pointer.y * live.motion, 2, dt);
    const drift = mode === 'hero' ? Math.sin(live.time * 0.07) * 0.13 : mode === 'focus' ? Math.sin(live.time * 0.16) * 0.045 : 0;
    const theta = rig.theta + drift + rig.px * 0.035, phi = Math.min(rig.phi - rig.py * 0.02, 1.46);
    camera.position.set(rig.x + Math.sin(phi) * Math.sin(theta) * rig.radius, rig.y + Math.cos(phi) * rig.radius, rig.z + Math.sin(phi) * Math.cos(theta) * rig.radius);
    camera.lookAt(rig.x, rig.y, rig.z);
    (camera as THREE.PerspectiveCamera).setViewOffset(state.size.width, state.size.height, -rig.shiftX * state.size.width, rig.shiftY * state.size.height, state.size.width, state.size.height);
    camera.updateMatrixWorld();
  }, -2);
  return null;
}

function BuildingMesh({ place, hovered, focused, onHover, onPick, children }: {
  place: Placement; hovered: boolean; focused: boolean; onHover: SceneProps['onHover']; onPick: SceneProps['onPick']; children?: React.ReactNode;
}) {
  const company = bySlug(place.slug)!, b = building(place.slug), planned = company.status === 'development';
  const mat = useMemo(() => {
    const m = cityMaterial(litByStatus[company.status], statusColor[company.status]);
    if (planned) Object.assign(m, { transparent: true, opacity: 0.55 });
    return m;
  }, [company.status, planned]);
  const edges = useMemo(() => (planned ? new THREE.EdgesGeometry(b.geo, 40) : null), [b, planned]);
  const spins = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((_, dt) => {
    mat.city.uHover.value = damp(mat.city.uHover.value, hovered ? 1 : focused ? 0.25 : 0, 8, dt);
    b.spins?.forEach((s, i) => { const m = spins.current[i]; if (m) m.rotation[s.axis] = live.time * s.speed; });
  });
  const pick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.delta < 7) onPick(place.slug); };
  const w = children ? 25 : b.radius * 2, d = children ? 17 : b.radius * 2;
  return (
    <group position={place.pos}>
      {children ?? <>
        <mesh geometry={b.geo} material={mat} castShadow receiveShadow />
        {edges && <lineSegments geometry={edges}><lineBasicMaterial color={[0.7, 0.85, 1.9]} transparent opacity={0.55} toneMapped={false} /></lineSegments>}
        {b.spins?.map((s, i) => <group key={i} position={s.pos} rotation={s.tilt}><mesh ref={(m) => { spins.current[i] = m; }} geometry={s.geo} material={mat} /></group>)}
      </>}
      <mesh visible={false} position={[0, b.height / 2, children ? 2.5 : 0]} onClick={pick}
        onPointerOver={(e) => { e.stopPropagation(); onHover(place.slug); }} onPointerOut={() => onHover(null)}>
        <boxGeometry args={[w, b.height, d]} />
      </mesh>
    </group>
  );
}

function World({ q }: { q: Quality }) {
  const { scene, gl } = useThree();
  const ground = useMemo(makeGround, []), monument = useMemo(makeMonument, []);
  const sky = useMemo(makeSky, []), water = useMemo(() => makeWater(q.mirror), [q.mirror]);
  const mat = useMemo(() => Object.assign(cityMaterial(1), { roughness: 0.95, metalness: 0 }), []);
  const cars = useMemo(() => makeCars(q.cars), [q.cars]);
  const lamps = useRef<THREE.InstancedMesh>(null);
  useEffect(() => () => water.dispose(), [water]);
  useLayoutEffect(() => {
    // Glass and metal reflect our own dusk sky; no image downloads needed.
    const pmrem = new THREE.PMREMGenerator(gl), s = new THREE.Scene(); s.add(makeSky());
    const env = pmrem.fromScene(s, 0, 1, 2000);
    scene.environment = env.texture; scene.environmentIntensity = 1.7;
    scene.fog = new THREE.FogExp2(HORIZON, 0.0021);
    return () => { env.dispose(); pmrem.dispose(); };
  }, [scene, gl]);
  useLayoutEffect(() => {
    cars.forEach((c, i) => lamps.current?.setColorAt(i, new THREE.Color(...(c.v > 0 ? [3.2, 2.7, 1.9] : [3, 0.5, 0.45]) as [number, number, number])));
    if (lamps.current?.instanceColor) lamps.current.instanceColor.needsUpdate = true;
  }, [cars]);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    sky.position.copy(state.camera.position);
    water.time.value = live.time;
    cars.forEach((c, i) => {
      const a = c.a + live.time * c.v;
      tmp.position.set(c.cx + Math.sin(a) * c.r, PLATE_Y + 0.16, c.cz + Math.cos(a) * c.r); tmp.rotation.y = a; tmp.updateMatrix();
      lamps.current?.setMatrixAt(i, tmp.matrix);
    });
    if (lamps.current) lamps.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <primitive object={sky} /><primitive object={water.mesh} />
      <mesh geometry={ground} material={mat} receiveShadow />
      <mesh geometry={monument} material={mat} position={[0, PLATE_Y + 0.3, 0]} castShadow />
      <instancedMesh key={cars.length} ref={lamps} args={[undefined, undefined, cars.length]} frustumCulled={false}><boxGeometry args={[0.62, 0.13, 0.17]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <hemisphereLight args={['#8d6bff', '#1a1030', 0.75]} />
      <directionalLight position={[-55, 42, 58]} intensity={1.5} color="#c3b4ff" castShadow={q.shadows} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.05}
        shadow-camera-left={-62} shadow-camera-right={62} shadow-camera-top={62} shadow-camera-bottom={-62} shadow-camera-near={10} shadow-camera-far={190} />
      <directionalLight position={[-40, 14, -90]} intensity={1.1} color="#ff8fa0" />
    </>
  );
}

/** Company name tags. Real HTML buttons, so they work with touch, keyboard and screen readers. */
function Markers({ mode, hovered, markers }: Pick<SceneProps, 'mode' | 'hovered' | 'markers'>) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    const root = markers.current; if (!root) return;
    const items = placements.map((p, i) => {
      v.set(p.pos[0], p.pos[1] + building(p.slug).height + 1.6, p.pos[2]); const dist = v.distanceTo(camera.position); v.project(camera);
      return { el: root.children[i] as HTMLElement, slug: p.slug, x: (v.x * 0.5 + 0.5) * size.width, y: (-v.y * 0.5 + 0.5) * size.height, dist, on: v.z < 1 };
    }).sort((a, b) => (a.slug === hovered ? -1 : b.slug === hovered ? 1 : a.dist - b.dist));
    const taken: [number, number, number][] = [];
    for (const it of items) {
      if (!it.el) continue;
      const show = it.on && (mode === 'explore' || (mode === 'hero' && it.slug === hovered));
      it.el.classList.toggle('is-on', show); it.el.classList.toggle('is-hot', it.slug === hovered);
      if (!show) continue;
      const w = it.el.dataset.w ? +it.el.dataset.w : (it.el.dataset.w = String(it.el.scrollWidth + 14), it.el.scrollWidth + 14);
      const clash = taken.some(([x, y, ow]) => Math.abs(x - it.x) < (ow + w) / 2 && Math.abs(y - it.y) < 34);
      it.el.classList.toggle('is-dot', clash);
      if (!clash) taken.push([it.x, it.y, w]);
      it.el.style.transform = `translate(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  });
  return null;
}

/** Draws the frame (with glow on capable devices) and steps quality down if frames get slow. */
function Renderer({ q, autoTune, onSlow, onReady }: { q: Quality; autoTune: boolean; onSlow: () => void; onReady: () => void }) {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    if (!q.bloom) return null;
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 0.95));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, q.bloom]);
  useLayoutEffect(() => { composer?.setPixelRatio(gl.getPixelRatio()); composer?.setSize(size.width, size.height); }, [composer, size, gl, q.dpr]);
  useEffect(() => () => composer?.dispose(), [composer]);
  const stat = useRef({ frames: 0, total: 0, shown: 0 });
  useEffect(() => { stat.current.frames = -20; stat.current.total = 0; }, [q]);
  useFrame((_, dt) => {
    composer ? composer.render(dt) : gl.render(scene, camera);
    const s = stat.current;
    if (++s.shown === 3) onReady();
    if (dt > 0.4) return;                       // tab was hidden
    if (++s.frames <= 0) return;                // let shaders settle after a change
    s.total += dt;
    if (s.frames === 50) { if (autoTune && s.total / 50 > 1 / 32) onSlow(); s.frames = 0; s.total = 0; }
  }, 1);
  return null;
}

function Clock() { useFrame((_, dt) => { live.time += Math.min(dt, 0.05) * (live.motion || 0.0); }, -3); return null; }

export default function District(p: SceneProps & { running: boolean }) {
  const q = QUALITY[p.level];
  return (
    <Canvas aria-hidden tabIndex={-1} frameloop={p.running ? 'always' : 'never'} shadows={q.shadows ? 'percentage' : false} dpr={[Math.min(1, q.dpr), q.dpr]}
      camera={{ fov: 32, near: 2, far: 3200 }}
      gl={{ antialias: !q.bloom, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; (window as unknown as { __urri?: unknown }).__urri = gl.info; }}>
      <Clock />
      <CameraRig mode={p.mode} slug={p.slug} service={p.service} />
      <World q={q} />
      {placements.map((pl) => (
        <BuildingMesh key={pl.slug} place={pl} hovered={p.hovered === pl.slug} focused={p.mode === 'focus' && p.slug === pl.slug} onHover={p.onHover} onPick={p.onPick}>
          {pl.slug === 'urri-travels' ? <Travels open={p.mode === 'focus' && p.slug === pl.slug} service={p.service} hovered={p.hovered === pl.slug} /> : undefined}
        </BuildingMesh>
      ))}
      <Markers mode={p.mode} hovered={p.hovered} markers={p.markers} />
      <Renderer q={q} autoTune={p.autoTune} onSlow={p.onSlow} onReady={p.onReady} />
    </Canvas>
  );
}
