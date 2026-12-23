/** Where everything stands. One unit is roughly four metres. */
import { companies, pillarKeys, type PillarKey } from '../data/roster';
import type { V3 } from './kit';

export const PLATE_R = 18;
export const PLATE_Y = 1.2;
const RING = 37;
// Mobility sits front-right so the airport greets visitors; towers form the skyline behind.
const ANGLE: Record<PillarKey, number> = { mobility: 36, trade: 108, infrastructure: 180, finance: 252, technology: 324 };

export const plateCentre = Object.fromEntries(pillarKeys.map((k) => {
  const a = (ANGLE[k] * Math.PI) / 180;
  return [k, [Math.sin(a) * RING, 0, Math.cos(a) * RING] as V3];
})) as Record<PillarKey, V3>;

const PLOTS: Record<PillarKey, [number, number][]> = {
  mobility: [[0, 0], [-8.5, -10.5], [6, -11.5]],
  trade: [[-10.5, -6], [0, -9], [10.5, -5.5], [-9.5, 6.5], [0.5, 3], [9.5, 7]],
  infrastructure: [[-10.5, -4], [0, -9.5], [10.5, -5], [-6.5, 7.5], [6.5, 7]],
  finance: [[0, -7], [-8.5, 5.5], [8, 6]],
  technology: [[-8, -5], [7.5, -6], [0, 7.5]],
};

export interface Placement { slug: string; pillar: PillarKey; pos: V3 }
const seen: Partial<Record<PillarKey, number>> = {};
export const placements: Placement[] = companies.map((c) => {
  const i = seen[c.pillar] ?? 0;
  seen[c.pillar] = i + 1;
  const [x, z] = PLOTS[c.pillar][i];
  const [cx, , cz] = plateCentre[c.pillar];
  return { slug: c.slug, pillar: c.pillar, pos: [cx + x, PLATE_Y, cz + z] };
});
export const placementOf = (slug: string) => placements.find((p) => p.slug === slug)!;
