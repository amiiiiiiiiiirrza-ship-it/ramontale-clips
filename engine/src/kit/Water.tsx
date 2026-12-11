import * as THREE from "three";
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

// ---- WaterMaterial: a toon material that draws moving cartoon ripples on any flat water mesh.
// Drop it in place of <meshToonMaterial color={...} /> on a lake, river or flood plane.
// The ripples are drawn in world space (x/z), so they line up across separate meshes,
// stay the same size however big the plane is, and are lit, shadowed and fogged like the rest.
//   color    base water colour
//   crest    colour of the ripple lines (lighter than the water)
//   scale    ripple size: higher = smaller, denser ripples (world units⁻¹)
//   flow     [x, z] drift in world units per second (a river flows; a lake barely moves)
//   amount   0..1 how strongly the ripples show (fade them with a level/flood value)
export const WaterMaterial: React.FC<{
  color?: string;
  crest?: string;
  trough?: string;
  scale?: number;
  flow?: [number, number];
  amount?: number;
  transparent?: boolean;
  opacity?: number;
}> = ({ color = "#2f8fd0", crest = "#bfe6ff", trough = "#1f6fae", scale = 3, flow = [0, 0.05], amount = 1, transparent = false, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScale: { value: scale },
      uFlow: { value: new THREE.Vector2(...flow) },
      uCrest: { value: new THREE.Color(crest) },
      uTrough: { value: new THREE.Color(trough) },
      uAmount: { value: amount },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  // Driven by the Remotion frame, so every render of a frame is identical.
  uniforms.uTime.value = frame / fps;
  uniforms.uScale.value = scale;
  uniforms.uFlow.value.set(flow[0], flow[1]);
  uniforms.uCrest.value.set(crest);
  uniforms.uTrough.value.set(trough);
  uniforms.uAmount.value = amount;

  const onBeforeCompile = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWaterPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWaterPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vWaterPos;
uniform float uTime; uniform float uScale; uniform vec2 uFlow;
uniform vec3 uCrest; uniform vec3 uTrough; uniform float uAmount;`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
{
  vec2 p = (vWaterPos.xz - uFlow * uTime) * uScale;
  float t = uTime;
  // Rows of wavy lines across the flow, each broken into dashes.
  float row = p.y + 0.22 * sin(p.x * 1.7 + t * 1.3) + 0.12 * sin(p.x * 3.1 - t * 0.9);
  float id = floor(row);
  float fr = fract(row);
  float line = smoothstep(0.0, 0.05, fr) * (1.0 - smoothstep(0.09, 0.15, fr));
  float dash = smoothstep(0.15, 0.35, sin(p.x * 1.1 + id * 2.7 + t * 0.6) * 0.5 + 0.5 + 0.3 * sin(id * 5.3));
  float under = (1.0 - smoothstep(0.0, 0.5, fr)) * 0.25;
  // Fade the lines out where they get thinner than a few pixels (far away), so the distance
  // stays calm instead of shimmering.
  float far = 1.0 - smoothstep(0.08, 0.2, fwidth(row));
  float glint = line * dash * far;
  under *= far;
  diffuseColor.rgb = mix(diffuseColor.rgb, uTrough, under * uAmount);
  diffuseColor.rgb = mix(diffuseColor.rgb, uCrest, glint * 0.85 * uAmount);
}`,
        );
    },
    [uniforms],
  );

  return (
    <meshToonMaterial
      color={color}
      transparent={transparent}
      opacity={opacity}
      depthWrite={!transparent}
      onBeforeCompile={onBeforeCompile}
      customProgramCacheKey={() => "kit-water"}
    />
  );
};
