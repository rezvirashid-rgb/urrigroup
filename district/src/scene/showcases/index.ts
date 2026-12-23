/** Registry of finished buildings. To finish another one: add its component here and its scenes in data/scenes.ts. */
import type { ComponentType } from 'react';
import type { V3 } from '../kit';
import { Consultancy } from './consultancy';
import { International } from './international';
import { Media } from './media';
import type { ShowProps } from './shared';
import { Sourcing } from './sourcing';
import { Travels } from './travels';

/** Camera view relative to the building: dx, y, dz, distance, angle round, angle down. */
export type View = [number, number, number, number, number, number];
export interface Showcase { Component: ComponentType<ShowProps>; height: number; hit: V3; hitZ?: number; /** Turns the building (and its views) to face open space. */ yaw?: number; home: View; views: View[] }

export const showcases: Record<string, Showcase> = {
  'urri-travels': { Component: Travels, height: 7, hit: [25, 7, 17], hitZ: 2.5, home: [0, 2.7, 1, 28, -0.1, 1.29],
    views: [[1, 2, 5, 34, -0.55, 1.24], [-9.4, 3.8, -1, 21, 0.42, 1.27], [4.6, 1.5, -1.4, 12, 0.06, 1.08], [-7.5, 6, 3.5, 32, 0.32, 1.33]] },
  'urri-international': { Component: International, height: 17, hit: [8, 17, 6], yaw: -1.95, home: [0, 5.2, 1, 25, 0.3, 1.3],
    views: [[-2.5, 1.6, 3.4, 11, -0.2, 1.13], [0, 5.4, 0.6, 14, 0.12, 1.4], [0, 1.9, 1.2, 14, 0.5, 1.2], [3.2, 2.1, 2.8, 10, 0.2, 1.3]] },
  'urri-sourcing': { Component: Sourcing, height: 6, hit: [9.6, 5, 9.6], home: [0, 2.6, 0.4, 23, 0.3, 1.16],
    views: [[0, 1.4, -0.4, 21, 0.2, 0.86], [0, 2.7, -1.2, 11, 0.12, 1.32], [0.6, 1, 3.6, 10.5, 0.22, 1.12], [0, 4.2, -0.4, 21, 0.55, 1.26]] },
  'urri-consultancy': { Component: Consultancy, height: 17, hit: [7, 17, 8], home: [0, 9, 0.4, 42, 0.35, 1.36],
    views: [[0, 1.9, 3.1, 10, 0.3, 1.05], [0, 2.3, 3.1, 11, 0.1, 1.34], [0, 1.7, 3.1, 10, 0.3, 1.02], [0, 2.3, 3.1, 11, 0.15, 1.32]] },
  'urri-media': { Component: Media, height: 9, hit: [9, 8, 9], home: [0, 3.9, 0.4, 25, 0.25, 1.3],
    views: [[0, 1.8, 1.4, 13, -0.16, 1.25], [3.2, 3.2, 2.8, 13.5, -0.18, 1.36], [-2.9, 2, 3.8, 12, -0.85, 1.28], [0, 2, 2.8, 12, 0.1, 1.3]] },
};
