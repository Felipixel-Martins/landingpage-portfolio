<script setup lang="ts">
import { projectId, projectVisible, recentProjectId } from "../../../composables/useRouteObserver";
import { isTransitioning } from "../../../composables/useProjectTransition";
import { ref, watch, computed } from "vue";
import { projectIds, projectModules } from "../../../content/projects";
import { fetchDynamicProjectContent } from "../../../content/projects/githubSync";
import ProjectContent from "./ProjectContent.vue";
import Footer from "../../../components/Footer.vue";
import { locale } from "../../../i18n/store";
import { lenis } from "../../../composables/useScroll";

import type { Locale } from "../../../i18n/types";
import type { ProjectContent as ProjectContentType } from "../../../content/types";

const loading = ref(true);
const content = ref<ProjectContentType | null>(null);
const error = ref<Error | null>(null);

const themeClass = computed(() => {
  if (!recentProjectId.value) return null;
  return projectIds.includes(recentProjectId.value) ? `project-${recentProjectId.value}` : "project-dynamic";
});

const fetchProject = async (project: string | undefined) => {
  if (!project) return;
  loading.value = true;
  try {
    const currentLocale = locale.value as Locale;
    const staticModule = projectModules[currentLocale]?.[project];
    if (staticModule?.default) {
      content.value = staticModule.default;
    } else {
      const dynamicContent = await fetchDynamicProjectContent(project, currentLocale);
      if (!dynamicContent) throw new Error(`Project ${project} not found`);
      content.value = dynamicContent;
    }
  } catch (err) {
    error.value = err instanceof Error ? err : new Error(`Failed to fetch project ${project}`);
  } finally {
    loading.value = false;
  }
};

watch(
  [recentProjectId, locale],
  () => {
    if (recentProjectId.value) {
      fetchProject(recentProjectId.value);
    }
  },
  { immediate: true },
);

watch(
  [projectId, isTransitioning, locale],
  () => {
    if (!projectId.value || isTransitioning.value) return;
    lenis.value?.scrollTo(0, { immediate: true });
  },
  { immediate: true },
);
</script>

<template>
  <div
    ref="projectRef"
    :class="[
      'project',
      themeClass,
      isTransitioning && `project-transitioning`,
      projectVisible && `project-visible`,
    ]"
  >
    <div :class="['project-content-wrapper', projectVisible && `project-content-wrapper-visible`]">
      <ProjectContent
        v-if="content && recentProjectId && projectVisible"
        :content="content"
        :projectId="recentProjectId"
      />
      <Footer :class="['project-footer', themeClass]"></Footer>
    </div>
  </div>
</template>

<style scoped lang="scss">
.project {
  min-height: calc(var(--lvh) * 100);
  background-color: var(--color-background-300);
  max-width: calc(var(--lvw) * 100);
  overflow: hidden;

  &-content-wrapper {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    width: 100%;
    opacity: 0;
    transition: opacity 0.4s ease-out;

    &-visible {
      opacity: 1;
    }
  }

  &-footer {
    position: relative;
    margin-top: auto;
    color: var(--color-text-400);
  }

  ::selection {
    background: var(--color-accent-400);
    color: var(--color-accent-text-400);
    text-shadow: none;
  }

  ::-moz-selection {
    background: var(--color-accent-400);
    color: var(--color-accent-text-400);
    text-shadow: none;
  }
}
</style>
