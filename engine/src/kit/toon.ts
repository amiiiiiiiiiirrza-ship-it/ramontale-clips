import * as THREE from "three";
import { useMemo } from "react";

// Three-step light ramp gives the flat cartoon look.
let gradient: THREE.DataTexture | null = null;
export const toonGradient = () => {
  if (gradient) return gradient;
  const data = new Uint8Array([90, 90, 90, 255, 180, 180, 180, 255, 255, 255, 255, 255]);
  gradient = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
};

export const useToon = (color: string) =>
  useMemo(
    () => new THREE.MeshToonMaterial({ color, gradientMap: toonGradient() }),
    [color],
  );

// Ink outline: the same shape drawn slightly larger, back faces only, in solid ink.
export const useInk = () =>
  useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#1d1a24", side: THREE.BackSide }),
    [],
  );
