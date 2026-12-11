<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import {
  CanvasTexture,
  Color,
  DoubleSide,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";
import { useRouter } from "../../../composables/useRouter";
import { t } from "../../../i18n/utils/translate";
import { playSound } from "../../sounds/utils/sounds";
import { getProjectLiveUrl } from "../../../content/projects/githubSync";
import Link from "../../../components/Link.vue";
import Tag from "../../../components/Tag.vue";
import ArrowRightLong from "../../../components/icons/ArrowRightLong.vue";
import type { ProjectPreview } from "../../../content/types";

const props = defineProps<{
  previews: ProjectPreview[];
}>();

const router = useRouter();
const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);
const hoveredIndex = ref<number | null>(null);
const frontIndex = ref<number>(0);
const isDragging = ref(false);

const activeIndex = computed(() => {
  if (hoveredIndex.value !== null) return hoveredIndex.value;
  return frontIndex.value;
});

const activeProject = computed(() => {
  if (!props.previews.length) return null;
  return props.previews[activeIndex.value % props.previews.length] ?? null;
});

const activeProjectLiveUrl = computed(() => {
  if (!activeProject.value) return "";
  return getProjectLiveUrl(activeProject.value.slug, activeProject.value.live);
});

const activeNumberLabel = computed(() => {
  if (!props.previews.length) return "01 / 10";
  const idx = (activeIndex.value % props.previews.length) + 1;
  const total = props.previews.length;
  return `${String(idx).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
});

const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float uBendRadius;
  uniform float uHover;
  varying vec2 vUv;
  varying float vWorldY;
  varying float vViewZ;

  void main() {
    vUv = uv;
    vec3 transformed = position;

    // Gentle hover lift along local +Z
    transformed.z += uHover * 0.18;

    // Smooth cylindrical bend matching curved cascading cards
    float angle = transformed.x / uBendRadius;
    transformed.x = uBendRadius * sin(angle);
    transformed.z -= uBendRadius * (1.0 - cos(angle)) * 0.72;

    vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
    vWorldY = worldPosition.y;
    vec4 mvPosition = viewMatrix * worldPosition;
    vViewZ = mvPosition.z;

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uCardAspect;
  uniform float uImageAspect;
  uniform float uHover;
  uniform float uAlphaScale;
  varying vec2 vUv;
  varying float vWorldY;
  varying float vViewZ;

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    // Rounded rectangle mask in [-0.5, 0.5] aspect-corrected space
    vec2 centered = (vUv - 0.5) * vec2(uCardAspect, 1.0);
    vec2 halfSize = vec2(uCardAspect * 0.5, 0.5);
    float d = sdRoundBox(centered, halfSize - 0.008, 0.055);
    float edgeAlpha = 1.0 - smoothstep(-0.006, 0.006, d);
    if (edgeAlpha < 0.01) discard;

    // Object-cover UV correction so thumbnails never stretch
    vec2 coverUv = vUv;
    if (uImageAspect > uCardAspect) {
      float scale = uCardAspect / uImageAspect;
      coverUv.x = (vUv.x - 0.5) * scale + 0.5;
    } else {
      float scale = uImageAspect / uCardAspect;
      coverUv.y = (vUv.y - 0.5) * scale + 0.5;
    }

    vec4 tex = texture2D(uTexture, clamp(coverUv, 0.0, 1.0));

    // Depth dimming: cards closer to front are luminous; back cards fade softly into background
    float depthFactor = smoothstep(-16.2, -8.0, vViewZ);
    float brightness = mix(0.45, 1.0, depthFactor) + uHover * 0.12;
    vec3 col = tex.rgb * brightness;

    // Crisp rim highlight on hover / foreground edge
    float border = smoothstep(-0.022, -0.005, d) * (1.0 - smoothstep(-0.005, 0.004, d));
    vec3 rimCol = mix(vec3(0.32, 0.34, 0.42), vec3(0.45, 0.85, 1.0), uHover);
    col = mix(col, rimCol, border * (0.45 + 0.55 * uHover));

    // Vertical fade at extreme top/bottom of spiral so wrap-around is invisible
    float yFade = 1.0 - smoothstep(4.2, 6.0, abs(vWorldY));
    float finalAlpha = edgeAlpha * yFade * mix(0.50, 1.0, depthFactor) * uAlphaScale;

    gl_FragColor = vec4(col, finalAlpha);
  }
`;

interface CardSlot {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  slotIndex: number;
  projectIndex: number;
  hoverAmount: number;
}

const MIN_HELIX_SLOTS = 12;
const CARD_WIDTH = 3.15;
const CARD_HEIGHT = 1.95;
const CARD_ASPECT = CARD_WIDTH / CARD_HEIGHT;
const TOTAL_HEIGHT = 11.8;
const HELIX_TURNS = 2.0;

let glRenderer: WebGLRenderer | null = null;
let scene: Scene | null = null;
let camera: PerspectiveCamera | null = null;
let sharedGeometry: PlaneGeometry | null = null;
let intersectionObserver: IntersectionObserver | null = null;
let resizeObserver: ResizeObserver | null = null;
let rafId: number | null = null;

const cards: CardSlot[] = [];
const textures: Texture[] = [];
const raycaster = new Raycaster();
const pointerNdc = new Vector2(-99, -99);

let isVisible = false;
let scrollPhase = 0;
let dragAngleOffset = 0;
let dragVelocity = 0;
let lastFrameTime = 0;
let elapsed = 0;
let cascadeSpeedMultiplier = 1;
let pointerActive = false;
let pointerDownPos = { x: 0, y: 0 };
let pointerLastX = 0;
let dragDistance = 0;

const createTitleFallbackTexture = (title: string): CanvasTexture => {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(1, "#1e293b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 32px Urbanist, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title.slice(0, 28), canvas.width / 2, canvas.height / 2);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
};

const buildCards = () => {
  if (!scene || !props.previews.length) return;

  frontIndex.value = 0;
  hoveredIndex.value = null;
  scrollPhase = 0;
  dragAngleOffset = 0;
  dragVelocity = 0;

  // Clear previous cards if previews reload on language switch, collection switch, or GitHub sync
  for (const card of cards) {
    scene.remove(card.mesh);
    card.mesh.material.dispose();
  }
  cards.length = 0;
  for (const tex of textures) tex.dispose();
  textures.length = 0;

  if (!sharedGeometry) {
    sharedGeometry = new PlaneGeometry(CARD_WIDTH, CARD_HEIGHT, 24, 10);
  }

  const maxAniso = glRenderer ? Math.min(8, glRenderer.capabilities.getMaxAnisotropy()) : 4;
  const loader = new TextureLoader();
  loader.setCrossOrigin("anonymous");

  const projectTextures: { tex: Texture; aspect: number }[] = props.previews.map((preview, idx) => {
    const entry = { tex: null as unknown as Texture, aspect: CARD_ASPECT };
    const tex = loader.load(
      preview.thumbnail,
      (loaded) => {
        const img = loaded.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) {
          entry.aspect = img.width / img.height;
          for (const c of cards) {
            if (c.projectIndex === idx) {
              c.mesh.material.uniforms.uImageAspect!.value = entry.aspect;
            }
          }
        }
      },
      undefined,
      () => {
        const fallbackTex = createTitleFallbackTexture(preview.title);
        textures.push(fallbackTex);
        for (const c of cards) {
          if (c.projectIndex === idx) {
            c.mesh.material.uniforms.uTexture!.value = fallbackTex;
            c.mesh.material.uniforms.uImageAspect!.value = CARD_ASPECT;
          }
        }
      },
    );
    tex.colorSpace = SRGBColorSpace;
    tex.minFilter = LinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = maxAniso;
    entry.tex = tex;
    textures.push(tex);
    return entry;
  });

  const slotCount = Math.max(MIN_HELIX_SLOTS, props.previews.length);

  for (let i = 0; i < slotCount; i++) {
    const projectIndex = i % props.previews.length;
    const texEntry = projectTextures[projectIndex]!;

    const material = new ShaderMaterial({
      vertexShader: CARD_VERTEX_SHADER,
      fragmentShader: CARD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
      side: DoubleSide,
      uniforms: {
        uTexture: { value: texEntry.tex },
        uCardAspect: { value: CARD_ASPECT },
        uImageAspect: { value: texEntry.aspect },
        uBendRadius: { value: 3.65 },
        uHover: { value: 0 },
        uAlphaScale: { value: 1 },
      },
    });

    const mesh = new Mesh(sharedGeometry, material);
    scene.add(mesh);

    cards.push({
      mesh,
      slotIndex: i,
      projectIndex,
      hoverAmount: 0,
    });
  }
};

const updateSize = () => {
  const container = containerRef.value;
  if (!container || !glRenderer || !camera) return;

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);
  const aspect = width / height;

  camera.aspect = aspect;
  camera.position.z = aspect < 0.85 ? 15.6 : aspect < 1.25 ? 13.0 : 11.8;
  camera.updateProjectionMatrix();

  glRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  glRenderer.setSize(width, height, false);
};

const updateCardsTransform = (dt: number) => {
  if (!camera || !cards.length) return;

  const targetSpeed = hoveredIndex.value !== null || pointerActive ? 0.14 : 1.0;
  cascadeSpeedMultiplier += (targetSpeed - cascadeSpeedMultiplier) * Math.min(1, dt * 6);

  // Slower, calm automatic cascade
  scrollPhase = (scrollPhase + dt * 0.017 * cascadeSpeedMultiplier) % 1;

  // Apply inertial drag if user spun the spiral
  if (!pointerActive && Math.abs(dragVelocity) > 0.0001) {
    dragAngleOffset += dragVelocity * dt;
    dragVelocity *= Math.pow(0.08, dt);
  }

  let bestFrontScore = -Infinity;
  let bestFrontProject = 0;

  const radius = camera.aspect < 0.85 ? 2.95 : 3.85;
  const totalSlots = Math.max(1, cards.length);

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i]!;
    const p = ((card.slotIndex / totalSlots + scrollPhase) % 1 + 1) % 1;

    const y = (0.5 - p) * TOTAL_HEIGHT + Math.sin(elapsed * 0.95 + card.slotIndex * 0.85) * 0.08;
    const theta = p * Math.PI * 2 * HELIX_TURNS + dragAngleOffset;

    const x = Math.sin(theta) * radius;
    const z = Math.cos(theta) * radius;

    card.mesh.position.set(x, y, z);
    card.mesh.rotation.set(0, theta, -0.045);

    const isCardHovered = hoveredIndex.value !== null && card.projectIndex === hoveredIndex.value;
    const targetHover = isCardHovered ? 1 : 0;
    card.hoverAmount += (targetHover - card.hoverAmount) * Math.min(1, dt * 10);
    card.mesh.material.uniforms.uHover!.value = card.hoverAmount;

    const scale = 1 + card.hoverAmount * 0.075;
    card.mesh.scale.set(scale, scale, 1);

    // Track frontmost visible card close to center
    const centerBias = 1 - Math.min(1, Math.abs(y) / 4.2);
    const frontScore = z + centerBias * 1.4;
    if (frontScore > bestFrontScore) {
      bestFrontScore = frontScore;
      bestFrontProject = card.projectIndex;
    }
  }

  frontIndex.value = bestFrontProject;
};

