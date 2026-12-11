import {
  Box3,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  PlaneGeometry,
  SRGBColorSpace,
  ShaderMaterial,
  ShapeUtils,
  TorusGeometry,
  Vector2,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { room } from ".";
import { scene } from "../../core/scene";
import { renderer } from "../../core/renderer";
import { raycast } from "../../utils/raycast";
import { resources } from "../../../utils/resources";
import { sceneWeights } from "../../../animations/scenes";
import { playSound } from "../../../features/sounds/utils/sounds";

import type { Material, Texture, WebGLRenderTarget } from "three";
import type { ClickableBox3 } from "../../types";

let rootGroup: Group | null = null;
let pcGroup: Group | null = null;
let envRenderTarget: WebGLRenderTarget | null = null;
let dirLight: DirectionalLight | null = null;
let hemiLight: HemisphereLight | null = null;
let box3: ClickableBox3 | null = null;

const fanGroups: Group[] = [];
const rgbMaterials: MeshBasicMaterial[] = [];
const rgbBarMaterials: ShaderMaterial[] = [];
const geometriesToDispose: BufferGeometry[] = [];
const materialsToDispose: Material[] = [];
const texturesToDispose: Texture[] = [];
const _rgbColor = new Color();

let hueOffset = 0;
let fanSpeedBoost = 0;
let rgbTime = 0;
let initialized = false;

const RGB_BAR_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RGB_BAR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uBarIndex;
  uniform float uHueOffset;
  varying vec2 vUv;

  vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }

  void main() {
    float hue = fract(vUv.y * 0.55 - uTime * 0.36 + uBarIndex * 0.22 + uHueOffset);
    float pulse = 0.92 + 0.08 * sin(uTime * 2.8 + uBarIndex * 1.4);
    vec3 col = hsv2rgb(vec3(hue, 0.94, pulse));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const trackGeom = <T extends BufferGeometry>(geom: T): T => {
  geometriesToDispose.push(geom);
  return geom;
};

const trackMat = <T extends Material>(mat: T): T => {
  materialsToDispose.push(mat);
  return mat;
};

const trackTex = <T extends Texture>(tex: T): T => {
  texturesToDispose.push(tex);
  return tex;
};

const createRgbBarMaterial = (barIndex: number): ShaderMaterial => {
  const mat = trackMat(
    new ShaderMaterial({
      vertexShader: RGB_BAR_VERTEX_SHADER,
      fragmentShader: RGB_BAR_FRAGMENT_SHADER,
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uBarIndex: { value: barIndex },
        uHueOffset: { value: hueOffset },
      },
    }),
  );
  rgbBarMaterials.push(mat);
  return mat;
};

const createPlaqueTexture = (subtitle: string): CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#1d2230");
  grad.addColorStop(0.5, "#0f131d");
  grad.addColorStop(1, "#1b202e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#7dd3fc";
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(26, 24, canvas.width - 52, 9);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 90px Urbanist, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("FELIPE", canvas.width / 2, 100);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 22px Urbanist, system-ui, sans-serif";
  ctx.fillText(subtitle, canvas.width / 2, 156);

  const texture = trackTex(new CanvasTexture(canvas));
  texture.colorSpace = SRGBColorSpace;
  try {
    texture.anisotropy = Math.min(8, renderer.getInstance().capabilities.getMaxAnisotropy());
  } catch {
    texture.anisotropy = 4;
  }
  return texture;
};

