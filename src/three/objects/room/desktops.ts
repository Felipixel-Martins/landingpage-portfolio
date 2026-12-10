import { resources } from "../../../utils/resources";
import {
  Box3,
  BufferAttribute,
  CanvasTexture,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  RepeatWrapping,
  ShaderMaterial,
  Vector2,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { room } from ".";
import fragmentShader from "../../shaders/desktops/fragment.glsl";
import vertexShader from "../../shaders/desktops/vertex.glsl";
import gsap from "gsap";
import { sceneWeights } from "../../../animations/scenes";
import { animations as avatarAnimations } from "../avatar/animations";
import { leftDesktop as avatarLeftDesktop } from "../avatar/left-desktop";
import { playSound } from "../../../features/sounds/utils/sounds";
import { raycast } from "../../utils/raycast";
import { renderer } from "../../core/renderer";

import type { Object3D, Material, BufferGeometry } from "three";
import type { ClickableBox3 } from "../../types";

interface CodeToken {
  text: string;
  color: string;
}

const CODE_LINES: ReadonlyArray<ReadonlyArray<CodeToken>> = [
  [
    { text: "// Felipe Martins • ADS 2026 UNIVALI", color: "#64748b" },
  ],
  [
    { text: "import ", color: "#f472b6" },
    { text: "{ syncGitHubRepos }", color: "#e2e8f0" },
    { text: " from ", color: "#f472b6" },
    { text: "'./githubSync'", color: "#86efac" },
    { text: ";", color: "#94a3b8" },
  ],
  [
    { text: "import ", color: "#f472b6" },
    { text: "{ Scene, Vector3 }", color: "#e2e8f0" },
    { text: " from ", color: "#f472b6" },
    { text: "'three'", color: "#86efac" },
    { text: ";", color: "#94a3b8" },
  ],
  [
    { text: "const ", color: "#c084fc" },
    { text: "REPO_URL", color: "#38bdf8" },
    { text: " = ", color: "#94a3b8" },
    { text: "'ads-responsive-web-dev'", color: "#86efac" },
    { text: ";", color: "#94a3b8" },
  ],
  [
    { text: "export async function ", color: "#c084fc" },
    { text: "loadProjects", color: "#60a5fa" },
    { text: "() {", color: "#e2e8f0" },
  ],
  [
    { text: "  const ", color: "#c084fc" },
    { text: "items", color: "#e2e8f0" },
    { text: " = ", color: "#94a3b8" },
    { text: "await ", color: "#f472b6" },
    { text: "syncGitHubRepos", color: "#60a5fa" },
    { text: "(REPO_URL);", color: "#e2e8f0" },
  ],
  [
    { text: "  return ", color: "#f472b6" },
    { text: "items", color: "#e2e8f0" },
    { text: ".map", color: "#60a5fa" },
    { text: "((p, i) => ({", color: "#e2e8f0" },
  ],
  [
    { text: "    id: ", color: "#e2e8f0" },
    { text: "p.slug", color: "#38bdf8" },
    { text: ", title: ", color: "#e2e8f0" },
    { text: "p.name", color: "#38bdf8" },
    { text: ",", color: "#94a3b8" },
  ],
  [
    { text: "    angle: ", color: "#e2e8f0" },
    { text: "i * 0.42", color: "#fbbf24" },
    { text: ", active: ", color: "#e2e8f0" },
    { text: "true", color: "#fb923c" },
  ],
  [
    { text: "  }));", color: "#e2e8f0" },
  ],
  [
    { text: "}", color: "#e2e8f0" },
  ],
  [
    { text: "const ", color: "#c084fc" },
    { text: "renderSpiral", color: "#60a5fa" },
    { text: " = (dt: ", color: "#e2e8f0" },
    { text: "number", color: "#2dd4bf" },
    { text: ") => {", color: "#e2e8f0" },
  ],
  [
    { text: "  spiralOffset ", color: "#38bdf8" },
    { text: "+= dt * ", color: "#94a3b8" },
    { text: "0.017", color: "#fbbf24" },
    { text: ";", color: "#94a3b8" },
  ],
  [
    { text: "  updateMonitorCode(dt);", color: "#60a5fa" },
  ],
  [
    { text: "  rotateCubeSlice(dt);", color: "#60a5fa" },
  ],
  [
    { text: "};", color: "#e2e8f0" },
  ],
];

const TERMINAL_LOGS = [
  "$ npm run dev -- --port 3000",
  "VITE v6.2 ready in 312 ms",
  "Sync GitHub: 8 ADS repos OK",
  "✓ Portfolio3D.vue compiled",
  "✓ Responsive CSS grid active",
  "✓ Watching src/content/projects...",
];

const EXPLORER_FILES = [
  "src/",
  "  App.vue",
  "  Projects.vue",
  "  githubSync.ts",
  "  pc.ts",
  "  desktops.ts",
  "  rubiks.ts",
];

let mesh: Mesh | null = null;
let leftMonitorMesh: Mesh | null = null;
let rightMonitorMesh: Mesh | null = null;
let leftMonitorBox: ClickableBox3 | null = null;
let rightMonitorBox: ClickableBox3 | null = null;
let material: Material | null = null;
let geometry: BufferGeometry | null = null;

let screenCanvas: HTMLCanvasElement | null = null;
let screenCtx: CanvasRenderingContext2D | null = null;
let screenTexture: CanvasTexture | null = null;

let messageTween: gsap.core.Tween | null = null;
let scrollInterval: gsap.core.Tween | null = null;
let cursorInterval: gsap.core.Tween | null = null;
let rippleTween: gsap.core.Tween | null = null;
let typingTween: gsap.core.Tween | null = null;

const targetCursor = new Vector2(0.55, 0.42);

let codeScrollPos = 0;
let activeLineIdx = 4;
let typedChars = 0;
let typingSpeedMult = 1;
let redrawAccumulator = 0;
let totalElapsed = 0;

const uniforms = {
  uScrollDepth: { value: 0 },
  uMessageIntensity: { value: 0 },
  uTime: { value: 0 },
  uCursorPos: { value: new Vector2(0.55, 0.42) },
  uClickRipple: { value: 0 },
  uTypingPulse: { value: 0.35 },
  uScreenTexture: { value: null as CanvasTexture | null },
};

const getLinePlainLength = (tokens: ReadonlyArray<CodeToken>) => {
  let len = 0;
  for (let i = 0; i < tokens.length; i++) len += tokens[i]!.text.length;
  return len;
};

const drawScreens = () => {
  if (!screenCtx || !screenCanvas || !screenTexture) return;
  const ctx = screenCtx;
  const halfW = 640;
  const h = 360;

  // ==========================
  // LEFT HALF: MAIN MONITOR (0..640) -> LIVE CODE EDITOR + TERMINAL
  // ==========================
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, halfW, h);

  // Top Editor Tab Bar
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, halfW, 30);
  // Window control dots
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(16, 15, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.arc(31, 15, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.arc(46, 15, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Tabs
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(114, 2, 138, 28);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(114, 28, 138, 2);
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#f8fafc";
  ctx.fillText("Portfolio3D.vue", 124, 19);

  ctx.fillStyle = "#94a3b8";
  ctx.fillText("githubSync.ts", 268, 19);
  ctx.fillText("Projects.vue", 392, 19);

  // Live badge top-right
  ctx.fillStyle = "#10b981";
  ctx.beginPath();
  ctx.arc(560, 15, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 11px monospace";
  ctx.fillText("DEV:3000", 570, 19);

  // Left File Explorer Sidebar
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 30, 114, h - 30);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(113, 30, 1, h - 30);

  ctx.font = "bold 11px monospace";
  for (let i = 0; i < EXPLORER_FILES.length; i++) {
    const fy = 52 + i * 22;
    const isSel = i === 1 + (Math.floor(totalElapsed * 0.25) % 5);
    if (isSel) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
      ctx.fillRect(2, fy - 14, 110, 19);
      ctx.fillStyle = "#38bdf8";
    } else {
      ctx.fillStyle = i === 0 ? "#cbd5e1" : "#64748b";
    }
    ctx.fillText(EXPLORER_FILES[i]!, 8, fy);
  }

  // Code Editor Region
  const editorX = 114;
  const editorY = 30;
  const terminalY = 276;
  const lineH = 21;
  const visibleRows = 11;

  ctx.save();
  ctx.beginPath();
  ctx.rect(editorX, editorY, halfW - editorX, terminalY - editorY);
  ctx.clip();

  const baseLine = Math.floor(codeScrollPos);
  const subOffset = (codeScrollPos - baseLine) * lineH;

  for (let r = 0; r <= visibleRows; r++) {
    const lineIdx = (baseLine + r) % CODE_LINES.length;
    const displayLineNum = baseLine + r + 1;
    const y = editorY + 20 + r * lineH - subOffset;
    const isCurrentTypingLine = lineIdx === activeLineIdx;

    if (isCurrentTypingLine) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fillRect(editorX, y - 15, halfW - editorX, lineH);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(editorX, y - 15, 3, lineH);
    }

    // Line number
    ctx.font = "bold 13px monospace";
    ctx.fillStyle = isCurrentTypingLine ? "#38bdf8" : "#475569";
    ctx.fillText(String(displayLineNum).padStart(2, "0"), editorX + 10, y);

    // Code tokens (typed character-by-character on the active line)
    const tokens = CODE_LINES[lineIdx]!;
    let cursorX = editorX + 38;
    let remainingChars = isCurrentTypingLine ? Math.floor(typedChars) : 999;

    ctx.font = "bold 15px monospace";
    for (let t = 0; t < tokens.length; t++) {
      if (remainingChars <= 0) break;
      const tok = tokens[t]!;
      const slice = tok.text.slice(0, remainingChars);
      ctx.fillStyle = tok.color;
      ctx.fillText(slice, cursorX, y);
      cursorX += ctx.measureText(slice).width;
      remainingChars -= slice.length;
    }

    // Blinking cyan block caret on active line
    if (isCurrentTypingLine && Math.sin(totalElapsed * 9) > -0.2) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cursorX + 2, y - 13, 8, 16);
    }

    // Brief autocomplete popup on active line mid-word
    if (isCurrentTypingLine && typedChars > 8 && typedChars < getLinePlainLength(tokens) - 2) {
      const boxX = Math.min(cursorX, halfW - 148);
      const boxY = y + 6;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(boxX, boxY, 138, 38);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX, boxY, 138, 38);
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.fillRect(boxX + 2, boxY + 2, 134, 16);
      ctx.font = "bold 11px monospace";
      ctx.fillStyle = "#f8fafc";
      ctx.fillText("syncGitHubRepos()", boxX + 6, boxY + 14);
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("spiralSpeed", boxX + 6, boxY + 31);
    }
  }

  ctx.restore();

  // Bottom Terminal Panel
  ctx.fillStyle = "#060a13";
  ctx.fillRect(editorX, terminalY, halfW - editorX, h - terminalY);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(editorX, terminalY, halfW - editorX, 2);

  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("TERMINAL", editorX + 10, terminalY + 16);
  ctx.fillStyle = "#22c55e";
  ctx.fillText("● BUILD OK", editorX + 84, terminalY + 16);

  const logBase = Math.floor(totalElapsed * 0.65);
  ctx.font = "12px monospace";
  for (let l = 0; l < 3; l++) {
    const logLine = TERMINAL_LOGS[(logBase + l) % TERMINAL_LOGS.length]!;
    ctx.fillStyle = l === 2 ? "#86efac" : "#94a3b8";
    ctx.fillText(logLine, editorX + 10, terminalY + 36 + l * 18);
  }

  // Animated build/sync progress line at very bottom
  const barProg = (totalElapsed * 0.45) % 1;
  ctx.fillStyle = "#0ea5e9";
  ctx.fillRect(editorX, h - 4, (halfW - editorX) * barProg, 4);

  // ==========================
  // RIGHT HALF: LEFT MONITOR (640..1280) -> LIVE PREVIEW + GIT STATUS
  // ==========================
  const rx = 640;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(rx, 0, halfW, h);

  // Browser URL bar
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(rx, 0, halfW, 34);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(rx + 60, 6, 440, 22);
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("localhost:3000 • ADS Projetos", rx + 72, 21);

  // Live preview cards grid shifting with time
  const activeCard = Math.floor(totalElapsed * 0.9) % 4;
  const cardTitles = ["Portal ADS", "Cardapio Web", "Calc. JS", "Layout Grid"];
  for (let c = 0; c < 4; c++) {
    const col = c % 2;
    const row = Math.floor(c / 2);
    const cx = rx + 24 + col * 296;
    const cy = 54 + row * 102;
    const isHi = c === activeCard;

    ctx.fillStyle = isHi ? "#1e293b" : "#151f33";
    ctx.fillRect(cx, cy, 276, 86);
    ctx.strokeStyle = isHi ? "#38bdf8" : "#334155";
    ctx.lineWidth = isHi ? 2 : 1;
    ctx.strokeRect(cx, cy, 276, 86);

    // Accent strip
    ctx.fillStyle = isHi ? "#38bdf8" : "#475569";
    ctx.fillRect(cx + 12, cy + 14, 52, 58);

    ctx.font = "bold 15px sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(cardTitles[c]!, cx + 76, cy + 34);

    // Animated activity bars inside card
    const barW = 70 + 60 * (0.5 + 0.5 * Math.sin(totalElapsed * 2.5 + c));
    ctx.fillStyle = isHi ? "#38bdf8" : "#64748b";
    ctx.fillRect(cx + 76, cy + 48, barW, 8);
    ctx.fillStyle = "#334155";
    ctx.fillRect(cx + 76, cy + 62, 120, 6);
  }

  // Bottom live GitHub commit/console feed on left monitor
  ctx.fillStyle = "#090e1a";
  ctx.fillRect(rx + 24, 266, halfW - 48, 76);
  ctx.font = "bold 12px monospace";
  ctx.fillStyle = "#22c55e";
  ctx.fillText("● GITHUB SYNC ONLINE • 8 REPOSITORIES", rx + 36, 290);
  ctx.font = "12px monospace";
  ctx.fillStyle = "#94a3b8";
  const subLogs = [
    "> git push origin main -> ads-responsive-web-development",
    "> updating spiral cards & preview cards...",
  ];
  ctx.fillText(subLogs[0]!, rx + 36, 312);
  ctx.fillStyle = "#38bdf8";
  ctx.fillText(subLogs[1]!, rx + 36, 330);

  screenTexture.needsUpdate = true;
};