const performHoverRaycast = () => {
  if (!camera || !cards.length || pointerNdc.x < -1.5) {
    hoveredIndex.value = null;
    return;
  }

  raycaster.setFromCamera(pointerNdc, camera);
  const intersects = raycaster.intersectObjects(
    cards.map((c) => c.mesh),
    false,
  );

  const firstHit = intersects[0]?.object;
  if (!firstHit) {
    hoveredIndex.value = null;
    return;
  }

  const matched = cards.find((c) => c.mesh === firstHit);
  if (matched && Math.abs(matched.mesh.position.y) < 4.5) {
    hoveredIndex.value = matched.projectIndex;
  } else {
    hoveredIndex.value = null;
  }
};

const animate = (now: number) => {
  if (!isVisible) {
    rafId = null;
    return;
  }

  const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0.016;
  lastFrameTime = now;
  elapsed += dt;

  updateCardsTransform(dt);
  performHoverRaycast();

  if (glRenderer && scene && camera) {
    glRenderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);
};

const startLoop = () => {
  if (rafId === null && isVisible) {
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }
};

const stopLoop = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
};

const updatePointerNdc = (clientX: number, clientY: number) => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
};

const handlePointerDown = (e: PointerEvent) => {
  pointerActive = true;
  isDragging.value = false;
  dragDistance = 0;
  pointerDownPos = { x: e.clientX, y: e.clientY };
  pointerLastX = e.clientX;
  updatePointerNdc(e.clientX, e.clientY);
};

