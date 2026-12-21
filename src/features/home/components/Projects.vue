<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { previews } from "../../../content/projects/previews";
import {
  getProjectLiveUrl,
  githubSyncLoading,
  syncPersonalProjectsWithGithub,
  syncProjectsWithGithub,
} from "../../../content/projects/githubSync";
import { useRouter } from "../../../composables/useRouter";
import { locale } from "../../../i18n/store";
import NotchSection from "../../../components/NotchSection.vue";
import Banner from "../../../components/Banner.vue";
import Link from "../../../components/Link.vue";
import Tag from "../../../components/Tag.vue";
import ArrowRightLong from "../../../components/icons/ArrowRightLong.vue";
import ProjectsSpiral from "../../projects/components/ProjectsSpiral.vue";
import { t } from "../../../i18n/utils/translate";
import { playSound } from "../../sounds/utils/sounds";

import type { Locale } from "../../../i18n/types";
import type { ProjectPreview } from "../../../content/types";

const router = useRouter();

type ViewMode = "spiral" | "list";
type CollectionMode = "ads" | "personal";

const adsPreviews = ref<ProjectPreview[]>([]);
const personalPreviews = ref<ProjectPreview[]>([]);
const collectionMode = ref<CollectionMode>("ads");
const viewMode = ref<ViewMode>("spiral");
const searchQuery = ref("");

const emit = defineEmits<{
  (e: "loaded", previews: ProjectPreview[]): void;
}>();

const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const loadAdsPreviews = async (forceGithubSync = false) => {
  if (!locale.value) return;
  const currentLocale = locale.value as Locale;
  const func = previews[currentLocale];
  if (!func) return;
  const module = await func();

  // Render curated ADS previews immediately, then auto-merge any new folders pushed to GitHub
  if (!adsPreviews.value.length && !forceGithubSync) {
    adsPreviews.value = module.default;
    emit("loaded", module.default);
  }

  const synced = await syncProjectsWithGithub(module.default, currentLocale, forceGithubSync);
  adsPreviews.value = synced;
  emit("loaded", synced);
};

const loadPersonalPreviews = async (forceGithubSync = false) => {
  if (!locale.value) return;
  const currentLocale = locale.value as Locale;
  const synced = await syncPersonalProjectsWithGithub(currentLocale, forceGithubSync);
  personalPreviews.value = synced;
};

const activeCollectionPreviews = computed(() =>
  collectionMode.value === "ads" ? adsPreviews.value : personalPreviews.value,
);

const displayedPreviews = computed(() => {
  const list = activeCollectionPreviews.value;
  if (collectionMode.value !== "personal") return list;

  const q = normalizeSearchText(searchQuery.value.trim());
  if (!q) return list;

  return list.filter((item) => {
    const haystack = normalizeSearchText(
      [item.title, item.slug, item.description, item.category ?? "", ...(item.tags ?? [])].join(" "),
    );
    return haystack.includes(q);
  });
});

const handleForceSync = () => {
  if (githubSyncLoading.value) return;
  playSound("click");
  if (collectionMode.value === "personal") {
    loadPersonalPreviews(true);
  } else {
    loadAdsPreviews(true);
  }
};

const setCollectionMode = (mode: CollectionMode) => {
  if (collectionMode.value === mode) return;
  playSound("click");
  collectionMode.value = mode;
  if (mode === "personal" && !personalPreviews.value.length) {
    loadPersonalPreviews(false);
  }
  nextTick(() => ScrollTrigger.refresh());
};

const setViewMode = (mode: ViewMode) => {
  if (viewMode.value === mode) return;
  playSound("click");
  viewMode.value = mode;
  nextTick(() => ScrollTrigger.refresh());
};

const clearSearch = () => {
  playSound("click");
  searchQuery.value = "";
};

const openProject = (slug: string) => {
  playSound("click");
  router.push(`/project/${slug}`);
};

watch(locale, () => {
  loadAdsPreviews(false);
  if (collectionMode.value === "personal" || personalPreviews.value.length) {
    loadPersonalPreviews(false);
  }
});

onMounted(() => loadAdsPreviews(false));
</script>

