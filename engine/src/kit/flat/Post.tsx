import * as THREE from "three";
import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { Pass, FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { BokehShader } from "three/examples/jsm/shaders/BokehShader.js";

// Film finish for a 3D set: depth of field, glow on hot things, ACES tone mapping, vignette, grain.
// Put <Post focus={[x,y,z]} /> anywhere inside the ThreeCanvas — it takes over rendering.
//
//  focus     what is sharp: a world point (usually the character's head) or a distance in metres
//  aperture  how shallow the focus is (0 = off). 0.6–1.2 for a medium shot, 2+ for a close-up
//  bloom     glow strength. Only HDR things glow: emissiveIntensity > ~1.5, embers, lamps, fire
//
// Unlike three's BokehPass, the depth here respects cut-outs (alphaTest cards such as FlatPerson),
// so a flat character is in focus as a person-shaped silhouette, not a rectangle; and see-through
// things (steam, light shafts, glass) take the depth of whatever is behind them.

type V3 = [number, number, number];

class CutoutDofPass extends Pass {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  depthTarget: THREE.WebGLRenderTarget;
  depthDefault = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, blending: THREE.NoBlending });
  quad: FullScreenQuad;
  mat: THREE.ShaderMaterial;
  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.depthTarget = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.UnsignedByteType }); // RGBA-packed depth must be 8-bit
    this.mat = new THREE.ShaderMaterial({
      defines: { ...BokehShader.defines },
      uniforms: THREE.UniformsUtils.clone(BokehShader.uniforms),
      vertexShader: BokehShader.vertexShader,
      fragmentShader: BokehShader.fragmentShader,
    });
    this.quad = new FullScreenQuad(this.mat);
  }
  setSize(w: number, h: number) {
    this.depthTarget.setSize(w, h);
    this.mat.uniforms.aspect.value = w / h;
  }
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget) {
    const swapped: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] = [];
    const hidden: THREE.Object3D[] = [];
    this.scene.traverseVisible((o) => {
      const m = o as THREE.Mesh;
      if ((o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints || (o as THREE.Line).isLine) {
        hidden.push(o);
        return;
      }
      if (!m.isMesh) return;
      const mat = m.material as THREE.Material;
      if ((mat && mat.transparent) || m.userData.noDepth || (mat && mat.side === THREE.BackSide)) {
        hidden.push(o);
        return;
      }
      swapped.push([m, m.material, m.frustumCulled]);
      m.material = (m.userData.depthMat as THREE.Material) ?? this.depthDefault;
    });
    hidden.forEach((o) => (o.visible = false));
    const bg = this.scene.background, fog = this.scene.fog;
    this.scene.background = null;
    this.scene.fog = null;
    const oldColor = renderer.getClearColor(new THREE.Color());
    const oldAlpha = renderer.getClearAlpha();
    renderer.setClearColor(0xffffff, 1);
    renderer.setRenderTarget(this.depthTarget);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    renderer.setClearColor(oldColor, oldAlpha);
    this.scene.background = bg;
    this.scene.fog = fog;
    hidden.forEach((o) => (o.visible = true));
    swapped.forEach(([m, mat]) => (m.material = mat));

    const u = this.mat.uniforms;
    u.tColor.value = readBuffer.texture;
    u.tDepth.value = this.depthTarget.texture;
    u.nearClip.value = this.camera.near;
    u.farClip.value = this.camera.far;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    if (this.clear) renderer.clear();
    this.quad.render(renderer);
  }
  dispose() {
    this.depthTarget.dispose();
    this.mat.dispose();
    this.quad.dispose();
  }
}

const FinishShader = {
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.35 }, grain: { value: 0.04 }, seed: { value: 0 }, warmth: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float vignette; uniform float grain; uniform float seed; uniform float warmth;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5; d.x *= 0.75;
      float v = smoothstep(0.85, 0.2, length(d));
      c.rgb *= mix(1.0 - vignette, 1.0, v);
      c.rgb += (hash(vUv * 1000.0) - 0.5) * grain;
      c.rgb = mix(c.rgb, c.rgb * vec3(1.06, 1.0, 0.92), warmth);
      gl_FragColor = c;
    }`,
};

export const Post: React.FC<{
  focus?: V3 | number;
  aperture?: number;
  maxblur?: number;
  bloom?: number;
  bloomRadius?: number;
  bloomThreshold?: number;
  vignette?: number;
  grain?: number;
  warmth?: number;
  exposure?: number;
}> = ({ focus = 5, aperture = 0.8, maxblur = 0.012, bloom = 0.55, bloomRadius = 0.5, bloomThreshold = 0.85, vignette = 0.35, grain = 0.035, warmth = 0.15, exposure = 1 }) => {
  const frame = useCurrentFrame();
  const { gl, scene, camera, size } = useThree();
  const passes = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(gl, rt);
    const render = new RenderPass(scene, camera);
    const dof = new CutoutDofPass(scene, camera as THREE.PerspectiveCamera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.5, 0.85);
    const out = new OutputPass();
    const finish = new ShaderPass(FinishShader);
    [render, dof, bloomPass, out, finish].forEach((p) => composer.addPass(p));
    return { composer, dof, bloomPass, finish, sized: "" };
  }, [gl, scene, camera]);

  useEffect(() => () => passes.composer.dispose(), [passes]);

  useFrame(() => {
    // Size the buffers here, not in an effect: Remotion can capture a frame before effects run,
    // and a 1x1 composer turns the whole picture into one flat colour.
    const pr = gl.getPixelRatio();
    const want = `${size.width}x${size.height}@${pr}`;
    if (passes.sized !== want) {
      passes.composer.setPixelRatio(pr);
      passes.composer.setSize(size.width, size.height);
      passes.sized = want;
    }
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    camera.updateMatrixWorld();
    let dist: number;
    if (typeof focus === "number") dist = focus;
    else dist = -new THREE.Vector3(...focus).applyMatrix4(camera.matrixWorldInverse).z;
    const u = passes.dof.mat.uniforms;
    u.focus.value = dist;
    // Aperture is given per metre of focus distance so the same number looks alike near and far.
    u.aperture.value = aperture * 0.01;
    u.maxblur.value = aperture > 0 ? maxblur : 0;
    passes.dof.enabled = aperture > 0;
    passes.bloomPass.strength = bloom;
    passes.bloomPass.radius = bloomRadius;
    passes.bloomPass.threshold = bloomThreshold;
    passes.bloomPass.enabled = bloom > 0;
    const f = passes.finish.uniforms;
    f.vignette.value = vignette;
    f.grain.value = grain;
    f.seed.value = (frame * 7.31) % 100;
    f.warmth.value = warmth;
    passes.composer.render();
  }, 1);
  return null;
};