const handlePointerMove = (e: PointerEvent) => {
  updatePointerNdc(e.clientX, e.clientY);
  if (!pointerActive) return;

  const dx = e.clientX - pointerLastX;
  pointerLastX = e.clientX;
  dragDistance = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);

  if (dragDistance > 5) {
    isDragging.value = true;
    const deltaAngle = dx * 0.0055;
    dragAngleOffset += deltaAngle;
    dragVelocity = deltaAngle * 24;
  }
};

const handlePointerUp = () => {
  pointerActive = false;
  isDragging.value = false;
};

const handlePointerLeave = () => {
  pointerActive = false;
  isDragging.value = false;
  pointerNdc.set(-99, -99);
  hoveredIndex.value = null;
};

const openProject = (preview: ProjectPreview | null) => {
  if (!preview) return;
  playSound("click");
  router.push(`/project/${preview.slug}`);
};

const handleCanvasClick = (e: MouseEvent) => {
  if (dragDistance >= 8) return;
  updatePointerNdc(e.clientX, e.clientY);
  performHoverRaycast();

  if (hoveredIndex.value !== null) {
    const target = props.previews[hoveredIndex.value % props.previews.length] ?? null;
    openProject(target);
  }
};

onMounted(() => {
  const container = containerRef.value;
  const canvas = canvasRef.value;
  if (!container || !canvas) return;

  scene = new Scene();
  scene.background = null;

  camera = new PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 0.15, 11.4);
  camera.lookAt(0, -0.05, 0);

  glRenderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  glRenderer.setClearColor(new Color(0x09090b), 0);

  buildCards();
  updateSize();

  resizeObserver = new ResizeObserver(updateSize);
  resizeObserver.observe(container);

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? false;
      if (isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    { threshold: 0.05 },
  );
  intersectionObserver.observe(container);
});

