// 3D deploy flow (three.js). The markup and all text live in components/DeployFlow.astro;
// this file only draws the scene and wires the controls.
import * as THREE from "three";
import { icons } from "../data/icons";
import { dataNode, pipeline } from "../data/site";

const nodes = [...pipeline, dataNode];

// Where each stage sits on the floor: [x, z]
const layout: Record<(typeof nodes)[number]["id"], [number, number]> = {
  code: [-10, -1],
  git: [-5, 1],
  build: [0, -1],
  vps: [5, 1],
  web: [10, -1],
  data: [5, 6.5],
};
const positions = nodes.map((node) => layout[node.id]);

// Indexes into `nodes`
const EDGES = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]];
const ROUTES = { deploy: [0, 1, 2, 3, 4], request: [4, 3, 5, 3, 4] };
type PacketType = keyof typeof ROUTES;

const root = document.documentElement;
const stage = document.querySelector<HTMLElement>("#flow-stage")!;
const canvas = stage.querySelector("canvas")!;
const tip = stage.querySelector<HTMLElement>("[data-tip]")!;
const playButton = document.querySelector<HTMLButtonElement>("#flow-play")!;
const stageButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-stage]")];
const panels = [...document.querySelectorAll<HTMLElement>("[data-panel]")];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

let playing = !reduceMotion;
let selected = 0;
let hovered = -1;
let targetRotY = 0;
let targetRotX = 0;
const pulses = nodes.map(() => 0);

// Theme colour from global.css, e.g. token("accent")
const token = (name: string) => getComputedStyle(root).getPropertyValue(`--color-${name}`).trim();

/* ── Scene ─────────────────────────────────────────────────────────────── */

