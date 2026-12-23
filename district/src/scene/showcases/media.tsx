/** Urri Media: a studio whose giant front screen rises to reveal the set inside. */
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { Kit } from '../kit';
import { live } from '../live';
import { beat, BLUE, CORAL, DARK, GREEN, INK, LILAC, pop, PURPLE, smooth, STEEL, STONE, useParts, useShow, WHITE, YELLOW, type ShowProps } from './shared';

function heart() {
  const s = new THREE.Shape(); s.moveTo(0, -0.24); s.bezierCurveTo(-0.42, 0.04, -0.26, 0.34, 0, 0.14); s.bezierCurveTo(0.26, 0.34, 0.42, 0.04, 0, -0.24);
  return new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false, curveSegments: 12 });
}

/** The big screen: a waveform with a play button, drawn on a canvas. */
function useScreen() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 288; const x = c.getContext('2d')!;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (t: number) => {
      x.fillStyle = '#F97171'; x.fillRect(0, 0, 512, 288);
      x.fillStyle = '#4902BC'; for (let i = 0; i < 26; i++) { const h = 26 + Math.abs(Math.sin(t * 2.3 + i * 0.7) * Math.cos(t * 1.1 + i * 0.31)) * 120; x.fillRect(8 + i * 19.4, 288 - h, 13, h); }
      x.fillStyle = '#fff'; x.beginPath(); x.arc(256, 122, 58, 0, 7); x.fill(); x.fillStyle = '#F97171'; x.beginPath(); x.moveTo(238, 90); x.lineTo(238, 154); x.lineTo(290, 122); x.fill();
      x.fillStyle = '#ffd1d1'; x.fillRect(0, 280, 512, 8); x.fillStyle = '#FFD319'; x.fillRect(0, 280, 512 * ((t * 0.05) % 1), 8); tex.needsUpdate = true;
    };
    draw(1); return { tex, draw, at: 0 };
  }, []);
}

