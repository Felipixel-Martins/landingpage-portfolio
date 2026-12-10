import {
  Box3,
  BoxGeometry,
  CircleGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
} from "three";
import gsap from "gsap";
import { room } from ".";
import { raycast } from "../../utils/raycast";
import { sceneWeights } from "../../../animations/scenes";
import { playSound } from "../../../features/sounds/utils/sounds";

import type { BufferGeometry, Material } from "three";
import type { ClickableBox3 } from "../../types";

type Axis = "x" | "y" | "z";

interface CubieEntry {
  group: Group;
  gx: number;
  gy: number;
  gz: number;
}

const CUBE_CENTER_X = -1.6833;
const CUBE_CENTER_Z = -1.331;
const DESK_TOP_Y = 1.506431;
const BASE_HOVER_Y = DESK_TOP_Y + 0.205;
const BASE_YAW = 0.206;

const STEP = 0.092;
const CUBIE_SIZE = 0.086;
const STICKER_SIZE = 0.072;

const AXES: readonly Axis[] = ["x", "y", "z"];
const LAYERS = [-1, 0, 1] as const;

let targetRoomMesh: Mesh | null = null;
let originalRoomGeometry: BufferGeometry | null = null;
let cleanedRoomGeometry: BufferGeometry | null = null;

let rootGroup: Group | null = null;
let cubeCoreGroup: Group | null = null;
let pivotGroup: Group | null = null;
let shadowMesh: Mesh | null = null;
let hemiLight: HemisphereLight | null = null;
let dirLight: DirectionalLight | null = null;
let box3: ClickableBox3 | null = null;

const cubies: CubieEntry[] = [];
const activeTurnCubies: CubieEntry[] = [];
const geometriesToDispose: BufferGeometry[] = [];
const materialsToDispose: Material[] = [];

// Reusable scratch objects (zero per-frame allocations)
const _mat4 = new Matrix4();
const _quat = new Quaternion();

let initialized = false;
let animTime = 0;
let turnAxis: Axis = "y";
let turnLayer = 1;
let turnDir = 1;
let turnProgress = 0;
let turnDuration = 0.55;
let pauseRemaining = 0.35;
let isTurning = false;
let burstTurnsLeft = 0;

const trackGeom = <T extends BufferGeometry>(geom: T): T => {
  geometriesToDispose.push(geom);
  return geom;
};

const trackMat = <T extends Material>(mat: T): T => {
  materialsToDispose.push(mat);
  return mat;
};

const removeStaticCubeFromRoom = (roomMesh: Mesh) => {
  targetRoomMesh = roomMesh;
  originalRoomGeometry = roomMesh.geometry;

  const cloned = originalRoomGeometry.clone();
  const posAttr = cloned.attributes.position;
  const indexAttr = cloned.index;

  if (posAttr && indexAttr) {
    const tz = roomMesh.position.z;
    const keptIndices: number[] = [];
    const arr = indexAttr.array;

    for (let i = 0; i < arr.length; i += 3) {
      const i0 = arr[i]!;
      const i1 = arr[i + 1]!;
      const i2 = arr[i + 2]!;

      const x0 = posAttr.getX(i0);
      const y0 = posAttr.getY(i0);
      const z0 = posAttr.getZ(i0) + tz;

      const x1 = posAttr.getX(i1);
      const y1 = posAttr.getY(i1);
      const z1 = posAttr.getZ(i1) + tz;

      const x2 = posAttr.getX(i2);
      const y2 = posAttr.getY(i2);
      const z2 = posAttr.getZ(i2) + tz;

      const isStaticCubeTri =
        x0 >= -1.87 &&
        x0 <= -1.49 &&
        x1 >= -1.87 &&
        x1 <= -1.49 &&
        x2 >= -1.87 &&
        x2 <= -1.49 &&
        z0 >= -1.52 &&
        z0 <= -1.14 &&
        z1 >= -1.52 &&
        z1 <= -1.14 &&
        z2 >= -1.52 &&
        z2 <= -1.14 &&
        y0 > 1.503 &&
        y0 < 1.8 &&
        y1 > 1.503 &&
        y1 < 1.8 &&
        y2 > 1.503 &&
        y2 < 1.8;

      if (!isStaticCubeTri) {
        keptIndices.push(i0, i1, i2);
      }
    }

    cloned.setIndex(keptIndices);
  }

  cleanedRoomGeometry = cloned;
  roomMesh.geometry = cleanedRoomGeometry;
};

const createStickerMat = (hex: number) =>
  trackMat(
    new MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.24,
      roughness: 0.28,
      metalness: 0.06,
    }),
  );

const snapAxisValue = (val: number) => {
  if (Math.abs(val) < 0.5) return 0;
  return val > 0 ? 1 : -1;
};