const createPlaque = (width: number, height: number, subtitle: string): Group => {
  const plaqueGroup = new Group();

  const plateBackMat = trackMat(
    new MeshStandardMaterial({
      color: 0xb8c2d1,
      metalness: 0.82,
      roughness: 0.28,
    }),
  );

  const rivetMat = trackMat(
    new MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.2,
    }),
  );

  const plateGeo = trackGeom(new BoxGeometry(width, height, 0.014));
  const plateMesh = new Mesh(plateGeo, plateBackMat);
  plaqueGroup.add(plateMesh);

  const tex = createPlaqueTexture(subtitle);
  const labelMat = trackMat(
    new MeshBasicMaterial({
      map: tex,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const labelGeo = trackGeom(new PlaneGeometry(width * 0.92, height * 0.86));
  const labelMesh = new Mesh(labelGeo, labelMat);
  labelMesh.position.z = 0.008;
  plaqueGroup.add(labelMesh);

  const rivetGeo = trackGeom(new CylinderGeometry(0.005, 0.005, 0.006, 10));
  const rx = width * 0.43;
  const ry = height * 0.36;
  const corners = [
    [-rx, ry],
    [rx, ry],
    [-rx, -ry],
    [rx, -ry],
  ];
  for (const [cx, cy] of corners) {
    const rivet = new Mesh(rivetGeo, rivetMat);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(cx!, cy!, 0.009);
    plaqueGroup.add(rivet);
  }

  return plaqueGroup;
};

const createFan = (radius: number, rgbMat: MeshBasicMaterial): Group => {
  const fan = new Group();
  const rotor = new Group();

  const frameMat = trackMat(
    new MeshStandardMaterial({
      color: 0x161922,
      roughness: 0.55,
      metalness: 0.35,
    }),
  );

  const ringGeo = trackGeom(new TorusGeometry(radius, 0.008, 10, 28));
  const ring = new Mesh(ringGeo, rgbMat);
  fan.add(ring);

  const outerBezelGeo = trackGeom(new TorusGeometry(radius * 1.07, 0.009, 8, 28));
  const outerBezel = new Mesh(outerBezelGeo, frameMat);
  fan.add(outerBezel);

  const hubGeo = trackGeom(new CylinderGeometry(radius * 0.28, radius * 0.28, 0.016, 16));
  const hub = new Mesh(hubGeo, frameMat);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeGeo = trackGeom(new BoxGeometry(radius * 0.72, radius * 0.22, 0.005));
  const bladeMat = trackMat(
    new MeshStandardMaterial({
      color: 0x3b4254,
      roughness: 0.35,
      metalness: 0.2,
    }),
  );

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const blade = new Mesh(bladeGeo, bladeMat);
    blade.position.set(Math.cos(angle) * radius * 0.54, Math.sin(angle) * radius * 0.54, 0);
    blade.rotation.z = angle;
    blade.rotation.x = 0.45;
    rotor.add(blade);
  }

  fan.add(rotor);
  fanGroups.push(rotor);
  return fan;
};

const setupEnvironmentAndLights = (targetGroup: Group) => {
  try {
    const glRenderer = renderer.getInstance();
    if (!scene.instance.environment) {
      const pmrem = new PMREMGenerator(glRenderer);
      const roomEnv = new RoomEnvironment();
      envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.instance.environment = envRenderTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    }
  } catch {
    // Fallback lights handle PBR illumination cleanly
  }

  hemiLight = new HemisphereLight(0xdbeafe, 0x3b2d23, 1.15);
  targetGroup.add(hemiLight);

  dirLight = new DirectionalLight(0xfff4e0, 1.6);
  dirLight.position.set(1.6, 2.2, 1.8);
  targetGroup.add(dirLight);
};

const INNER_SEAM_XZ: ReadonlyArray<readonly [number, number]> = [
  [0.4646, 1.0577],
  [0.5107, 1.0602],
  [0.6008, 1.0805],
  [0.685, 1.1202],
  [0.7596, 1.1775],
  [0.8213, 1.2499],
  [0.8674, 1.3343],
  [0.8959, 1.427],
  [0.905495, 1.523973],
  [0.905488, 2.730873],
  [0.8988, 2.794],
  [0.8789, 2.8552],
  [0.8464, 2.9126],
  [0.8023, 2.9645],
  [0.748, 3.0093],
  [0.685, 3.0457],
  [0.6154, 3.0725],
  [0.5411, 3.0889],
  [0.4646, 3.0944],
];

const DESK_TOP_Y = 1.506431;
const DESK_BOT_Y = 1.320637;
const DESK_FLOOR_Y = 0.0605;
const DESK_WHITE_U = 0.94;
const DESK_WHITE_V = 0.84;

const buildDeskExtension = (parent: Group) => {
  // Sample the exact white desk top island (#F6F6F6) from room.webp at (0.94, 0.84)
  const roomTexture = resources.items["room-texture"];
  roomTexture.flipY = false;

  const deskTopMat = trackMat(
    new MeshBasicMaterial({
      map: roomTexture,
      color: 0xffffff,
    }),
  );

  const deskBottomMat = trackMat(
    new MeshBasicMaterial({
      map: roomTexture,
      color: 0xd9d4cd,
    }),
  );

  const deskEdgeMat = trackMat(
    new MeshBasicMaterial({
      map: roomTexture,
      color: 0xebe8e4,
    }),
  );

  const deskLegMat = trackMat(
    new MeshBasicMaterial({
      map: roomTexture,
      color: 0xffffff,
    }),
  );

  // Build outer perimeter strictly outside INNER_SEAM_XZ (x up to 1.72) with rounded corners (R = 0.36)
  const cornerRadius = 0.36;
  const maxX = 1.72;
  const cornerCenterX = maxX - cornerRadius;
  const frontZ = 3.0944;
  const backZ = 1.0577;
  const arcSegments = 10;

  const outerPts: Array<[number, number]> = [[0.4646, frontZ], [cornerCenterX, frontZ]];
  const frontCenterZ = frontZ - cornerRadius;
  for (let i = 1; i <= arcSegments; i++) {
    const angle = Math.PI / 2 - (i / arcSegments) * (Math.PI / 2);
    outerPts.push([
      cornerCenterX + Math.cos(angle) * cornerRadius,
      frontCenterZ + Math.sin(angle) * cornerRadius,
    ]);
  }
  const backCenterZ = backZ + cornerRadius;
  for (let i = 0; i <= arcSegments; i++) {
    const angle = -(i / arcSegments) * (Math.PI / 2);
    outerPts.push([
      cornerCenterX + Math.cos(angle) * cornerRadius,
      backCenterZ + Math.sin(angle) * cornerRadius,
    ]);
  }
  outerPts.push([0.4646, backZ]);

  // Closed non-overlapping ring abutting original desk contour along INNER_SEAM_XZ -> ZERO Z-fighting
  const ring: Array<[number, number]> = [...INNER_SEAM_XZ.map(([x, z]) => [x, z] as [number, number]), ...outerPts.slice(1, -1)];
  const ring2d = ring.map(([x, z]) => new Vector2(x, z));
  const capTris = ShapeUtils.triangulateShape(ring2d, []);

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const pushVertex = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    uvs.push(DESK_WHITE_U, DESK_WHITE_V);
  };

  // Group 0: Top cap (+Y normal)
  const topStart = 0;
  for (const [a, b, c] of capTris) {
    if (a === undefined || b === undefined || c === undefined) continue;
    const pa = ring[a];
    const pb = ring[b];
    const pc = ring[c];
    if (!pa || !pb || !pc) continue;
    pushVertex(pa[0], DESK_TOP_Y, pa[1], 0, 1, 0);
    pushVertex(pc[0], DESK_TOP_Y, pc[1], 0, 1, 0);
    pushVertex(pb[0], DESK_TOP_Y, pb[1], 0, 1, 0);
  }
  const topCount = positions.length / 3 - topStart;

  // Group 1: Bottom cap (-Y normal)
  const botStart = positions.length / 3;
  for (const [a, b, c] of capTris) {
    if (a === undefined || b === undefined || c === undefined) continue;
    const pa = ring[a];
    const pb = ring[b];
    const pc = ring[c];
    if (!pa || !pb || !pc) continue;
    pushVertex(pa[0], DESK_BOT_Y, pa[1], 0, -1, 0);
    pushVertex(pb[0], DESK_BOT_Y, pb[1], 0, -1, 0);
    pushVertex(pc[0], DESK_BOT_Y, pc[1], 0, -1, 0);
  }
  const botCount = positions.length / 3 - botStart;

  // Group 2: Outer vertical rim ONLY (omits inner seam wall so zero faces overlap the existing desk)
  const rimStart = positions.length / 3;
  for (let i = 0; i < outerPts.length - 1; i++) {
    const p0 = outerPts[i]!;
    const p1 = outerPts[i + 1]!;
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;

    pushVertex(p0[0], DESK_BOT_Y, p0[1], nx, 0, nz);
    pushVertex(p1[0], DESK_BOT_Y, p1[1], nx, 0, nz);
    pushVertex(p1[0], DESK_TOP_Y, p1[1], nx, 0, nz);

    pushVertex(p0[0], DESK_BOT_Y, p0[1], nx, 0, nz);
    pushVertex(p1[0], DESK_TOP_Y, p1[1], nx, 0, nz);
    pushVertex(p0[0], DESK_TOP_Y, p0[1], nx, 0, nz);
  }
  const rimCount = positions.length / 3 - rimStart;

  const slabGeo = trackGeom(new BufferGeometry());
  slabGeo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  slabGeo.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  slabGeo.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  slabGeo.addGroup(topStart, topCount, 0);
  slabGeo.addGroup(botStart, botCount, 1);
  slabGeo.addGroup(rimStart, rimCount, 2);

  const deskExtensionMesh = new Mesh(slabGeo, [deskTopMat, deskBottomMat, deskEdgeMat]);
  parent.add(deskExtensionMesh);

  // Two matching brown cylindrical desk legs under outer extension (sampling exact room.webp leg wood gradient)
  const legHeight = DESK_BOT_Y - DESK_FLOOR_Y;
  const legGeo = trackGeom(new CylinderGeometry(0.095, 0.095, legHeight, 20));
  const legPos = legGeo.attributes.position;
  const legUv = legGeo.attributes.uv;
  if (legPos && legUv) {
    for (let i = 0; i < legPos.count; i++) {
      const normY = (legPos.getY(i) + legHeight / 2) / legHeight; // 0 bottom -> 1 top
      const brownU = 0.606 - normY * 0.062; // #B6873E bottom -> #AB7E4F top
      legUv.setXY(i, brownU, 0.062);
    }
    legUv.needsUpdate = true;
  }
  for (const lz of [1.49, 2.69]) {
    const legMesh = new Mesh(legGeo, deskLegMat);
    legMesh.position.set(1.36, DESK_FLOOR_Y + legHeight / 2, lz);
    parent.add(legMesh);
  }
};

