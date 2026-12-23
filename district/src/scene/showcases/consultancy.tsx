/** Urri Consultancy: a twisting tower whose floors fan out, with ideas played out on the terrace stage. */
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { Kit, type V3 } from '../kit';
import { live } from '../live';
import { beat, BLUE, CORAL, DARK, GREEN, LILAC, pop, PURPLE, smooth, STONE, useParts, useShow, WHITE, YELLOW, type ShowProps } from './shared';

const FLOORS = 8, TOWER_Z = -1.8, STAGE: V3 = [0, 1.12, 3.1];
const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 24);
const PAWN: [number, number][] = [[0, 0], [0.14, 0], [0.14, 0.04], [0.06, 0.1], [0.045, 0.24], [0.09, 0.27], [0.08, 0.36], [0, 0.4]];
const QUEEN: [number, number][] = [[0, 0], [0.19, 0], [0.19, 0.06], [0.09, 0.14], [0.065, 0.48], [0.13, 0.54], [0.17, 0.72], [0.06, 0.7], [0.05, 0.8], [0, 0.82]];
const SQUARE = 0.4, sq = (c: number, r: number): [number, number] => [(c - 2.5) * SQUARE, (r - 2.5) * SQUARE];
const MOVES = [sq(1, 5), sq(1, 2), sq(4, 2), sq(4, 5)];
const MARKETS: [number, number, number][] = [[-0.75, 0.42, 0.45], [0.2, 0.62, -0.2], [0.85, 0.36, 0.5], [-0.35, 0.36, -0.8]];