// A sprite whose image is a 2D canvas we can repaint when the theme changes
function canvasSprite(width: number, height: number, index: number) {
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.canvas.width = width;
  ctx.canvas.height = height;
  const texture = new THREE.CanvasTexture(ctx.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  sprite.userData.index = index;
  return { ctx, texture, sprite };
}

function buildScene(renderer: THREE.WebGLRenderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const world = new THREE.Group();
  scene.add(world);

  // Stages: a slab with an outline, a pixel icon and a label floating above
  const slab = new THREE.BoxGeometry(3.4, 0.6, 3.4);
  const stages = nodes.map((node, i) => {
    const group = new THREE.Group();
    group.position.set(positions[i][0], 0, positions[i][1]);

    const side = new THREE.MeshBasicMaterial();
    const top = new THREE.MeshBasicMaterial();
    const base = new THREE.Mesh(slab, [side, side, top, side, side, side]);
    base.userData.index = i;
    const outline = new THREE.LineBasicMaterial();
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(slab), outline);
    base.position.y = edges.position.y = 0.3;

    const icon = canvasSprite(128, 128, i);
    icon.texture.magFilter = icon.texture.minFilter = THREE.NearestFilter;
    icon.texture.generateMipmaps = false;
    icon.sprite.position.y = 2.1;

    const label = canvasSprite(512, 128, i);
    label.sprite.scale.set(4, 1, 1);
    label.sprite.position.y = 4;

    group.add(base, edges, icon.sprite, label.sprite);
    world.add(group);
    return { node, group, base, side, top, outline, icon, label };
  });

  // Tracks between stages: a bar with small cubes along it
  const trackMaterial = new THREE.MeshBasicMaterial();
  const chevronMaterial = new THREE.MeshBasicMaterial();
  const chevron = new THREE.BoxGeometry(0.3, 0.3, 0.3);
  for (const [from, to] of EDGES) {
    const [ax, az] = positions[from];
    const [bx, bz] = positions[to];
    const dx = bx - ax;
    const dz = bz - az;
    const gap = Math.hypot(dx, dz) - 3.4; // free space between the two slabs
    const angle = Math.atan2(-dz, dx);

    const bar = new THREE.Mesh(new THREE.BoxGeometry(gap, 0.14, 0.2), trackMaterial);
    bar.position.set((ax + bx) / 2, 0.1, (az + bz) / 2);
    bar.rotation.y = angle;
    world.add(bar);

    const count = Math.floor(gap / 0.9);
    for (let k = 1; k <= count; k++) {
      const f = (1.7 + (k * gap) / (count + 1)) / (gap + 3.4);
      const cube = new THREE.Mesh(chevron, chevronMaterial);
      cube.position.set(ax + dx * f, 0.25, az + dz * f);
      cube.rotation.y = angle + Math.PI / 4;
      world.add(cube);
    }
  }

  // Packets: cubes that travel a route. Accent = deploy, hot = request.
  const packetMaterials = { deploy: new THREE.MeshBasicMaterial(), request: new THREE.MeshBasicMaterial() };
  const packetGeometry = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  const routes = Object.fromEntries(
    Object.entries(ROUTES).map(([type, stops]) => {
      const points = stops.map((i) => new THREE.Vector3(positions[i][0], 0.95, positions[i][1]));
      const length = points.slice(1).reduce((sum, point, i) => sum + point.distanceTo(points[i]), 0);
      return [type, { points, length }];
    }),
  ) as Record<PacketType, { points: THREE.Vector3[]; length: number }>;
  const packets = (Object.keys(ROUTES) as PacketType[]).flatMap((type) =>
    Array.from({ length: 7 }, () => {
      const mesh = new THREE.Mesh(packetGeometry, packetMaterials[type]);
      mesh.visible = false;
      world.add(mesh);
      return { mesh, type, distance: 0 };
    }),
  );
  const nextSpawn = { deploy: 0, request: 1.2 };
  const spawnEvery = { deploy: 2.2, request: 3.4 };

  // Reads the theme tokens and recolours everything. Runs on load, theme change and selection.
  function paint() {
    const text = token("text");
    const accent = token("accent");
    const hot = token("hot");
    const font = getComputedStyle(root).getPropertyValue("--font-pixelify");

    stages.forEach(({ node, side, top, outline, icon, label }, i) => {
      side.color.set(token("surface"));
      top.color.set(token("surface-2"));
      outline.color.set(i === selected ? hot : accent);

      icon.ctx.clearRect(0, 0, 128, 128);
      icons[node.icon].forEach((row, y) =>
        [...row].forEach((pixel, x) => {
          if (pixel === ".") return;
          icon.ctx.fillStyle = pixel === "1" ? accent : text;
          icon.ctx.fillRect(x * 8, y * 8, 8, 8);
        }),
      );
      icon.texture.needsUpdate = true;

      label.ctx.clearRect(0, 0, 512, 128);
      label.ctx.font = `700 64px ${font}`;
      label.ctx.textAlign = "center";
      label.ctx.textBaseline = "middle";
      label.ctx.fillStyle = hot;
      label.ctx.fillText(node.name, 259, 67);
      label.ctx.fillStyle = text;
      label.ctx.fillText(node.name, 256, 64);
      label.texture.needsUpdate = true;
    });

    trackMaterial.color.set(token("line"));
    chevronMaterial.color.set(token("muted"));
    packetMaterials.deploy.color.set(accent);
    packetMaterials.request.color.set(hot);
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Pull the camera back until the whole pipeline fits, in width and in height
    const halfV = (camera.fov * Math.PI) / 360;
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
    const distance = Math.max(16.5 / Math.tan(halfH), 9 / Math.tan(halfV));
    camera.position.set(0, distance * 0.5, distance * 0.87);
    camera.lookAt(0, 0.8, 2);
    camera.updateProjectionMatrix();
  }

  let time = 0;
  let rotY = 0;
  let rotX = 0;

  function update(dt: number) {
    time += dt;

    if (playing) {
      for (const type of Object.keys(ROUTES) as PacketType[]) {
        nextSpawn[type] -= dt;
        if (nextSpawn[type] > 0) continue;
        nextSpawn[type] = spawnEvery[type];
        const free = packets.find((p) => p.type === type && !p.mesh.visible);
        if (free) {
          free.distance = 0;
          free.mesh.visible = true;
        }
      }

      for (const packet of packets) {
        if (!packet.mesh.visible) continue;
        const { points, length } = routes[packet.type];
        packet.distance += dt * 4.2;
        packet.mesh.rotation.y += dt * 2;
        packet.mesh.rotation.x += dt * 1.3;
        if (packet.distance >= length) {
          packet.mesh.visible = false;
          continue;
        }
        // Walk the route segment by segment to find where the packet is
        let left = packet.distance;
        for (let i = 1; i < points.length; i++) {
          const segment = points[i].distanceTo(points[i - 1]);
          if (left <= segment) {
            packet.mesh.position.lerpVectors(points[i - 1], points[i], left / segment);
            break;
          }
          left -= segment;
        }
        // A packet passing over a stage makes its icon pulse
        positions.forEach(([x, z], i) => {
          if ((packet.mesh.position.x - x) ** 2 + (packet.mesh.position.z - z) ** 2 < 0.7) pulses[i] = 1;
        });
      }
    }

    stages.forEach(({ group, icon }, i) => {
      pulses[i] = Math.max(0, pulses[i] - dt * 2.2);
      const scale = 2.5 * (1 + pulses[i] * 0.18);
      icon.sprite.scale.set(scale, scale, 1);
      const lift = (i === selected ? 0.35 : 0) + (i === hovered ? 0.2 : 0);
      group.position.y += (lift - group.position.y) * Math.min(1, dt * 10);
    });

    const ease = reduceMotion ? 1 : Math.min(1, dt * 6);
    rotY += (targetRotY - rotY) * ease;
    rotX += (targetRotX - rotX) * ease;
    world.rotation.y = rotY + (playing && !reduceMotion ? Math.sin(time * 0.35) * 0.07 : 0);
    world.rotation.x = rotX;
  }

  // Index of the stage under the pointer, or -1
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const targets = stages.flatMap((s) => [s.base, s.icon.sprite]);
  function pick(event: PointerEvent): number {
    const box = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(targets, false)[0]?.object.userData.index ?? -1;
  }

  // Render loop, paused while the stage is off-screen
  let visible = true;
  let last = performance.now();
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(stage);
  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    update(dt);
    renderer.render(scene, camera);
  });

  new ResizeObserver(resize).observe(stage);
  new MutationObserver(paint).observe(root, { attributeFilter: ["data-theme"] });
  document.fonts.ready.then(paint);
  paint();

  return { paint, pick };
}