const init = () => {
  setupMesh();
  gsap.ticker.add(tick);
  startScrollInterval();
  startCursorInterval();
};

const setupMesh = () => {
  const resource = resources.items["room-model"];

  const desktop1 = resource.scene.children.find((child: Object3D) => child.name === "desktop-plane-0") as Mesh;
  const desktop2 = resource.scene.children.find((child: Object3D) => child.name === "desktop-plane-1") as Mesh;

  const geom1 = desktop1.geometry.clone();
  const geom2 = desktop2.geometry.clone();
  geom1.translate(desktop1.position.x, desktop1.position.y, desktop1.position.z);
  geom2.translate(desktop2.position.x, desktop2.position.y, desktop2.position.z);

  const count1 = geom1.attributes.position?.count ?? 0;
  const count2 = geom2.attributes.position?.count ?? 0;

  const scrollIntensity1 = new Float32Array(count1).fill(1);
  const scrollIntensity2 = new Float32Array(count2).fill(0);
  geom1.setAttribute("scrollIntensity", new BufferAttribute(scrollIntensity1, 1));
  geom2.setAttribute("scrollIntensity", new BufferAttribute(scrollIntensity2, 1));

  const messageIntensity1 = new Float32Array(count1).fill(0);
  const messageIntensity2 = new Float32Array(count2).fill(1);
  geom1.setAttribute("messageIntensity", new BufferAttribute(messageIntensity1, 1));
  geom2.setAttribute("messageIntensity", new BufferAttribute(messageIntensity2, 1));

  geometry = mergeGeometries([geom1, geom2]);
  geom1.dispose();
  geom2.dispose();

  const texture = resources.items["desktops-texture"];
  texture.colorSpace = LinearSRGBColorSpace;
  texture.flipY = false;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;

  screenCanvas = document.createElement("canvas");
  screenCanvas.width = 1280;
  screenCanvas.height = 360;
  screenCtx = screenCanvas.getContext("2d");

  screenTexture = new CanvasTexture(screenCanvas);
  screenTexture.flipY = false;
  screenTexture.colorSpace = LinearSRGBColorSpace;
  screenTexture.minFilter = LinearFilter;
  screenTexture.magFilter = LinearFilter;
  try {
    screenTexture.anisotropy = Math.min(8, renderer.getInstance().capabilities.getMaxAnisotropy());
  } catch {
    screenTexture.anisotropy = 4;
  }
  uniforms.uScreenTexture.value = screenTexture;
  drawScreens();

  material = new ShaderMaterial({
    fragmentShader,
    vertexShader,
    uniforms: {
      uTexture: { value: texture },
      ...uniforms,
    },
  });

  mesh = new Mesh(geometry, material);
  room.group.add(mesh);

  leftMonitorMesh = desktop2;
  rightMonitorMesh = desktop1;

  rightMonitorBox = new Box3().setFromObject(desktop1);
  rightMonitorBox.hoverSound = "hover";
  rightMonitorBox.onClick = () => {
    if (sceneWeights.hero < 0.5) return;
    moveCursorRandomly();
    triggerClickRipple();
    triggerTypingBurst();
    scroll();
  };

  leftMonitorBox = new Box3().setFromObject(desktop2);
  leftMonitorBox.hoverSound = "hover";
  leftMonitorBox.onClick = () => {
    if (sceneWeights.hero < 0.5) return;
    triggerTypingBurst();
    showMessage();
    playSound("click");
  };

  raycast.boxesToCheck.push(rightMonitorBox, leftMonitorBox);
};

