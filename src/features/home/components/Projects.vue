<script setup lang="ts">
/*
 * Projects: Maxwell's spin portfolio (public/spin), embedded after the 3D room intro.
 * The spin holds About, Tech Stack, 16 projects, Education and Contact as glass cards on a
 * spiral. Inside the page: drag sideways, swipe, arrow keys or the chips below spin it;
 * the vertical mouse wheel keeps scrolling this page. "Full screen" opens it on its own.
 */
import { onMounted, ref } from "vue";
import NotchSection from "../../../components/NotchSection.vue";
import Banner from "../../../components/Banner.vue";
import { t } from "../../../i18n/utils/translate";
import { playSound } from "../../sounds/utils/sounds";

const emit = defineEmits<{ (e: "loaded", previews: unknown[]): void }>();

const base = import.meta.env.BASE_URL;
const spinUrl = `${base}spin/index.html`;
const frameRef = ref<HTMLIFrameElement | null>(null);
const ready = ref(false);

const chips = [
  { key: "about", label: "About me" },
  { key: "stack", label: "Tech stack" },
  { key: "work", label: "Projects" },
  { key: "education", label: "Education" },
  { key: "contact", label: "Contact" },
] as const;

const goTo = (cat: string) => {
  playSound("click");
  frameRef.value?.contentWindow?.postMessage({ type: "spin-go", cat }, "*");
};

// Home waits for this event before it starts the scroll animations
onMounted(() => emit("loaded", []));
</script>

<template>
  <section class="projects">
    <NotchSection class="projects-notch-start" />
    <NotchSection class="projects-notch-end" />

    <div class="projects-header grid">
      <div class="projects-title">
        <Banner class="projects-title-banner" :copy="t('selected')" size="sm" animated />
        <h2 class="projects-title-copy">{{ t("projects") }}</h2>
        <p class="projects-title-subtitle">{{ t("projects-subtitle") }}</p>
      </div>
      <div class="projects-controls">
        <div class="projects-chips" role="group" aria-label="Jump to a part of the spin">
          <button
            v-for="c in chips"
            :key="c.key"
            type="button"
            class="projects-chip"
            data-cursor="circle-white"
            data-hoversound="hover"
            @click="goTo(c.key)"
          >
            {{ c.label }}
          </button>
        </div>
        <a class="projects-full" :href="spinUrl" data-cursor="circle-white" data-hoversound="hover">Full screen ↗</a>
      </div>
    </div>

    <div class="projects-spin" :class="{ 'is-ready': ready }">
      <iframe
        ref="frameRef"
        :src="`${spinUrl}?embed`"
        title="Maxwell's portfolio in 3D: drag sideways or use the arrow keys to spin through it"
        loading="lazy"
        allow="fullscreen; clipboard-write"
        @load="ready = true"
      ></iframe>
      <p class="projects-spin-hint">Drag sideways · ← → · click the front card</p>
    </div>
  </section>
</template>

<style scoped lang="scss">
.projects {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  width: 100%;
  min-height: calc(var(--lvh) * 100 + var(--radius-xxl));
  padding-top: 96px;
  padding-bottom: 64px;
  background-color: #03070a;
  color: #f4f4f5;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 46px 46px;

  @include mixins.mq("md") {
    padding-top: 120px;
  }

  &-header {
    width: 100%;
    padding-left: var(--space-outer);
    padding-right: var(--space-outer);
    row-gap: var(--space-lg);
    align-items: end;
    z-index: 3;
  }

  &-title {
    position: relative;
    padding-top: var(--space-md);
    grid-column: 1 / 13;

    @include mixins.mq("md") {
      grid-column: 1 / 7;
    }
    @include mixins.mq("lg") {
      grid-column: 2 / 7;
    }

    &-copy {
      font-weight: 900;
      letter-spacing: 0.02em;
      color: #ffffff;
      font-size: var(--font-size-title-md);

      @include mixins.mq("sm") {
        font-size: var(--font-size-title-lg);
      }
      @include mixins.mq("xl") {
        font-size: var(--font-size-title-xl);
      }
    }

    &-subtitle {
      margin-top: var(--space-xs);
      font-size: var(--font-size-sm);
      color: #a1a1aa;
      max-width: 520px;

      @include mixins.mq("md") {
        font-size: var(--font-size-md);
      }
    }

    &-banner {
      position: absolute;
      top: 0;
      left: -8px;
      transform: translate(0, -20%) rotate(-4deg);

      @include mixins.mq("lg") {
        left: -16px;
        transform: translate(0, -20%) rotate(-6deg);
      }
    }
  }

  &-controls {
    grid-column: 1 / 13;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-sm);

    @include mixins.mq("md") {
      grid-column: 7 / 13;
      justify-content: flex-end;
    }
    @include mixins.mq("lg") {
      grid-column: 7 / 12;
    }
  }

  &-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &-chip,
  &-full {
    padding: 10px 16px;
    border-radius: 999px;
    border: 1px solid rgba(150, 200, 195, 0.38);
    background: rgba(4, 10, 12, 0.7);
    color: #e8f0f0;
    font-size: 13px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    text-decoration: none;
    transition: background 0.2s, color 0.2s, box-shadow 0.2s;

    &:hover {
      background: #5fe0d0;
      color: #031012;
      box-shadow: 0 0 18px rgba(95, 224, 208, 0.5);
    }
  }

  &-full {
    background: linear-gradient(120deg, rgba(42, 208, 176, 0.9), rgba(122, 79, 240, 0.9));
    border-color: transparent;
    color: #031012;
    font-weight: 700;
  }

  &-spin {
    position: relative;
    width: 100%;
    height: calc(var(--lvh) * 92);
    min-height: 560px;
    margin-top: var(--space-xl);

    iframe {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      border: 0;
      opacity: 0;
      transition: opacity 1s ease;
    }

    &.is-ready iframe {
      opacity: 1;
    }

    &::before {
      content: "LOADING 3D…";
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font-size: 13px;
      letter-spacing: 0.3em;
      color: #6b7a7d;
    }

    &-hint {
      position: absolute;
      left: 50%;
      bottom: -34px;
      transform: translateX(-50%);
      font-size: 12px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #6b7a7d;
      white-space: nowrap;
    }
  }
}
</style>
