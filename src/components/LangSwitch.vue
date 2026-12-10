<script setup lang="ts">
import { computed } from "vue";
import Button from "./Button.vue";
import { locale } from "../i18n/store";
import { changeLocale } from "../i18n/utils/locale";

const props = withDefaults(
  defineProps<{
    variant?: "border" | "theme";
    size?: "sm" | "md" | "lg";
    isDarkTheme?: boolean;
  }>(),
  {
    variant: "border",
    size: "sm",
    isDarkTheme: false,
  },
);

const isPortuguese = computed(() => locale.value === "pt");

const ariaLabel = computed(() =>
  isPortuguese.value ? "Mudar idioma para Inglês (EN)" : "Switch language to Portuguese (PT)",
);

const handleLangSwitch = () => {
  changeLocale(isPortuguese.value ? "en" : "pt");
};
</script>

<template>
  <Button
    :variant="props.variant"
    :size="props.size"
    :class="['lang-switch', { 'lang-switch-dark': props.isDarkTheme }]"
    :aria-label="ariaLabel"
    @click="handleLangSwitch"
    data-cursor="circle-white"
    data-sound="click"
    data-hoversound="hover"
  >
    <span class="lang-switch-label">
      <span :class="['lang-switch-option', { 'lang-switch-option-active': !isPortuguese }]">EN</span>
      <span class="lang-switch-divider" aria-hidden="true">/</span>
      <span :class="['lang-switch-option', { 'lang-switch-option-active': isPortuguese }]">PT</span>
    </span>
  </Button>
</template>

<style scoped lang="scss">
.lang-switch {
  &-dark {
    background-color: var(--color-dark-blue-500);
    color: var(--color-white-400);
    border-color: var(--color-dark-blue-500);
  }

  &-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  &-option {
    opacity: 0.45;
    transition: opacity 0.15s ease-in-out;

    &-active {
      opacity: 1;
    }
  }

  &-divider {
    opacity: 0.35;
  }
}
</style>
