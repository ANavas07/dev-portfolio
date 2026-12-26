// The 3D character typing in the hero. The model comes from Blender (scripts/export-model.py);
// this file gives it back its toon look, plays the typing loop and lets visitors rotate it.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Three flat tones, like the ToonShade node in Blender: shadow, middle, light
const tones = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0, 0, 140, 255, 255, 255]), 9, 1, THREE.RedFormat);
tones.needsUpdate = true;

function toonMaterial(source: THREE.MeshStandardMaterial) {
  const { color, map, side, userData } = source;
  return userData.unlit
    ? new THREE.MeshBasicMaterial({ color, map, side })
    : new THREE.MeshToonMaterial({ color, map, side, gradientMap: tones });
}

// The monitor: hides the line being typed and reveals it with a blinking cursor.
// Numbers are pixels of the 160×96 code texture.
function typingScreen(material: THREE.MeshBasicMaterial) {
  const code = material.map!.image as ImageBitmap;
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.canvas.width = code.width;
  ctx.canvas.height = code.height;
  const texture = new THREE.CanvasTexture(ctx.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.LinearFilter; // no mipmaps: they blur the code
  texture.flipY = false;
  material.map = texture;

  return (time: number) => {
    const cursor = Math.round(12 + 94 * Math.min(1, (time / 5) * 1.2));
    ctx.drawImage(code, 0, 0);
    ctx.fillStyle = "#1d1e37";
    ctx.fillRect(cursor, 75, code.width - cursor, 5);
    if (time % 0.6 < 0.3) {
      ctx.fillStyle = "#f3f9ff";
      ctx.fillRect(cursor, 75, 3, 5);
    }
    texture.needsUpdate = true;
  };
}

export async function showModel(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/ariel.glb");
  const scene = gltf.scene;
  const camera = gltf.cameras[0] as THREE.PerspectiveCamera;

  // Shadow tone everywhere (ambient) plus a warm light from the front right
  const sun = new THREE.DirectionalLight(new THREE.Color(0.5, 0.57, 0.37), Math.PI);
  sun.position.set(1.3, 2.2, 2);
  scene.add(new THREE.AmbientLight(new THREE.Color(0.5, 0.4, 0.55), Math.PI), sun);

  let drawScreen = (_time: number) => {};
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.frustumCulled = false; // the rig moves meshes outside their original bounds
    object.material = toonMaterial(object.material);
    if (object.name === "Monitor_Screen") drawScreen = typingScreen(object.material);
  });

  const mixer = new THREE.AnimationMixer(scene);
  const typing = mixer.clipAction(gltf.animations[0]).play();

  // Drag to rotate. No zoom, and vertical swipes still scroll the page.
  const forward = camera.getWorldDirection(new THREE.Vector3()); // read first: OrbitControls turns the camera
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(camera.position).addScaledVector(forward, camera.userData.target_distance);
  controls.enableZoom = controls.enablePan = false;
  controls.enableDamping = true;
  controls.minPolarAngle = 0.6;
  controls.maxPolarAngle = 1.6;
  canvas.style.touchAction = "pan-y";

  new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  }).observe(canvas);

  // Paused while off-screen. With reduced motion he stays still, but can be rotated.
  let visible = true;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timer = new THREE.Timer();
  renderer.setAnimationLoop((now) => {
    timer.update(now);
    if (!visible) return;
    mixer.update(reducedMotion ? 0 : timer.getDelta());
    drawScreen(typing.time);
    controls.update();
    renderer.render(scene, camera);
  });
}