const moveCursorRandomly = () => {
  targetCursor.set(0.24 + Math.random() * 0.62, 0.16 + Math.random() * 0.56);
};

const triggerClickRipple = () => {
  if (rippleTween) rippleTween.kill();
  rippleTween = gsap.fromTo(uniforms.uClickRipple, { value: 1 }, { value: 0, duration: 0.55, ease: "power2.out" });
};

const triggerTypingBurst = () => {
  typingSpeedMult = 2.4;
  if (typingTween) typingTween.kill();
  typingTween = gsap.fromTo(
    uniforms.uTypingPulse,
    { value: 1 },
    {
      value: 0.35,
      duration: 2.2,
      ease: "power1.out",
      onComplete: () => {
        typingSpeedMult = 1;
      },
    },
  );
};

const startCursorInterval = () => {
  if (cursorInterval) cursorInterval.kill();

  cursorInterval = gsap.delayedCall(1.2 + Math.random() * 1.8, () => {
    startCursorInterval();
    if (sceneWeights.hero < 0.5) return;

    moveCursorRandomly();
    if (Math.random() <= 0.55) {
      gsap.delayedCall(0.35, () => {
        if (sceneWeights.hero >= 0.5) triggerClickRipple();
      });
    }
  });
};

const startScrollInterval = () => {
  if (scrollInterval) scrollInterval.kill();

  scrollInterval = gsap.delayedCall(Math.random() * 1.6 + 2.0, () => {
    startScrollInterval();

    if (sceneWeights.hero < 0.95) return;

    const idleAction = avatarAnimations.actions.get("desktop-idle");
    if (!idleAction || idleAction.weight < 0.95) return;

    const isAtLeftDesktop = avatarLeftDesktop.getIsActive();
    if (isAtLeftDesktop) return;

    scroll();
    triggerTypingBurst();

    if (Math.random() <= 0.45) {
      gsap.delayedCall(0.55, () => {
        if (sceneWeights.hero < 0.2) return;
        if (!idleAction || idleAction.weight < 0.95) return;
        scroll();
      });
    }
  });
};

