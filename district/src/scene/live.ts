/** Per-frame values shared by the scene. Kept outside React so nothing re-renders at 60 fps. */
import * as THREE from 'three';

export const live = { time: 0, /** 1 = full motion, 0 = visitor asked for reduced motion */ motion: 1 };

/** Frame-rate independent easing towards a target. */
export const damp = (a: number, b: number, speed: number, dt: number) => THREE.MathUtils.lerp(a, b, 1 - Math.exp(-speed * dt));

/** The camera, as an orbit. GSAP animates these values; CameraRig applies them. */
export const rig = { theta: 0.2, phi: 1.2, radius: 100, x: 0, y: 4, z: 4, shiftX: 0, shiftY: 0, px: 0, py: 0 };
