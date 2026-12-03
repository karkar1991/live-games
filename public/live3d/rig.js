// Shared Three.js stage for the 3D LIVE games. three r170 is vendored locally.
import * as THREE from '../vendor/three170/three.module.js';
import { EffectComposer } from '../vendor/three170/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/three170/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/three170/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/three170/addons/postprocessing/OutputPass.js';

export function softwareGPU(renderer) {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
    return /swiftshader|llvmpipe|softpipe|software/i.test(name);
  } catch (e) { return false; }
}

export function createStage(canvas, { lite = false, w = 1080, h = 1920, bloom = 0.42 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const software = softwareGPU(renderer);
  const low = !!lite || software;
  const pr = low ? 0.65 : 1;
  renderer.setPixelRatio(pr);
  renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !low;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.08, 900);
  const rt = new THREE.WebGLRenderTarget(Math.round(w * pr), Math.round(h * pr), {
    type: low ? THREE.UnsignedByteType : THREE.HalfFloatType, samples: 0
  });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), bloom, 0.55, 0.85);
  bloomPass.enabled = !low;
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  return { renderer, scene, camera, composer, bloomPass, low, software, pr, quality: low ? 0.35 : 1 };
}

export function applyQuality(stage, lite, w = 1080, h = 1920) {
  const low = !!lite || stage.software;
  const pr = low ? 0.65 : 1;
  stage.low = low;
  stage.quality = low ? 0.35 : 1;
  stage.pr = pr;
  stage.renderer.setPixelRatio(pr);
  stage.renderer.setSize(w, h, false);
  stage.renderer.shadowMap.enabled = !low;
  stage.bloomPass.enabled = !low;
  stage.composer.setPixelRatio(pr);
  stage.composer.setSize(w, h);
  return stage;
}

export function sun(scene, low) {
  const hemi = new THREE.HemisphereLight(0xfff4e2, 0x6d8f62, 1.35);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xfff1d6, 2.6);
  dir.castShadow = !low;
  dir.shadow.mapSize.set(low ? 512 : 2048, low ? 512 : 2048);
  dir.shadow.camera.near = 1;
  dir.shadow.camera.far = 200;
  dir.shadow.camera.left = -45;
  dir.shadow.camera.right = 45;
  dir.shadow.camera.top = 45;
  dir.shadow.camera.bottom = -45;
  dir.shadow.bias = -0.0004;
  dir.shadow.normalBias = 0.04;
  scene.add(dir, dir.target);
  const fill = new THREE.DirectionalLight(0xb7d4ff, 0.55);
  fill.position.set(-16, 8, -10);
  scene.add(fill);
  return { hemi, dir, fill };
}