const tick = (_time: number, delta: number) => {
  if (sceneWeights.hero < 0.001) return;

  const dt = Math.min(delta / 1000, 0.05);
  totalElapsed += dt;
  uniforms.uTime.value += dt;
  uniforms.uCursorPos.value.lerp(targetCursor, Math.min(1, dt * 7.5));

  // Advance live typing & smooth code scrolling
  const currentLineTokens = CODE_LINES[activeLineIdx]!;
  const maxLen = getLinePlainLength(currentLineTokens);
  typedChars += dt * 16 * typingSpeedMult;

  if (typedChars >= maxLen + 5) {
    typedChars = 0;
    activeLineIdx = (activeLineIdx + 1) % CODE_LINES.length;
    codeScrollPos = (codeScrollPos + 0.55) % CODE_LINES.length;
  } else {
    codeScrollPos = (codeScrollPos + dt * 0.22) % CODE_LINES.length;
  }

  redrawAccumulator += dt;
  if (redrawAccumulator >= 0.075) {
    redrawAccumulator = 0;
    drawScreens();
  }

  if (rightMonitorBox && rightMonitorMesh && mesh) {
    rightMonitorBox.setFromObject(rightMonitorMesh);
    rightMonitorBox.applyMatrix4(room.group.matrixWorld);
  }
  if (leftMonitorBox && leftMonitorMesh && mesh) {
    leftMonitorBox.setFromObject(leftMonitorMesh);
    leftMonitorBox.applyMatrix4(room.group.matrixWorld);
  }
};