export function Media(p: ShowProps) {
  const { st, mat } = useShow(p, LILAC, 0.55, 0);
  const { o, set } = useParts();
  const screen = useScreen();
  const g = useMemo(() => {
    const base = new Kit(171).box(9.6, 0.25, 9.4, STONE, { p: [0, 0, 0.1] }).box(7, 0.06, 5.2, '#3a2f66', { p: [0, 0.25, -1.4] });
    base.box(7.2, 4, 0.3, INK, { p: [0, 0.25, -4], facade: 1 }).box(0.3, 4, 5.2, INK, { p: [-3.55, 0.25, -1.5], facade: 1 }).box(0.3, 4, 5.2, INK, { p: [3.55, 0.25, -1.5], facade: 1 }).box(7.4, 0.25, 5.4, DARK, { p: [0, 4.25, -1.5] }).box(7.45, 0.09, 0.1, YELLOW, { p: [0, 4.3, 1.22], glow: 1.4 });
    base.box(2.4, 4.4, 2.4, DARK, { p: [-2.1, 4.5, -2.8], facade: 1 }).box(2, 1.4, 0.1, LILAC, { p: [-2.1, 6.6, -1.55], glow: 0.9 }).cyl(0.05, 0.12, 2.8, WHITE, { p: [-2.1, 8.9, -2.8] }).add(new THREE.SphereGeometry(0.14, 12, 10), CORAL, { p: [-2.1, 11.7, -2.8], glow: 3.2 });
    // Studio set: backdrop, desk, lamps
    base.box(5.4, 2.7, 0.12, PURPLE, { p: [0, 0.31, -3.4], glow: 0.35 }).add(new THREE.CircleGeometry(0.95, 40), CORAL, { p: [0, 1.85, -3.32], glow: 0.9 }).box(2.2, 0.7, 0.7, WHITE, { p: [0, 0.31, -2.4] }).box(2.2, 0.06, 0.05, YELLOW, { p: [0, 0.65, -2.03], glow: 1.6 });
    for (const s of [-1, 1]) base.add(new THREE.CapsuleGeometry(0.17, 0.4, 4, 10), s > 0 ? GREEN : YELLOW, { p: [s * 0.5, 1, -2.75] }).add(new THREE.SphereGeometry(0.16, 14, 10), '#d9a889', { p: [s * 0.5, 1.55, -2.75] })
      .cyl(0.04, 0.04, 2.3, STEEL, { p: [s * 2.8, 0.31, -1.6] }, 8).box(0.55, 0.45, 0.35, INK, { p: [s * 2.8, 2.5, -1.6], r: [0.3, -s * 0.7, 0] }).box(0.45, 0.35, 0.05, '#ffe2b0', { p: [s * 2.66, 2.5, -1.75], r: [0.3, -s * 0.7, 0], glow: 2.2 });
    base.add(new THREE.TorusGeometry(2.1, 0.035, 6, 40, 1.9), STEEL, { p: [0, 0.34, -2.2], r: [Math.PI / 2, 0, 0.62] });
    // Giant phone
    base.box(1.5, 0.3, 1.1, DARK, { p: [3.5, 0.25, 3] }).box(1.35, 2.7, 0.16, INK, { p: [3.5, 0.55, 3] }).box(1.2, 2.45, 0.03, '#2d2372', { p: [3.5, 0.68, 3.09], glow: 0.6 });
    [CORAL, BLUE, YELLOW].forEach((c, i) => base.box(1.02, 0.52, 0.03, c, { p: [3.5, 0.82 + i * 0.72, 3.12], glow: 0.55 }).box(0.6, 0.05, 0.03, WHITE, { p: [3.4, 0.73 + i * 0.72, 3.13], glow: 0.5 }));
    // Megaphone
    base.box(1.2, 0.5, 1.2, DARK, { p: [-3.5, 0.25, 2.9] }).cyl(0.07, 0.07, 0.7, STEEL, { p: [-3.5, 0.75, 2.9] }, 10);
    const horn = new Kit(172).add(new THREE.CylinderGeometry(0.75, 0.2, 1.3, 32, 1, true).rotateX(Math.PI / 2), CORAL, { p: [0, 0, 0.5], glow: 0.3 }).add(new THREE.CylinderGeometry(0.7, 0.19, 1.28, 32, 1, true).scale(-1, 1, 1).rotateX(Math.PI / 2), '#8f2f45', { p: [0, 0, 0.5] }).add(new THREE.CylinderGeometry(0.21, 0.24, 0.5, 20).rotateX(Math.PI / 2), WHITE, { p: [0, 0, -0.35] }).box(0.12, 0.5, 0.16, PURPLE, { p: [0, -0.62, -0.2] });
    const slate = new Kit(173).box(1.7, 1.15, 0.1, INK).box(1.5, 0.05, 0.02, WHITE, { p: [0, 0.72, 0.06], glow: 0.6 }).box(1.5, 0.05, 0.02, WHITE, { p: [0, 0.38, 0.06], glow: 0.6 }).box(0.05, 0.34, 0.02, WHITE, { p: [0, 0.4, 0.06], glow: 0.6 });
    const arm = new Kit(174).box(1.7, 0.2, 0.1, WHITE, { p: [0.85, 0, 0] }); for (let i = 0; i < 4; i++) arm.box(0.2, 0.2, 0.012, INK, { p: [0.25 + i * 0.42, 0, 0.052] }); for (let i = 0; i < 4; i++) slate.box(0.2, 0.18, 0.012, WHITE, { p: [-0.6 + i * 0.42, 0.95, 0.052], glow: 0.4 });
    const cam = new Kit(175).box(0.5, 0.42, 0.7, INK, { p: [0, 0.9, 0] }).add(new THREE.CylinderGeometry(0.16, 0.2, 0.36, 20).rotateX(Math.PI / 2), STEEL, { p: [0, 1.12, -0.5] }).box(0.06, 0.06, 0.03, CORAL, { p: [0.15, 1.36, 0.36], glow: 4 });
    for (const s of [-1, 1]) cam.cyl(0.19, 0.19, 0.09, STONE, { p: [0, 1.34, s * 0.2] }, 18); for (let i = 0; i < 3; i++) cam.bar([0, 0.92, 0], [Math.sin(i * 2.094) * 0.42, 0, Math.cos(i * 2.094) * 0.42], 0.05, STEEL);
    const photo = new Kit(176).box(1.7, 1.05, 0.62, INK).box(0.62, 0.24, 0.5, INK, { p: [0, 1.05, 0] }).box(1.72, 0.3, 0.64, PURPLE, { p: [0, 0.36, 0] }).add(new THREE.CylinderGeometry(0.44, 0.48, 0.5, 36).rotateX(Math.PI / 2), STEEL, { p: [0, 0.52, 0.5] }).add(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 32).rotateX(Math.PI / 2), BLUE, { p: [0, 0.52, 0.76], glow: 0.9 }).cyl(0.1, 0.1, 0.09, CORAL, { p: [-0.6, 1.05, 0], glow: 1 }, 16);
    const print = (c: string, d: string) => new Kit(177).box(0.66, 0.76, 0.03, WHITE, { glow: 0.4 }).box(0.56, 0.52, 0.01, c, { p: [0, 0.18, 0.017], glow: 0.5 }).extrude([[-0.28, 0], [0.28, 0], [0.08, 0.3], [-0.02, 0.16], [-0.12, 0.24]], 0.01, d, { p: [0, 0.18, 0.026], glow: 0.4 }).build();
    const like = [new Kit(178).add(heart(), CORAL, { glow: 1.1 }).build(), new Kit(179).add(new THREE.SphereGeometry(0.17, 18, 14), BLUE, { glow: 0.8 }).build(), new Kit(180).add(new THREE.OctahedronGeometry(0.2), YELLOW, { glow: 1.1 }).build()];
    return { base: base.build(), horn: horn.build(), slate: slate.build(), arm: arm.build(), cam: cam.build(), photo: photo.build(), like, prints: [print(BLUE, GREEN), print(CORAL, PURPLE), print(LILAC, YELLOW), print(GREEN, BLUE), print(YELLOW, CORAL)], frame: new Kit(181).box(6.8, 3.95, 0.12, INK, { p: [0, 0, -0.08] }).build() };
  }, []);

  useFrame(() => {
    const { open, w } = st.current, t = live.time, e = smooth(open);
    o.screen.position.set(e * 0.9, 0.28 + e * 4.4, 1.3 - e * 1.4); o.screen.rotation.x = -e * 0.06;
    if (t - screen.at > 0.08 && (p.open || p.hovered)) { screen.at = t; screen.draw(t); }
    // Production: camera glides along its rail; the slate claps.
    const a = Math.sin(t * 0.5) * 0.75; o.cam.position.set(Math.sin(a) * 2.1, 0.31, -2.2 + Math.cos(a) * 2.1); o.cam.rotation.y = a;
    pop(o.slate, w[0]); { const u = beat(2.6); o.arm.rotation.z = u < 0.1 ? 0.55 * (1 - u / 0.1) : 0.55 * smooth((u - 0.45) * 3); o.slate.position.y = 0.7 + Math.sin(t * 1.3) * 0.05; }
    // Social: reactions float up from the phone.
    for (let i = 0; i < 9; i++) { const u = beat(4.6, i / 9), m = o['like' + i]; m.position.set(3.5 + Math.sin(i * 2.4 + u * 4) * (0.3 + u * 0.7), 2.4 + u * 3.6, 3.3 + Math.cos(i * 1.7) * 0.3); m.rotation.y = Math.sin(t * 1.5 + i) * 0.7; pop(m, Math.sin(u * Math.PI) * smooth(open * 2) * (0.5 + w[1] * 0.85)); }
    // Campaigns: the message spreads.
    o.horn.rotation.y = 0.35 + Math.sin(t * 0.7) * 0.22; o.horn.scale.setScalar(1 + Math.max(Math.sin(t * 6), 0) * 0.06 * w[2]);
    for (let i = 0; i < 4; i++) { const u = beat(2.8, i / 4), r = o['wave' + i]; r.position.z = 1.2 + u * 2.4; r.scale.setScalar(0.6 + u * 1.3); ((r as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.sin(u * Math.PI) * w[2] * 0.85; }
    // Photo: a flash, then prints fan out.
    pop(o.photo, w[3]); { const u = beat(3.8), f = u < 0.09 ? 1 - u / 0.09 : 0; pop(o.flash, f * w[3], 1.1); for (let i = 0; i < 5; i++) { const k = smooth((u - 0.06 - i * 0.03) * 3.2), m = o['print' + i], b = (i - 2) * 0.52; m.position.set(Math.sin(b) * 2.5 * k, 0.4 + Math.cos(b) * 2 * k, 0.2); m.rotation.z = -b * k; pop(m, k * (1 - smooth((u - 0.9) * 10))); } }
  });

  return (
    <group>
      <mesh geometry={g.base} material={mat} castShadow receiveShadow />
      <pointLight position={[0, 3.4, -1]} intensity={p.open ? 20 : 0} distance={9} color="#ffd9b0" />
      <group ref={set('screen')}><mesh geometry={g.frame} material={mat} /><mesh position={[0, 1.98, 0]}><planeGeometry args={[6.5, 3.66]} /><meshBasicMaterial map={screen.tex} toneMapped={false} /></mesh></group>
      <mesh ref={set('cam')} geometry={g.cam} material={mat} />
      <group ref={set('slate')} position={[0, 0.7, 2.6]}><mesh geometry={g.slate} material={mat} /><mesh ref={set('arm')} geometry={g.arm} material={mat} position={[-0.85, 1.14, 0]} /></group>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} ref={set('like' + i)} geometry={g.like[i % 3]} material={mat} />)}
      <group ref={set('horn')} position={[-3.5, 1.95, 2.9]}><mesh geometry={g.horn} material={mat} />{[0, 1, 2, 3].map((i) => <mesh key={i} ref={set('wave' + i)}><ringGeometry args={[0.76, 0.84, 44]} /><meshBasicMaterial color={[2.6, 2.1, 0.6]} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>)}</group>
      <group ref={set('photo')} position={[0, 0.45, 2.8]}><mesh geometry={g.photo} material={mat} />{g.prints.map((q, i) => <mesh key={i} ref={set('print' + i)} geometry={q} material={mat} />)}<mesh ref={set('flash')} position={[0, 1.2, 0.35]}><sphereGeometry args={[0.6, 18, 14]} /><meshBasicMaterial color={[6, 6, 6]} transparent opacity={0.8} depthWrite={false} toneMapped={false} /></mesh></group>
    </group>
  );
}
