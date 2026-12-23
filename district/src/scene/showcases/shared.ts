import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { cityMaterial, type CityMaterial } from '../kit';
import { damp, live } from '../live';

export interface ShowProps { open: boolean; service: number; hovered: boolean }
export const WHITE = '#f1edfb', STONE = '#8d86ab', DARK = '#241c45', INK = '#15102b', PURPLE = '#4902BC', LILAC = '#a57bff',
  CORAL = '#F97171', YELLOW = '#FFD319', BLUE = '#6aaef5', GREEN = '#45d0a6', STEEL = '#5d577c';

/** Named handles to the moving parts, so the frame loop can reach them without React state. */
export function useParts() {
  return useMemo(() => {
    const o: Record<string, THREE.Object3D> = {};
    return { o, set: (name: string) => (m: THREE.Object3D | null) => { if (m) o[name] = m; } };
  }, []);
}

/**
 * Eased state for a showcase: `open` (0 to 1) and one weight per scene.
 * `idle` is the scene shown while the visitor hasn't chosen one yet (-1 = none).
 * The lights come fully on while the building is being visited.
 */
export function useShow({ open, service, hovered }: ShowProps, tint: string, lit: number, idle = -1) {
  const mat: CityMaterial = useMemo(() => cityMaterial(lit, tint), [lit, tint]);
  const st = useRef({ open: 0, w: [0, 0, 0, 0], mat });
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05), s = st.current, on = service < 0 ? idle : service;
    s.open = damp(s.open, open ? 1 : 0, 2.4, dt);
    s.w = s.w.map((v, i) => damp(v, open && on === i ? 1 : 0, 4, dt));
    mat.city.uHover.value = damp(mat.city.uHover.value, hovered && !open ? 1 : 0, 8, dt);
    mat.city.uLit.value = lit + (0.88 - lit) * s.open;
  });
  return { st, mat };
}

/** Pops a prop in and out by scene weight, and skips drawing it when hidden. */
export function pop(o: THREE.Object3D | undefined, w: number, size = 1) {
  if (!o) return;
  o.visible = w > 0.01;
  o.scale.setScalar(Math.max(w * size, 0.001));
}
export const smooth = (x: number) => { const t = THREE.MathUtils.clamp(x, 0, 1); return t * t * (3 - 2 * t); };
/** 0 to 1 sawtooth with the given period in seconds. */
export const beat = (period: number, offset = 0) => (((live.time / period + offset) % 1) + 1) % 1;