const snapQuaternionToRightAngles = (quat: Quaternion) => {
  _mat4.makeRotationFromQuaternion(quat);
  const e = _mat4.elements;
  e[0] = snapAxisValue(e[0]!);
  e[1] = snapAxisValue(e[1]!);
  e[2] = snapAxisValue(e[2]!);
  e[4] = snapAxisValue(e[4]!);
  e[5] = snapAxisValue(e[5]!);
  e[6] = snapAxisValue(e[6]!);
  e[8] = snapAxisValue(e[8]!);
  e[9] = snapAxisValue(e[9]!);
  e[10] = snapAxisValue(e[10]!);
  quat.setFromRotationMatrix(_mat4).normalize();
};

const pickNextTurn = () => {
  const otherAxes = AXES.filter((a) => a !== turnAxis);
  turnAxis = otherAxes[Math.floor(Math.random() * otherAxes.length)]!;
  turnLayer = LAYERS[Math.floor(Math.random() * LAYERS.length)]!;
  turnDir = Math.random() < 0.5 ? 1 : -1;
  turnDuration = burstTurnsLeft > 0 ? 0.26 : 0.48 + Math.random() * 0.18;
  turnProgress = 0;

  if (!cubeCoreGroup || !pivotGroup) return;

  pivotGroup.rotation.set(0, 0, 0);
  pivotGroup.updateMatrixWorld(true);
  activeTurnCubies.length = 0;

  for (let i = 0; i < cubies.length; i++) {
    const entry = cubies[i]!;
    const coord = turnAxis === "x" ? entry.gx : turnAxis === "y" ? entry.gy : entry.gz;
    if (coord === turnLayer) {
      pivotGroup.attach(entry.group);
      activeTurnCubies.push(entry);
    }
  }

  isTurning = true;
};

const finishCurrentTurn = () => {
  if (!cubeCoreGroup || !pivotGroup) return;

  pivotGroup.rotation[turnAxis] = turnDir * (Math.PI / 2);
  pivotGroup.updateMatrixWorld(true);

  for (let i = 0; i < activeTurnCubies.length; i++) {
    const entry = activeTurnCubies[i]!;
    cubeCoreGroup.attach(entry.group);

    entry.gx = Math.round(entry.group.position.x / STEP);
    entry.gy = Math.round(entry.group.position.y / STEP);
    entry.gz = Math.round(entry.group.position.z / STEP);
    entry.group.position.set(entry.gx * STEP, entry.gy * STEP, entry.gz * STEP);

    _quat.copy(entry.group.quaternion);
    snapQuaternionToRightAngles(_quat);
    entry.group.quaternion.copy(_quat);
  }

  activeTurnCubies.length = 0;
  pivotGroup.rotation.set(0, 0, 0);
  isTurning = false;

  if (burstTurnsLeft > 0) {
    burstTurnsLeft--;
    pauseRemaining = 0.04;
  } else {
    pauseRemaining = 0.25 + Math.random() * 0.35;
  }
};

const buildRubiksCube = () => {
  rootGroup = new Group();
  cubeCoreGroup = new Group();
  pivotGroup = new Group();

  cubeCoreGroup.position.set(CUBE_CENTER_X, BASE_HOVER_Y, CUBE_CENTER_Z);
  cubeCoreGroup.rotation.y = BASE_YAW;
  cubeCoreGroup.add(pivotGroup);

  hemiLight = new HemisphereLight(0xf8fafc, 0x334155, 1.05);
  cubeCoreGroup.add(hemiLight);

  dirLight = new DirectionalLight(0xfff8eb, 1.35);
  dirLight.position.set(1.2, 2.0, 1.5);
  cubeCoreGroup.add(dirLight);

  const shadowGeo = trackGeom(new CircleGeometry(0.165, 24));
  const shadowMat = trackMat(
    new MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );
  shadowMesh = new Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(CUBE_CENTER_X, DESK_TOP_Y + 0.002, CUBE_CENTER_Z);
  rootGroup.add(shadowMesh);

  const coreMat = trackMat(
    new MeshStandardMaterial({
      color: 0x14171f,
      roughness: 0.55,
      metalness: 0.15,
    }),
  );

  const matWhite = createStickerMat(0xf8fafc);
  const matYellow = createStickerMat(0xfacc15);
  const matRed = createStickerMat(0xef4444);
  const matOrange = createStickerMat(0xf97316);
  const matBlue = createStickerMat(0x2563eb);
  const matGreen = createStickerMat(0x22c55e);

  const bodyGeo = trackGeom(new BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE));
  const stickerGeo = trackGeom(new PlaneGeometry(STICKER_SIZE, STICKER_SIZE));
  const stickerOffset = CUBIE_SIZE / 2 + 0.0012;

  for (let gx = -1; gx <= 1; gx++) {
    for (let gy = -1; gy <= 1; gy++) {
      for (let gz = -1; gz <= 1; gz++) {
        const cubieGroup = new Group();
        cubieGroup.position.set(gx * STEP, gy * STEP, gz * STEP);

        const body = new Mesh(bodyGeo, coreMat);
        cubieGroup.add(body);

        if (gy === 1) {
          const s = new Mesh(stickerGeo, matWhite);
          s.rotation.x = -Math.PI / 2;
          s.position.y = stickerOffset;
          cubieGroup.add(s);
        }
        if (gy === -1) {
          const s = new Mesh(stickerGeo, matYellow);
          s.rotation.x = Math.PI / 2;
          s.position.y = -stickerOffset;
          cubieGroup.add(s);
        }
        if (gx === 1) {
          const s = new Mesh(stickerGeo, matRed);
          s.rotation.y = Math.PI / 2;
          s.position.x = stickerOffset;
          cubieGroup.add(s);
        }
        if (gx === -1) {
          const s = new Mesh(stickerGeo, matOrange);
          s.rotation.y = -Math.PI / 2;
          s.position.x = -stickerOffset;
          cubieGroup.add(s);
        }
        if (gz === 1) {
          const s = new Mesh(stickerGeo, matBlue);
          s.position.z = stickerOffset;
          cubieGroup.add(s);
        }
        if (gz === -1) {
          const s = new Mesh(stickerGeo, matGreen);
          s.rotation.y = Math.PI;
          s.position.z = -stickerOffset;
          cubieGroup.add(s);
        }

        cubeCoreGroup.add(cubieGroup);
        cubies.push({ group: cubieGroup, gx, gy, gz });
      }
    }
  }

  rootGroup.add(cubeCoreGroup);
  room.group.add(rootGroup);

  box3 = new Box3().setFromObject(cubeCoreGroup);
  box3.hoverSound = "hover";
  box3.onClick = handleClick;
  raycast.boxesToCheck.push(box3);
};