watch(
  () => props.previews.map((p) => `${p.slug}:${p.thumbnail}`).join("|"),
  () => {
    buildCards();
  },
);

onUnmounted(() => {
  stopLoop();
  intersectionObserver?.disconnect();
  intersectionObserver = null;
  resizeObserver?.disconnect();
  resizeObserver = null;

  for (const card of cards) {
    scene?.remove(card.mesh);
    card.mesh.material.dispose();
  }
  cards.length = 0;

  sharedGeometry?.dispose();
  sharedGeometry = null;

  for (const tex of textures) tex.dispose();
  textures.length = 0;

  glRenderer?.dispose();
  glRenderer = null;
  scene = null;
  camera = null;
});
</script>

<template>
  <div class="spiral-stage" ref="containerRef">
    <canvas
      ref="canvasRef"
      class="spiral-canvas"
      :class="{
        'spiral-canvas-hovering': hoveredIndex !== null,
        'spiral-canvas-dragging': isDragging,
      }"
      @pointerdown="handlePointerDown"
      @pointermove="handlePointerMove"
      @pointerup="handlePointerUp"
      @pointerleave="handlePointerLeave"
      @click="handleCanvasClick"
    ></canvas>

    <div
      v-if="activeProject"
      class="spiral-hud"
      role="button"
      tabindex="0"
      data-cursor="arrow"
      data-hoversound="hover"
      @click="openProject(activeProject)"
      @keydown.enter="openProject(activeProject)"
    >
      <div class="spiral-hud-meta">
        <span class="spiral-hud-index">{{ activeNumberLabel }}</span>
        <span v-if="activeProject.category" class="spiral-hud-category">{{ activeProject.category }}</span>
      </div>
      <div class="spiral-hud-main">
        <div class="spiral-hud-copy">
          <h3 class="spiral-hud-title">{{ activeProject.title }}</h3>
          <p class="spiral-hud-description">{{ activeProject.description }}</p>
        </div>
        <div class="spiral-hud-actions">
          <Link
            v-if="activeProjectLiveUrl"
            :href="activeProjectLiveUrl"
            external
            class="spiral-hud-live"
            data-cursor="arrow-external"
            data-sound="click"
            data-hoversound="hover"
            @click.stop
          >
            <span>{{ t("live-view") }}</span>
            <svg class="spiral-hud-live-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M7 17L17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Link>
          <div class="spiral-hud-action">
            <span class="spiral-hud-action-label">{{ t("click-to-explore") }}</span>
            <ArrowRightLong class="spiral-hud-action-arrow" />
          </div>
        </div>
      </div>
      <div v-if="activeProject.tags?.length" class="spiral-hud-tags">
        <Tag v-for="tag in activeProject.tags" :key="tag" :variant="tag" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.spiral-stage {
  position: relative;
  width: 100%;
  height: clamp(580px, 80vh, 820px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  overflow: hidden;
  user-select: none;
}

.spiral-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  cursor: grab;
  touch-action: pan-y;

  &-hovering {
    cursor: pointer;
  }

  &-dragging {
    cursor: grabbing;
  }
}