const buildPC = () => {
  rootGroup = new Group();
  pcGroup = new Group();

  buildDeskExtension(rootGroup);

  // Larger 1.45x PC positioned cleanly on the widened white desk wing, well clear of penguin, pencil cup & monitors
  pcGroup.position.set(1.25, DESK_TOP_Y, 2.02);
  pcGroup.rotation.y = 2.68;
  pcGroup.scale.setScalar(1.45);

  setupEnvironmentAndLights(pcGroup);

  const chassisMat = trackMat(
    new MeshStandardMaterial({
      color: 0x1b1f2a,
      roughness: 0.42,
      metalness: 0.55,
    }),
  );

  const trimMat = trackMat(
    new MeshStandardMaterial({
      color: 0x2b3242,
      roughness: 0.35,
      metalness: 0.65,
    }),
  );

  const darkRecessMat = trackMat(
    new MeshStandardMaterial({
      color: 0x0b0e14,
      roughness: 0.85,
      metalness: 0.15,
    }),
  );

  const rgbMat = trackMat(
    new MeshBasicMaterial({
      color: 0x38bdf8,
    }),
  );
  rgbMaterials.push(rgbMat);

  // 4 rubber feet seated at local y = 0..0.024
  const footGeo = trackGeom(new CylinderGeometry(0.028, 0.032, 0.024, 16));
  const footOffsets = [
    [-0.11, -0.23],
    [0.11, -0.23],
    [-0.11, 0.23],
    [0.11, 0.23],
  ];
  for (const [fx, fz] of footOffsets) {
    const foot = new Mesh(footGeo, darkRecessMat);
    foot.position.set(fx!, 0.012, fz!);
    pcGroup.add(foot);
  }

  // Main outer chassis
  const chassisGeo = trackGeom(new BoxGeometry(0.32, 0.68, 0.58));
  const chassis = new Mesh(chassisGeo, chassisMat);
  chassis.position.set(0, 0.364, 0);
  pcGroup.add(chassis);

  // Top perforated vent & power button
  const topVentGeo = trackGeom(new BoxGeometry(0.24, 0.012, 0.38));
  const topVent = new Mesh(topVentGeo, darkRecessMat);
  topVent.position.set(0, 0.706, -0.04);
  pcGroup.add(topVent);

  const powerBtnGeo = trackGeom(new CylinderGeometry(0.014, 0.014, 0.012, 16));
  const powerBtn = new Mesh(powerBtnGeo, rgbMat);
  powerBtn.position.set(0.09, 0.707, 0.22);
  pcGroup.add(powerBtn);

  // Front intake grille & 3 centered vertical RGB light bars (+Z face)
  const frontGrilleGeo = trackGeom(new BoxGeometry(0.25, 0.56, 0.014));
  const frontGrille = new Mesh(frontGrilleGeo, darkRecessMat);
  frontGrille.position.set(0, 0.39, 0.292);
  pcGroup.add(frontGrille);

  const frontRailGeo = trackGeom(new BoxGeometry(0.011, 0.58, 0.014));
  for (const sx of [-0.136, 0.136]) {
    const rail = new Mesh(frontRailGeo, trimMat);
    rail.position.set(sx, 0.385, 0.294);
    pcGroup.add(rail);
  }

  const barHousingGeo = trackGeom(new BoxGeometry(0.028, 0.415, 0.012));
  const barGlowGeo = trackGeom(new BoxGeometry(0.015, 0.39, 0.017));
  const barCapGeo = trackGeom(new BoxGeometry(0.03, 0.014, 0.016));
  const barOffsets = [-0.056, 0, 0.056] as const;
  for (let barIndex = 0; barIndex < barOffsets.length; barIndex++) {
    const bx = barOffsets[barIndex]!;
    const housing = new Mesh(barHousingGeo, trimMat);
    housing.position.set(bx, 0.435, 0.299);
    pcGroup.add(housing);

    const barRgbMat = createRgbBarMaterial(barIndex);
    const glowBar = new Mesh(barGlowGeo, barRgbMat);
    glowBar.position.set(bx, 0.435, 0.303);
    pcGroup.add(glowBar);

    for (const cy of [0.23, 0.64]) {
      const cap = new Mesh(barCapGeo, darkRecessMat);
      cap.position.set(bx, cy, 0.302);
      pcGroup.add(cap);
    }
  }

  // Side recessed window interior (-X side facing Hero camera)
  const interiorGeo = trackGeom(new BoxGeometry(0.04, 0.42, 0.46));
  const interior = new Mesh(interiorGeo, darkRecessMat);
  interior.position.set(-0.146, 0.43, -0.02);
  pcGroup.add(interior);

  const gpuGeo = trackGeom(new BoxGeometry(0.036, 0.045, 0.26));
  const gpu = new Mesh(gpuGeo, trimMat);
  gpu.position.set(-0.156, 0.36, -0.02);
  pcGroup.add(gpu);

  const gpuRgbGeo = trackGeom(new BoxGeometry(0.012, 0.012, 0.22));
  const gpuRgb = new Mesh(gpuRgbGeo, rgbMat);
  gpuRgb.position.set(-0.168, 0.365, -0.02);
  pcGroup.add(gpuRgb);

  const sideFan = createFan(0.068, rgbMat);
  sideFan.rotation.y = -Math.PI / 2;
  sideFan.position.set(-0.166, 0.51, -0.02);
  pcGroup.add(sideFan);

  // Tempered glass panel (-X side)
  const glassGeo = trackGeom(new BoxGeometry(0.008, 0.44, 0.48));
  const glassMat = trackMat(
    new MeshPhysicalMaterial({
      color: 0xa5d8ff,
      transparent: true,
      opacity: 0.24,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    }),
  );
  const glass = new Mesh(glassGeo, glassMat);
  glass.position.set(-0.17, 0.43, -0.02);
  pcGroup.add(glass);

  // PSU shroud bar at bottom of -X side
  const shroudGeo = trackGeom(new BoxGeometry(0.014, 0.17, 0.52));
  const shroud = new Mesh(shroudGeo, trimMat);
  shroud.position.set(-0.162, 0.115, 0);
  pcGroup.add(shroud);

  // Glued "FELIPE" nameplates on Front (+Z) & Side (-X)
  const frontPlaque = createPlaque(0.26, 0.098, "ADS • BRASIL");
  frontPlaque.position.set(0, 0.135, 0.303);
  pcGroup.add(frontPlaque);

  const sidePlaque = createPlaque(0.29, 0.105, "DEV • ADS");
  sidePlaque.rotation.y = -Math.PI / 2;
  sidePlaque.position.set(-0.173, 0.12, 0.02);
  pcGroup.add(sidePlaque);

  rootGroup.add(pcGroup);
  room.group.add(rootGroup);

  box3 = new Box3().setFromObject(pcGroup);
  box3.hoverSound = "hover";
  box3.onClick = handleClick;
  raycast.boxesToCheck.push(box3);
};