let scene: ReturnType<typeof buildScene> | undefined;
try {
  scene = buildScene(new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true }));
} catch {
  // No WebGL: the stage list below still has the full pipeline
  stage.querySelector<HTMLElement>("[data-fallback]")!.hidden = false;
}

/* ── Controls ──────────────────────────────────────────────────────────── */

function select(index: number) {
  selected = index;
  pulses[index] = 1;
  stageButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  panels.forEach((panel, i) => (panel.hidden = i !== index));
  scene?.paint();
}

function setPlaying(value: boolean) {
  playing = value;
  playButton.setAttribute("aria-pressed", String(value));
  playButton.textContent = value ? playButton.dataset.on! : playButton.dataset.off!;
}

stageButtons.forEach((button, i) => button.addEventListener("click", () => select(i)));
playButton.addEventListener("click", () => setPlaying(!playing));
document.querySelector("#flow-reset")!.addEventListener("click", () => (targetRotY = targetRotX = 0));

stage.addEventListener("keydown", (event) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  select((selected + step + nodes.length) % nodes.length);
});

// Drag to orbit, hover for a tooltip, click to select
let drag: { x: number; y: number; moved: number } | undefined;

canvas.addEventListener("pointerdown", (event) => {
  drag = { x: event.clientX, y: event.clientY, moved: 0 };
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (drag) {
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = { x: event.clientX, y: event.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
    targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.006, -0.9, 0.9);
    targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.003, -0.25, 0.3);
    return;
  }
  hovered = scene?.pick(event) ?? -1;
  tip.hidden = hovered < 0;
  if (hovered < 0) return;
  const box = stage.getBoundingClientRect();
  tip.textContent = stageButtons[hovered].dataset.stage!;
  tip.style.left = `${Math.min(box.width - 270, Math.max(8, event.clientX - box.left + 14))}px`;
  tip.style.top = `${Math.max(8, event.clientY - box.top - 44)}px`;
});

canvas.addEventListener("pointerup", (event) => {
  const wasClick = drag && drag.moved < 6;
  drag = undefined;
  const index = wasClick ? (scene?.pick(event) ?? -1) : -1;
  if (index >= 0) select(index);
});

canvas.addEventListener("pointerleave", () => {
  hovered = -1;
  tip.hidden = true;
});

setPlaying(playing);
select(0);