const handleClick = () => {
  if (sceneWeights.hero < 0.5) return;
  burstTurnsLeft = 4;
  pauseRemaining = 0;
  playSound("click");
};

const init = (roomMesh?: Mesh) => {
  if (initialized) return;
  initialized = true;

  if (roomMesh) removeStaticCubeFromRoom(roomMesh);
  buildRubiksCube();
  gsap.ticker.add(tick);
};

const tick = (_time: number, delta: number) => {
  if (!cubeCoreGroup || !pivotGroup || sceneWeights.hero < 0.001) return;

  const dt = Math.min(delta / 1000, 0.05);
  animTime += dt;

  // Smooth magical levitation hover & gentle sway on desk
  const bob = Math.sin(animTime * 2.1);
  cubeCoreGroup.position.y = BASE_HOVER_Y + bob * 0.016;
  cubeCoreGroup.rotation.y = BASE_YAW + animTime * 0.35;
  cubeCoreGroup.rotation.x = Math.sin(animTime * 1.4) * 0.07;
  cubeCoreGroup.rotation.z = Math.cos(animTime * 1.15) * 0.06;

  if (shadowMesh) {
    const shadowScale = 1 - bob * 0.08;
    shadowMesh.scale.setScalar(shadowScale);
  }

  // Advance 90-degree slice turns cleanly
  if (isTurning) {
    turnProgress = Math.min(1, turnProgress + dt / turnDuration);
    const eased =
      turnProgress < 0.5
        ? 4 * turnProgress * turnProgress * turnProgress
        : 1 - Math.pow(-2 * turnProgress + 2, 3) / 2;
    pivotGroup.rotation[turnAxis] = turnDir * (Math.PI / 2) * eased;

    if (turnProgress >= 1) {
      finishCurrentTurn();
    }
  } else {
    pauseRemaining -= dt;
    if (pauseRemaining <= 0) {
      pickNextTurn();
    }
  }

  if (box3) {
    box3.setFromObject(cubeCoreGroup);
    box3.expandByScalar(0.05);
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

  if (targetRoomMesh && originalRoomGeometry) {
    targetRoomMesh.geometry = originalRoomGeometry;
  }
  cleanedRoomGeometry?.dispose();
  cleanedRoomGeometry = null;
  originalRoomGeometry = null;
  targetRoomMesh = null;

  if (rootGroup) {
    room.group.remove(rootGroup);
    rootGroup = null;
    cubeCoreGroup = null;
    pivotGroup = null;
    shadowMesh = null;
  }

  dirLight?.dispose();
  dirLight = null;
  hemiLight?.dispose();
  hemiLight = null;

  for (const g of geometriesToDispose) g.dispose();
  for (const m of materialsToDispose) m.dispose();
  geometriesToDispose.length = 0;
  materialsToDispose.length = 0;
  cubies.length = 0;
  activeTurnCubies.length = 0;
  isTurning = false;
  burstTurnsLeft = 0;
};

export const rubiksCube = { init, destroy };