.spiral-hud {
  position: relative;
  z-index: 2;
  width: min(640px, calc(100% - var(--space-outer) * 2));
  margin-bottom: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border-radius: var(--radius-xl);
  background-color: rgba(14, 14, 18, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    transform 0.2s ease,
    background-color 0.2s ease;

  &:hover {
    border-color: rgba(56, 189, 248, 0.55);
    background-color: rgba(18, 18, 24, 0.96);
    transform: translateY(-2px);
  }

  &-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: "ProFontWindows", monospace;
    font-size: var(--font-size-xs);
    color: rgba(255, 255, 255, 0.55);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  &-index {
    color: #38bdf8;
    font-weight: 700;
  }

  &-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-md);
  }

  &-copy {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &-title {
    font-size: var(--font-size-title-xs);
    font-weight: 800;
    color: #ffffff;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    @include mixins.mq("md") {
      font-size: var(--font-size-title-sm);
    }
  }

  &-description {
    font-size: var(--font-size-sm);
    color: rgba(255, 255, 255, 0.68);
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &-live {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    border-radius: 999px;
    background-color: #38bdf8;
    border: 1px solid #7dd3fc;
    color: #082f49;
    font-size: var(--font-size-xs);
    font-weight: 800;
    white-space: nowrap;
    transition:
      background-color 0.2s ease,
      transform 0.2s ease;

    &:hover {
      background-color: #7dd3fc;
      transform: translateY(-1px);
    }

    &-icon {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
    }
  }

  &-action {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    padding: 8px 14px;
    border-radius: 999px;
    background-color: rgba(56, 189, 248, 0.14);
    border: 1px solid rgba(56, 189, 248, 0.35);
    color: #7dd3fc;
    font-size: var(--font-size-xs);
    font-weight: 700;

    &-label {
      display: none;

      @include mixins.mq("sm") {
        display: inline;
      }
    }

    &-arrow {
      width: 16px;
      --icon-color: #7dd3fc;
    }
  }

  &-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-top: 4px;
  }
}
</style>
