/** Registry of buildings: component, size, camera views. Scene names live in data/scenes.ts, in the same order. */
import type { ComponentType } from 'react';
import type { V3 } from '../kit';
import { Education } from './people';
import { Agro, Global, Manufacturing, Retail, Trade } from './trade';
import { Construction, Energy, Hospitality, Logistics, RealEstate } from './infrastructure';
import { Insurance, Pay } from './finance';
import { Care, Solutions } from './technology';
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
  'urri-education': { Component: Education, height: 5, hit: [9, 4.6, 8], yaw: 1.9, home: [0, 1.25, 0.6, 23.1, -0.25, 1.2],
    views: [[-2.9, 1.7, 2.6, 9.5, 0.1, 1.3], [0.1, 1.7, 2.9, 9, 0.15, 1.32], [3.1, 1.6, 2.7, 9.5, -0.15, 1.25]] },
  'urri-trade': { Component: Trade, height: 7, hit: [9, 6, 9], yaw: Math.PI, home: [0, 2.05, 0.4, 25.3, 0.35, 1.2],
    views: [[0, 1.7, 1.2, 21, 0.4, 1.2], [0, 1.7, 1.2, 21, -0.4, 1.2]] },
  'urri-manufacturing': { Component: Manufacturing, height: 6.5, hit: [9, 5, 8], yaw: Math.PI / 2, home: [0, 1.45, 0.2, 24.2, 0.2, 1.18],
    views: [[-2.9, 1.2, 3, 8.5, 0.2, 1.1], [0.6, 1.5, 3.1, 8.5, 0.2, 1.3], [0, 2.3, 0.8, 13, 0.15, 1.35]] },
  'urri-agro': { Component: Agro, height: 5, hit: [9, 4, 9], home: [0, 1.05, 0.2, 23.1, 0.25, 1.1],
    views: [[-2.5, 0.9, 2.8, 10, -0.1, 1.08], [2, 1.2, 1, 10, 0.1, 1.15], [2.4, 1.3, 3.5, 8, 0.25, 1.2]] },
  'urri-retail': { Component: Retail, height: 6.5, hit: [7.5, 5.5, 6.5], home: [0, 1.65, 0.4, 23.1, 0.2, 1.24],
    views: [[-0.4, 1.5, -0.6, 12, 0.05, 1.32], [0, 1.9, 2.6, 12.5, 0.08, 1.3]] },
  'urri-global': { Component: Global, height: 12, hit: [6, 11.5, 6], home: [0, 4.25, 0.2, 33, 0.3, 1.3],
    views: [[-1.8, 0.9, 2.9, 11.5, 0.2, 1.2], [3.1, 1.6, 2.8, 9.5, 0.35, 1.33]] },
  'urri-real-estate': { Component: RealEstate, height: 13.5, hit: [8, 13, 8], yaw: -Math.PI / 2, home: [0, 3.65, 0, 33, 0.25, 1.27],
    views: [[-3.2, 0.9, 2.6, 9.5, 0.1, 1.08], [-0.3, 1.2, 2.5, 9.5, 0.1, 1.2], [3.2, 2.6, 2.6, 13, -0.1, 1.32]] },
  'urri-construction': { Component: Construction, height: 16, hit: [8, 14, 8], yaw: Math.PI, home: [0, 5.25, -0.8, 39.6, 0.4, 1.3],
    views: [[-0.6, 4, -1.6, 31, 0.45, 1.26], [0.2, 1.9, 3.2, 10.5, 0.1, 1.34]] },
  'urri-energy': { Component: Energy, height: 9.5, hit: [9, 9, 9], yaw: Math.PI / 2, home: [0, 2.85, 0, 29.7, 0.25, 1.24],
    views: [[-0.6, 1.8, -0.4, 17.5, 0.1, 1.2], [-0.4, 6, -3.4, 20, 0.2, 1.42], [0.6, 1.3, 3.4, 10.5, 0.12, 1.26]] },
  'urri-logistics': { Component: Logistics, height: 4.5, hit: [9, 3.6, 9], home: [0, 1.05, 0.2, 23.1, -0.3, 1.12],
    views: [[0, 0.7, 1.1, 13, -0.1, 1.18], [0, 0.9, 3.4, 12, -0.1, 1.05], [0, 1.4, -2.2, 12, -0.05, 1.2]] },
  'urri-hospitality': { Component: Hospitality, height: 7, hit: [9, 6, 9], home: [0, 1.65, 0.2, 24.2, 0.2, 1.18],
    views: [[-2, 2.4, 1.4, 15, -0.12, 1.3], [1.6, 1, 2.1, 11.5, 0.3, 1.12]] },
  'urri-pay': { Component: Pay, height: 7.5, hit: [5, 7, 5], home: [0, 2.25, 0.4, 24.2, 0.2, 1.24],
    views: [[-2.6, 2, 2.9, 8.5, 0.15, 1.3], [2.4, 1.8, 3, 11, 0.1, 1.34]] },
  'urri-insurance': { Component: Insurance, height: 5, hit: [7, 4, 7], home: [0.4, 1.25, 0.4, 22, 0.2, 1.2],
    views: [[2.9, 1.7, 3, 9, 0.1, 1.38], [0, 2.4, -1.4, 15, 0.1, 1.24]] },
  'urri-solutions': { Component: Solutions, height: 7.8, hit: [8.5, 7.5, 5], home: [0, 2.65, 0, 25.3, 0.25, 1.26],
    views: [[0, 2.2, 1.9, 11.5, 0.15, 1.36], [0, 2.3, 2.8, 12.5, 0.15, 1.28]] },
  'urri-care': { Component: Care, height: 6.5, hit: [7.5, 5.5, 7.5], home: [0, 1.45, 0.4, 23.1, 0.1, 1.2],
    views: [[0, 2.6, 1.8, 13, 0.05, 1.38], [0, 1, 3.8, 8.5, 0, 1.25], [3.3, 2.1, 2.2, 10.5, -0.1, 1.35]] },
};