<template>
  <section class="projects">
    <NotchSection class="projects-notch-start" />
    <NotchSection class="projects-notch-end" />

    <div class="projects-header grid">
      <div class="projects-title">
        <Banner class="projects-title-banner" :copy="t('selected')" size="sm" animated />
        <h2 class="projects-title-copy">
          {{ collectionMode === "ads" ? t("projects-ads-title") : t("projects-personal-title") }}
        </h2>
        <p class="projects-title-subtitle">
          {{ collectionMode === "ads" ? t("projects-subtitle") : t("projects-personal-subtitle") }}
        </p>
      </div>

      <div class="projects-controls">
        <div class="projects-collection-switch" role="tablist" aria-label="Project collection">
          <button
            type="button"
            role="tab"
            :aria-selected="collectionMode === 'ads'"
            class="projects-collection-btn"
            :class="{ 'is-active': collectionMode === 'ads' }"
            data-cursor="circle-white"
            data-hoversound="hover"
            @click="setCollectionMode('ads')"
          >
            {{ t("projects-ads-tab") }}
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="collectionMode === 'personal'"
            class="projects-collection-btn"
            :class="{ 'is-active': collectionMode === 'personal' }"
            data-cursor="circle-white"
            data-hoversound="hover"
            @click="setCollectionMode('personal')"
          >
            {{ t("projects-personal-tab") }}
          </button>
        </div>

        <div class="projects-tools-row">
          <button
            type="button"
            class="projects-sync-btn"
            :class="{ 'is-loading': githubSyncLoading }"
            :title="t('sync-github')"
            data-cursor="circle-white"
            data-hoversound="hover"
            @click="handleForceSync"
          >
            <svg class="projects-sync-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12a9 9 0 1 1-2.64-6.36" stroke-linecap="round" />
              <polyline points="21 3 21 9 15 9" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>{{ t("sync-github") }}</span>
          </button>

          <div class="projects-mode-switch" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              :aria-selected="viewMode === 'spiral'"
              class="projects-mode-btn"
              :class="{ 'is-active': viewMode === 'spiral' }"
              data-cursor="circle-white"
              data-hoversound="hover"
              @click="setViewMode('spiral')"
            >
              {{ t("spiral") }}
            </button>
            <span class="projects-mode-dot" aria-hidden="true">•</span>
            <button
              type="button"
              role="tab"
              :aria-selected="viewMode === 'list'"
              class="projects-mode-btn"
              :class="{ 'is-active': viewMode === 'list' }"
              data-cursor="circle-white"
              data-hoversound="hover"
              @click="setViewMode('list')"
            >
              {{ t("list") }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="collectionMode === 'personal'" class="projects-search-row grid">
      <div class="projects-search-box">
        <svg class="projects-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" stroke-linecap="round" />
        </svg>
        <input
          v-model="searchQuery"
          type="text"
          class="projects-search-input"
          :placeholder="t('search-github-placeholder')"
          :aria-label="t('search-github-placeholder')"
        />
        <span class="projects-search-count">
          {{ displayedPreviews.length }} / {{ personalPreviews.length }}
        </span>
        <button
          v-if="searchQuery"
          type="button"
          class="projects-search-clear"
          :aria-label="t('search-github-clear')"
          :title="t('search-github-clear')"
          @click="clearSearch"
        >
          ✕
        </button>
      </div>
    </div>

    <div
      v-if="collectionMode === 'personal' && githubSyncLoading && !personalPreviews.length"
      class="projects-state-box"
    >
      <svg class="projects-sync-icon is-spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 12a9 9 0 1 1-2.64-6.36" stroke-linecap="round" />
        <polyline points="21 3 21 9 15 9" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <p>{{ t("loading-personal-repos") }}</p>
    </div>

    <div v-else-if="collectionMode === 'personal' && searchQuery.trim() && !displayedPreviews.length" class="projects-state-box">
      <p>{{ t("search-github-empty", { query: searchQuery }) }}</p>
      <button type="button" class="projects-sync-btn" @click="clearSearch">
        {{ t("search-github-clear") }}
      </button>
    </div>

    <div v-else-if="viewMode === 'spiral' && displayedPreviews.length" class="projects-spiral-wrapper">
      <ProjectsSpiral :previews="displayedPreviews" />
    </div>

    <div v-else-if="viewMode === 'list' && displayedPreviews.length" class="grid projects-list-grid">
      <div class="projects-list">
        <div
          v-for="(preview, idx) in displayedPreviews"
          :key="preview.slug"
          role="button"
          tabindex="0"
          :aria-label="t('switch-to-project', { project: preview.title })"
          class="projects-list-item"
          data-cursor="arrow"
          data-hoversound="hover"
          @click="openProject(preview.slug)"
          @keydown.enter="openProject(preview.slug)"
        >
          <span class="projects-list-index">{{ String(idx + 1).padStart(2, "0") }}</span>

          <div class="projects-list-thumb">
            <img :src="preview.thumbnail" :alt="preview.title" loading="lazy" />
          </div>

          <div class="projects-list-body">
            <div class="projects-list-top">
              <h3 class="projects-list-name">{{ preview.title }}</h3>
              <span v-if="preview.category" class="projects-list-category">{{ preview.category }}</span>
            </div>
            <p class="projects-list-desc">{{ preview.description }}</p>
            <div v-if="preview.tags?.length" class="projects-list-tags">
              <Tag v-for="tag in preview.tags" :key="tag" :variant="tag" />
            </div>
          </div>

          <div class="projects-list-actions">
            <Link
              :href="getProjectLiveUrl(preview.slug, preview.live)"
              external
              class="projects-list-live"
              data-cursor="arrow-external"
              data-sound="click"
              data-hoversound="hover"
              @click.stop
            >
              <span>{{ t("live-view") }}</span>
              <svg class="projects-list-live-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M7 17L17 7M9 7h8v8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </Link>
            <div class="projects-list-arrow">
              <ArrowRightLong class="projects-list-arrow-icon" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.projects {
  --color-text-400: #f4f4f5;
  --color-grayscale-400: #3f3f46;

  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  width: 100%;
  min-height: calc(var(--lvh) * 100 + var(--radius-xxl));
  padding-top: 96px;
  padding-bottom: 96px;
  background-color: #09090b;
  color: #f4f4f5;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 46px 46px;

  @include mixins.mq("md") {
    padding-top: 120px;
    padding-bottom: 120px;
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
    flex-direction: column;
    align-items: center;
    gap: var(--space-sm);

    @include mixins.mq("md") {
      grid-column: 7 / 13;
      align-items: flex-end;
    }

    @include mixins.mq("lg") {
      grid-column: 7 / 12;
    }
  }

  &-collection-switch {
    display: inline-flex;
    align-items: center;
    padding: 4px;
    border-radius: 999px;
    background-color: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.14);
    gap: 4px;
  }

  &-collection-btn {
    padding: 8px 16px;
    border-radius: 999px;
    border: none;
    background: transparent;
    color: #a1a1aa;
    font-family: "ProFontWindows", monospace;
    font-size: var(--font-size-xs);
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    white-space: nowrap;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;

    &:hover {
      color: #ffffff;
    }

    &.is-active {
      background-color: #38bdf8;
      color: #082f49;
    }
  }

  &-tools-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--space-md);

    @include mixins.mq("md") {
      justify-content: flex-end;
    }
  }

  &-search-row {
    width: 100%;
    padding-left: var(--space-outer);
    padding-right: var(--space-outer);
    margin-top: var(--space-lg);
    z-index: 3;
  }

  &-search-box {
    grid-column: 1 / 13;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    border-radius: 999px;
    background-color: rgba(24, 24, 27, 0.85);
    border: 1px solid rgba(255, 255, 255, 0.14);
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease;

    @include mixins.mq("lg") {
      grid-column: 2 / 12;
    }

    &:focus-within {
      border-color: rgba(56, 189, 248, 0.65);
      background-color: rgba(24, 24, 27, 0.96);
    }
  }

  &-search-icon {
    width: 16px;
    height: 16px;
    color: #38bdf8;
    flex-shrink: 0;
  }

  &-search-input {
    width: 100%;
    min-width: 0;
    background: transparent;
    border: none;
    outline: none;
    color: #f4f4f5;
    font-size: var(--font-size-sm);
    font-family: inherit;

    &::placeholder {
      color: #71717a;
    }
  }

  &-search-count {
    font-family: "ProFontWindows", monospace;
    font-size: var(--font-size-xs);
    color: #a1a1aa;
    white-space: nowrap;
    flex-shrink: 0;
  }

  &-search-clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 999px;
    border: none;
    background-color: rgba(255, 255, 255, 0.1);
    color: #f4f4f5;
    font-size: 12px;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: rgba(56, 189, 248, 0.35);
    }
  }

  &-state-box {
    width: min(560px, calc(100% - var(--space-outer) * 2));
    margin-top: var(--space-xxl);
    margin-bottom: var(--space-xxl);
    padding: var(--space-xl);
    border-radius: var(--radius-xl);
    background-color: rgba(24, 24, 27, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: var(--space-md);
    color: #d4d4d8;
    font-size: var(--font-size-md);
  }

  &-sync-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 14px;
    border-radius: 999px;
    background-color: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.14);
    color: #d4d4d8;
    font-family: "ProFontWindows", monospace;
    font-size: var(--font-size-xs);
    cursor: pointer;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease,
      color 0.2s ease;

    &:hover {
      border-color: rgba(56, 189, 248, 0.5);
      color: #ffffff;
      background-color: rgba(56, 189, 248, 0.1);
    }

    &.is-loading .projects-sync-icon {
      animation: spinSync 1s linear infinite;
    }
  }

  &-sync-icon {
    width: 14px;
    height: 14px;

    &.is-spinning {
      width: 24px;
      height: 24px;
      color: #38bdf8;
      animation: spinSync 1s linear infinite;
    }
  }

  @keyframes spinSync {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  &-mode-switch {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 8px 14px;
    font-family: "ProFontWindows", monospace;
    font-size: var(--font-size-md);
    letter-spacing: 0.06em;
  }

  &-mode-btn {
    background: none;
    border: none;
    padding: 4px 6px;
    cursor: pointer;
    font-family: inherit;
    font-size: inherit;
    color: #71717a;
    transition:
      color 0.2s ease,
      transform 0.2s ease;

    &:hover {
      color: #e4e4e7;
    }

    &.is-active {
      color: #ffffff;
      font-weight: 700;
    }
  }

  &-mode-dot {
    color: #ffffff;
    opacity: 0.85;
    font-size: 12px;
  }

  &-spiral-wrapper {
    width: 100%;
    margin-top: var(--space-sm);
  }

  &-list-grid {
    width: 100%;
    padding-left: var(--space-outer);
    padding-right: var(--space-outer);
    margin-top: var(--space-xl);
  }

  &-list {
    grid-column: 1 / 13;
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);

    @include mixins.mq("lg") {
      grid-column: 2 / 12;
    }

    &-item {
      display: grid;
      grid-template-columns: 36px 1fr auto;
      align-items: center;
      gap: var(--space-md);
      padding: var(--space-md);
      border-radius: var(--radius-xl);
      background-color: rgba(24, 24, 27, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.08);
      cursor: pointer;
      transition:
        background-color 0.2s ease,
        border-color 0.2s ease,
        transform 0.2s ease;

      @include mixins.mq("md") {
        grid-template-columns: 44px 168px 1fr auto;
        gap: var(--space-lg);
        padding: var(--space-md) var(--space-lg);
      }

      &:hover {
        background-color: rgba(39, 39, 42, 0.85);
        border-color: rgba(56, 189, 248, 0.45);
        transform: translateX(4px);

        .projects-list-arrow-icon {
          transform: translateX(4px);
          --icon-color: #38bdf8;
        }
      }
    }

    &-index {
      font-family: "ProFontWindows", monospace;
      font-size: var(--font-size-md);
      font-weight: 700;
      color: #38bdf8;
    }

    &-thumb {
      display: none;
      width: 168px;
      aspect-ratio: 16 / 9;
      border-radius: var(--radius-md);
      overflow: hidden;
      background-color: #18181b;
      border: 1px solid rgba(255, 255, 255, 0.08);

      @include mixins.mq("md") {
        display: block;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    &-body {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }

    &-top {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: var(--space-sm);
    }

    &-name {
      font-size: var(--font-size-title-xs);
      font-weight: 700;
      color: #ffffff;
    }

    &-category {
      font-family: "ProFontWindows", monospace;
      font-size: var(--font-size-xs);
      color: #71717a;
      text-transform: uppercase;
    }

    &-desc {
      font-size: var(--font-size-sm);
      color: #a1a1aa;
    }

    &-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding-top: 2px;
    }

    &-actions {
      display: flex;
      align-items: center;
      gap: var(--space-md);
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

    &-arrow {
      display: flex;
      align-items: center;
      justify-content: center;

      &-icon {
        width: 22px;
        --icon-color: #a1a1aa;
        transition: transform 0.2s ease;
      }
    }
  }

  &-notch {
    &-start {
      position: absolute;
      top: 0;
      left: 0;
      transform: translateY(-100%);
      color: #09090b;
      --icon-color: #09090b;
    }

    &-end {
      position: absolute;
      bottom: 0;
      left: 0;
      color: var(--color-beige-600);
      --icon-color: var(--color-beige-600);
    }
  }
}
</style>
