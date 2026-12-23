/**
 * Compact way to describe a showcase building.
 *   base      static building
 *   scaffold  folds away when visited (companies that haven't opened yet)
 *   always    moving parts visible from the whole-district view
 *   live      props drawn ONLY while the building is being visited (keeps the district light)
 * Part names may be nested: "crane/hook" is attached to "crane".
 */
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import { Kit, type CityMaterial, type V3 } from '../kit';
import { live as clock } from '../live';
import { smooth, useShow, type ShowProps } from './shared';

export interface PartSpec { kit?: Kit; geo?: THREE.BufferGeometry; p?: V3; r?: V3; /** Glowing see-through effect of this colour */ fx?: V3 }
export type Parts = Record<string, Kit | PartSpec>;
export type O = Record<string, THREE.Object3D>;
export interface Frame { w: number[]; e: number; t: number; mat: CityMaterial }
export interface Definition { base: Kit; plan?: boolean; scaffold?: Kit; always?: Parts; live?: Parts; idle?: (o: O, t: number, e: number) => void; frame?: (o: O, f: Frame) => void }

export function define(tint: string, lit: number, create: () => Definition, idleScene = -1) {
  return function Showcase(p: ShowProps) {
    const { st, mat } = useShow(p, tint, lit, idleScene);
    const s = useMemo(() => {
      const d = create(), o: O = {}, root = new THREE.Group(), props = new THREE.Group();
      const base = new THREE.Mesh(d.base.build(), mat); base.castShadow = base.receiveShadow = true; root.add(base, props);
      const add = (parts: Parts | undefined, parent: THREE.Group, shadow: boolean) => {
        for (const [name, part] of Object.entries(parts ?? {})) {
          const q: PartSpec = part instanceof Kit ? { kit: part } : part, cut = name.lastIndexOf('/');
          const m = q.kit || q.geo ? new THREE.Mesh(q.geo ?? q.kit!.build(), q.fx
            ? new THREE.MeshBasicMaterial({ color: new THREE.Color(...q.fx), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }) : mat) : new THREE.Group();
          if (q.p) m.position.set(...q.p); if (q.r) m.rotation.set(...q.r);
          m.castShadow = shadow; o[name] = m; (cut > 0 ? o[name.slice(0, cut)] : parent).add(m);
        }
      };
      add(d.always, root, true); add(d.live, props, false);
      const scaffold = d.scaffold ? new THREE.Mesh(d.scaffold.build(), mat) : null; if (scaffold) root.add(scaffold);
      let edges: THREE.LineSegments | null = null;
      if (d.plan) {
        mat.transparent = true; mat.opacity = 0.5;
        edges = new THREE.LineSegments(new THREE.EdgesGeometry(base.geometry, 40), new THREE.LineBasicMaterial({ color: new THREE.Color(0.7, 0.85, 1.9), transparent: true, opacity: 0.55, toneMapped: false })); root.add(edges);
      }
      return { d, o, root, props, scaffold, edges };
    }, [mat]);
    useFrame(() => {
      const e = smooth(st.current.open), t = clock.time, awake = st.current.open > 0.004;
      s.props.visible = awake;
      if (s.scaffold) { s.scaffold.scale.y = Math.max(1 - e, 0.001); s.scaffold.visible = e < 0.99; }
      if (s.edges) { mat.opacity = 0.5 + 0.5 * e; (s.edges.material as THREE.LineBasicMaterial).opacity = 0.55 * (1 - e * 0.8); }
      s.d.idle?.(s.o, t, e);
      if (awake) s.d.frame?.(s.o, { w: st.current.w, e, t, mat });
    });
    return <primitive object={s.root} />;
  };
}

let seed = 300;
export const K = () => new Kit(seed++);
export const ball = (r: number) => new THREE.SphereGeometry(r, 20, 14);
export const dome = (r: number, w = 28) => new THREE.SphereGeometry(r, w, 12, 0, Math.PI * 2, 0, Math.PI / 2);
export const hoop = (r: number, t: number, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 8, 64, arc);
export const ringGeo = (r: number, t = 0.07) => new THREE.RingGeometry(r - t, r, 44);
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const arc = (a: V3, b: V3, h: number) => new THREE.QuadraticBezierCurve3(V(...a), V((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + h, (a[2] + b[2]) / 2), V(...b));
/** Opacity for `fx` parts. */
export function fade(m: THREE.Object3D, v: number) { m.visible = v > 0.01; ((m as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = v; }
/** Fades something in and out at the ends of a 0 to 1 loop. */
export const ends = (u: number, k = 10) => Math.max(Math.min(u * k, (1 - u) * k, 1), 0);
export const size = (m: THREE.Object3D, v: number) => { m.visible = v > 0.01; m.scale.setScalar(Math.max(v, 0.001)); };