const scroll = () => {
  const scrollDepth = Math.random() * (-0.28 - 0.28) + 0.28;

  gsap.to(uniforms.uScrollDepth, { value: scrollDepth, duration: 0.85, ease: "power2.out" });
  codeScrollPos = (codeScrollPos + 1.2) % CODE_LINES.length;

  playSound("mouseWheel");
};

const showMessage = () => {
  if (messageTween) messageTween.kill();
  messageTween = gsap.fromTo(uniforms.uMessageIntensity, { value: 1 }, { value: 0, duration: 1, delay: 2 });
};

const destroy = () => {
  gsap.ticker.remove(tick);

  if (rightMonitorBox) {
    const idx = raycast.boxesToCheck.indexOf(rightMonitorBox);
    if (idx !== -1) raycast.boxesToCheck.splice(idx, 1);
  }
  if (leftMonitorBox) {
    const idx = raycast.boxesToCheck.indexOf(leftMonitorBox);
    if (idx !== -1) raycast.boxesToCheck.splice(idx, 1);
  }

  rightMonitorBox = null;
  leftMonitorBox = null;
  rightMonitorMesh = null;
  leftMonitorMesh = null;

  screenTexture?.dispose();
  screenTexture = null;
  screenCanvas = null;
  screenCtx = null;

  material?.dispose();
  material = null;
  geometry?.dispose();
  geometry = null;
  mesh = null;
  scrollInterval?.kill();
  scrollInterval = null;
  cursorInterval?.kill();
  cursorInterval = null;
  messageTween?.kill();
  messageTween = null;
  rippleTween?.kill();
  rippleTween = null;
  typingTween?.kill();
  typingTween = null;
};

export const desktops = { init, destroy, scroll, showMessage, triggerTypingBurst };
