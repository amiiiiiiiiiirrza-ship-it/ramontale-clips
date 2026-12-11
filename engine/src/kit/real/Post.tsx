import * as THREE from "three";
import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

// Finish for the realistic look: ambient occlusion (contact darkening in corners and under
// things), gentle bloom, ACES tone mapping, then a grade (saturation, contrast, vignette).
// Put <RealPost/> last inside the ThreeCanvas: it takes over rendering. Uses only three's own
// postprocessing, nothing extra to install.
//   ao          0..1.5 strength of the contact darkening
//   aoRadius    metres the occlusion reaches (bigger scenes want bigger)
//   bloom       glow on bright things (sun glints on water, lamps). Runs on HDR values, so the
//               threshold is well above 1; a low threshold turns the whole sky into haze.
//   exposure    overall brightness
//   saturation  1 = as rendered; these shorts run ~1.1–1.2

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, saturation: { value: 1.12 }, contrast: { value: 1.05 }, vignette: { value: 0.22 }, lift: { value: 0.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float saturation; uniform float contrast; uniform float vignette; uniform float lift;
    varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, saturation);
      c.rgb = (c.rgb - 0.5) * contrast + 0.5 + lift;
      vec2 d = vUv - 0.5; d.x *= 0.6;
      c.rgb *= mix(1.0 - vignette, 1.0, smoothstep(0.8, 0.25, length(d)));
      gl_FragColor = vec4(clamp(c.rgb, 0.0, 1.0), c.a);
    }`,
};

export const RealPost: React.FC<{
  ao?: number;
  aoRadius?: number;
  bloom?: number;
  bloomThreshold?: number;
  exposure?: number;
  saturation?: number;
  contrast?: number;
  vignette?: number;
  /** Leave see-through meshes (puffs, streaks, glass) out of the AO, or they print grey ghosts. */
  aoSkipSeeThrough?: boolean;
  /** Let back faces into the AO depth pass. Needed when you see the inside of a hollow shell
   *  (BackSide walls of a cutaway), or the AO reads depth from behind the wall and prints ghosts. */
  aoDoubleSided?: boolean;
}> = ({ aoSkipSeeThrough = false, aoDoubleSided = false,  ao = 1, aoRadius = 1.5, bloom = 0.15, bloomThreshold = 2.5, exposure = 0.6, saturation = 1.12, contrast = 1.05, vignette = 0.22 }) => {
  const { gl, scene, camera, size } = useThree();
  const passes = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(gl, rt);
    const render = new RenderPass(scene, camera);
    const gtao = new GTAOPass(scene, camera, 512, 512);
    gtao.output = GTAOPass.OUTPUT.Default;
    if (aoDoubleSided) gtao.normalMaterial.side = THREE.DoubleSide;
    if (aoSkipSeeThrough) {
      // three only hides points and lines from the AO depth pass; also hide meshes that do not
      // write depth or are transparent, so a flour puff does not darken the wall behind it.
      const base = (gtao as unknown as { _overrideVisibility: () => void })._overrideVisibility.bind(gtao);
      const cache = (gtao as unknown as { _visibilityCache: THREE.Object3D[] })._visibilityCache;
      (gtao as unknown as { _overrideVisibility: () => void })._overrideVisibility = () => {
        base();
        scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
          if (!(o as THREE.Mesh).isMesh || !o.visible || !m) return;
          const mats = Array.isArray(m) ? m : [m];
          if (mats.every((x) => x.transparent || !x.depthWrite)) {
            o.visible = false;
            cache.push(o);
          }
        });
      };
    }
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), bloom, 0.4, bloomThreshold);
    const out = new OutputPass();
    const grade = new ShaderPass(GradeShader);
    [render, gtao, bloomPass, out, grade].forEach((p) => composer.addPass(p));
    return { composer, gtao, bloomPass, grade, sized: "", aoSet: "" };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => () => passes.composer.dispose(), [passes]);

  useFrame(() => {
    // Size here, not in an effect: Remotion can capture a frame before effects run.
    const pr = gl.getPixelRatio();
    const want = `${size.width}x${size.height}@${pr}`;
    if (passes.sized !== want) {
      passes.composer.setPixelRatio(pr);
      passes.composer.setSize(size.width, size.height);
      passes.sized = want;
    }
    const aoKey = `${aoRadius}`;
    if (passes.aoSet !== aoKey) {
      passes.gtao.updateGtaoMaterial({ radius: aoRadius, distanceExponent: 1.5, thickness: 1.5, scale: 1, samples: 16 });
      passes.gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      passes.aoSet = aoKey;
    }
    passes.gtao.blendIntensity = ao;
    passes.gtao.enabled = ao > 0;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    passes.bloomPass.strength = bloom;
    passes.bloomPass.threshold = bloomThreshold;
    passes.bloomPass.enabled = bloom > 0;
    const u = passes.grade.uniforms;
    u.saturation.value = saturation;
    u.contrast.value = contrast;
    u.vignette.value = vignette;
    camera.updateMatrixWorld();
    passes.composer.render();
  }, 1);
  return null;
};