export function Consultancy(p: ShowProps) {
  const { st, mat } = useShow(p, GREEN, 0.55, 0);
  const { o, set } = useParts();
  const g = useMemo(() => {
    const base = new Kit(141).box(8, 0.35, 9, STONE).box(6, 0.75, 5, WHITE, { p: [0, 0.35, TOWER_Z], facade: 2 }).cyl(1.75, 1.95, 0.72, DARK, { p: [0, 0.35, STAGE[2]] }, 56).add(new THREE.TorusGeometry(1.78, 0.035, 8, 80), GREEN, { p: [0, 1.07, STAGE[2]], r: [Math.PI / 2, 0, 0], glow: 1.8 });
    for (const s of [-1, 1]) base.box(1.1, 0.35, 0.5, PURPLE, { p: [s * 3.1, 0.35, 3.4] }).add(new THREE.IcosahedronGeometry(0.42, 1), '#2f6e62', { p: [s * 3.1, 1.05, 3.4] });
    const floors = Array.from({ length: FLOORS }, (_, i) => { const w = 4 - i * 0.24; const k = new Kit(142 + i).box(w, 1.86, w, i % 3 === 2 ? PURPLE : DARK, { facade: 1 }).box(w + 0.06, 0.08, w + 0.06, i % 2 ? GREEN : LILAC, { p: [0, 1.88, 0], glow: 1.3 }); if (i === FLOORS - 1) k.cyl(0.03, 0.09, 2.6, WHITE, { p: [0, 1.9, 0] }).add(new THREE.SphereGeometry(0.16, 14, 10), GREEN, { p: [0, 4.5, 0], glow: 3 }); return k.build(); });
    const board = new Kit(160).box(2.7, 0.1, 2.7, PURPLE, { p: [0, -0.1, 0] });
    for (let c = 0; c < 6; c++) for (let r = 0; r < 6; r++) { const [x, z] = sq(c, r); board.box(SQUARE, 0.04, SQUARE, (c + r) % 2 ? '#2b2152' : WHITE, { p: [x, 0, z], glow: 0.08 }); }
    for (const [c, r] of [[0, 4], [2, 4], [3, 5], [5, 5]]) { const [x, z] = sq(c, r); board.add(lathe(PAWN), YELLOW, { p: [x, 0.04, z], glow: 0.12 }); }
    for (const [c, r] of [[0, 1], [2, 0], [3, 1], [5, 0]]) { const [x, z] = sq(c, r); board.add(lathe(PAWN), CORAL, { p: [x, 0.04, z], glow: 0.12 }); }
    const u = new THREE.CatmullRomCurve3([[-0.7, 1.9, 0], [-0.7, 1.1, 0], [-0.45, 0.5, 0], [0, 0.3, 0], [0.45, 0.5, 0], [0.7, 1.1, 0], [0.7, 1.9, 0]].map((v) => new THREE.Vector3(...(v as V3))));
    const mark = (c: string, a: string) => new Kit(161).add(new THREE.TubeGeometry(u, 40, 0.2, 12), c, { glow: 0.6 }).add(new THREE.SphereGeometry(0.2, 14, 10), c, { p: [-0.7, 1.9, 0], glow: 0.6 }).add(new THREE.SphereGeometry(0.2, 14, 10), c, { p: [0.7, 1.9, 0], glow: 0.6 })
      .bar([0.1, 0.28, 0.24], [1.3, 0.28, 0.24], 0.13, a, { glow: 1 }).bar([0.95, 0.63, 0.24], [1.3, 0.28, 0.24], 0.13, a, { glow: 1 }).bar([0.95, -0.07, 0.24], [1.3, 0.28, 0.24], 0.13, a, { glow: 1 }).build();
    const swatches = new Kit(162); [PURPLE, CORAL, YELLOW, GREEN].forEach((c, i) => swatches.box(0.42, 0.42, 0.07, c, { p: [Math.sin(i * 1.571) * 1.55, 0.8 + (i % 2) * 0.5, Math.cos(i * 1.571) * 1.55], r: [0, i * 1.571, 0], glow: 0.55 }));
    const land = new Kit(163);
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const d = Math.hypot(x, z); if (d > 4.4) continue; const h = Math.sin(x * 1.1 + 1) * Math.cos(z * 0.9) + Math.sin((x + z) * 0.7); land.box(0.31, h > 0 ? 0.12 + h * 0.13 : 0.05, 0.31, h > 0 ? (h > 0.9 ? GREEN : '#2f8f72') : '#2a3f9e', { p: [x * 0.33, 0, z * 0.33], glow: h > 0 ? 0.12 : 0.3 }); }
    const flag = new Kit(164).cyl(0.02, 0.02, 0.85, WHITE, {}, 8).extrude([[0, 0], [0.42, 0.14], [0, 0.28]], 0.03, CORAL, { p: [0.02, 0.56, 0], glow: 1 });
    const bar = (c: string) => new Kit(165).box(0.36, 1, 0.36, c, { glow: 0.5 }).build();
    const arrow = new Kit(166).bar([-1.15, 0.65, 0.3], [-0.35, 1.05, 0.3], 0.07, YELLOW, { glow: 1.6 }).bar([-0.35, 1.05, 0.3], [0.2, 0.95, 0.3], 0.07, YELLOW, { glow: 1.6 }).bar([0.2, 0.95, 0.3], [1.15, 2.05, 0.3], 0.07, YELLOW, { glow: 1.6 }).bar([0.78, 2.02, 0.3], [1.15, 2.05, 0.3], 0.07, YELLOW, { glow: 1.6 }).bar([1.12, 1.66, 0.3], [1.15, 2.05, 0.3], 0.07, YELLOW, { glow: 1.6 });
    return { base: base.build(), floors, board: board.build(), queen: new Kit(167).add(lathe(QUEEN), YELLOW, { glow: 0.35 }).add(new THREE.SphereGeometry(0.06, 10, 8), WHITE, { p: [0, 0.86, 0], glow: 1 }).build(),
      marks: [mark('#7a35f5', YELLOW), mark(CORAL, WHITE), mark(BLUE, YELLOW)], swatches: swatches.build(), land: land.build(), flag: flag.build(), bars: [LILAC, BLUE, GREEN, CORAL, YELLOW].map(bar), arrow: arrow.build() };
  }, []);

  useFrame(() => {
    const { open, w } = st.current, t = live.time, e = smooth(open);
    for (let i = 0; i < FLOORS; i++) { const f = o['floor' + i]; f.position.y = 1.1 + i * 1.96 * (1 + e * 0.13); f.rotation.y = i * 0.11 + e * Math.sin(t * 0.35 + i * 0.42) * 0.42; }
    // Strategy: a queen makes her moves.
    pop(o.chess, w[0]); { const n = t / 1.7, i = Math.floor(n) % 4, k = smooth((n % 1) * 1.7), [ax, az] = MOVES[i], [bx, bz] = MOVES[(i + 1) % 4]; o.queen.position.set(ax + (bx - ax) * k, 0.04 + Math.sin(k * Math.PI) * 0.45, az + (bz - az) * k); }
    // Brand: the mark turns, trying on new colours.
    pop(o.brand, w[1]); { const n = t / 1.9, i = Math.floor(n + 0.5) % 3; o.mark.rotation.y = n * Math.PI; o.mark.children.forEach((m, j) => { m.visible = j === i; }); if (Math.cos(o.mark.rotation.y) < 0) o.mark.rotation.y += Math.PI; o.swatches.rotation.y = -t * 0.4; }
    // New markets: flags land one after another.
    pop(o.markets, w[2]); MARKETS.forEach(([, y], i) => { const u = beat(6), k = THREE.MathUtils.clamp((u - i * 0.13) * 9, 0, 1), out = smooth((u - 0.88) * 9); const f = o['flag' + i]; f.position.y = y - 0.2 + (1 - k) * (1 - k) * 1.8; pop(f, smooth(k * 3) * (1 - out)); const r = o['wave' + i], q = THREE.MathUtils.clamp((u - i * 0.13 - 0.1) * 5, 0, 1); r.scale.setScalar(0.2 + q); ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = q > 0 ? (1 - q) * w[2] : 0; });
    // Planning: the plan grows, step by step.
    pop(o.plan, w[3]); { const u = beat(6); [0.45, 0.8, 0.7, 1.2, 1.75].forEach((h, i) => { const k = smooth((u - i * 0.07) * 6) * (1 - smooth((u - 0.92) * 12)); o['bar' + i].scale.y = Math.max(h * k, 0.02); }); const k = smooth((u - 0.4) * 5) * (1 - smooth((u - 0.92) * 12)); o.arrow.scale.set(k + 0.001, k + 0.001, 1); }
    o.stage.rotation.y = Math.sin(t * 0.3) * 0.16;
  });

  return (
    <group>
      <mesh geometry={g.base} material={mat} castShadow receiveShadow />
      <group position-z={TOWER_Z}>{g.floors.map((f, i) => <mesh key={i} ref={set('floor' + i)} geometry={f} material={mat} castShadow />)}</group>
      <group ref={set('stage')} position={STAGE}>
        <group ref={set('chess')}><mesh geometry={g.board} material={mat} position-y={0.1} /><mesh ref={set('queen')} geometry={g.queen} material={mat} /></group>
        <group ref={set('brand')}><group ref={set('mark')}>{g.marks.map((m, i) => <mesh key={i} geometry={m} material={mat} />)}</group><mesh ref={set('swatches')} geometry={g.swatches} material={mat} /></group>
        <group ref={set('markets')}><mesh geometry={g.land} material={mat} />{MARKETS.map(([x, y, z], i) => <group key={i} position={[x, 0, z]}><mesh ref={set('flag' + i)} geometry={g.flag} material={mat} /><mesh ref={set('wave' + i)} position-y={y} rotation-x={-Math.PI / 2}><ringGeometry args={[0.42, 0.47, 36]} /><meshBasicMaterial color={[2.4, 0.9, 0.9]} transparent depthWrite={false} toneMapped={false} /></mesh></group>)}</group>
        <group ref={set('plan')}>{g.bars.map((b, i) => <mesh key={i} ref={set('bar' + i)} geometry={b} material={mat} position-x={(i - 2) * 0.52} />)}<mesh ref={set('arrow')} geometry={g.arrow} material={mat} /></group>
      </group>
    </group>
  );
}