const handleClick = () => {
  if (sceneWeights.hero < 0.5) return;
  hueOffset = (hueOffset + 0.25) % 1;
  fanSpeedBoost = 1;
  playSound("click");
};

const init = () => {
  if (initialized) return;
  initialized = true;
  buildPC();
  gsap.ticker.add(tick);
};

const tick = (_time: number, delta: number) => {
  if (!pcGroup || sceneWeights.hero < 0.001) return;

  const dt = Math.min(delta / 1000, 0.05);
  fanSpeedBoost = Math.max(0, fanSpeedBoost - dt * 0.9);
  rgbTime += dt * (1 + fanSpeedBoost * 2.2);

  const spinRate = 5.5 + fanSpeedBoost * 16.0;
  for (let i = 0; i < fanGroups.length; i++) {
    const rotor = fanGroups[i];
    if (rotor) {
      rotor.rotation.z -= dt * spinRate * (i % 2 === 0 ? 1 : -1);
    }
  }

  for (let i = 0; i < rgbBarMaterials.length; i++) {
    const barMat = rgbBarMaterials[i]!;
    barMat.uniforms.uTime!.value = rgbTime;
    barMat.uniforms.uHueOffset!.value = hueOffset;
  }

  _rgbColor.setHSL((rgbTime * 0.22 + hueOffset) % 1, 0.92, 0.56);
  for (const mat of rgbMaterials) {
    mat.color.copy(_rgbColor);
  }

  if (box3) {
    box3.setFromObject(pcGroup);
    box3.expandByScalar(0.08);
  }
};

const destroy = () => {
  if (!initialized) return;
  initialized = false;

  gsap.ticker.remove(tick);

  if (box3) {
    const idx = raycast.boxesToCheck.indexOf(box3);
    if (idx !== -1) raycast.boxesToCheck.splice(idx, 1);
    box3 = null;
  }

  if (rootGroup) {
    room.group.remove(rootGroup);
    rootGroup = null;
    pcGroup = null;
  }

  if (envRenderTarget) {
    if (scene.instance.environment === envRenderTarget.texture) {
      scene.instance.environment = null;
    }
    envRenderTarget.dispose();
    envRenderTarget = null;
  }

  dirLight?.dispose();
  dirLight = null;
  hemiLight?.dispose();
  hemiLight = null;

  for (const g of geometriesToDispose) g.dispose();
  for (const m of materialsToDispose) m.dispose();
  for (const t of texturesToDispose) t.dispose();

  geometriesToDispose.length = 0;
  materialsToDispose.length = 0;
  texturesToDispose.length = 0;
  fanGroups.length = 0;
  rgbMaterials.length = 0;
  rgbBarMaterials.length = 0;
};

export const pc = { init, destroy };
