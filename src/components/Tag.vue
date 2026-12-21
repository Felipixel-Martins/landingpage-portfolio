<script setup lang="ts">
import { computed } from "vue";
import { tagLabels, type TagVariant } from "./tagVariants";

const props = defineProps<{
  variant: TagVariant;
}>();

const classes = computed(() => ["tag", `tag-variant-${props.variant}`]);
</script>

<template>
  <div :class="classes">
    <p class="tag-copy">{{ tagLabels[props.variant] }}</p>
  </div>
</template>

<style scoped lang="scss">
.tag {
  border-radius: var(--radius-md);
  padding: calc(var(--space-xxs) - var(--stroke-md)) calc(var(--space-sm  ) - var(--stroke-md));
  border: var(--stroke-md) solid transparent;

  &-copy {
    font-size: var(--font-size-xs);
    font-weight: 700;
  }

  &-variant {
    &-react-native {
      background-color: #61dafb;
      color: #0f2e36;
    }

    &-mongodb {
      background-color: #47a248;
      color: white;
    }

    &-java {
      background-color: #b07219;
      color: white;
    }

    &-lua {
      background-color: #3d3dff;
      color: white;
    }

    &-docker {
      background-color: #2496ed;
      color: white;
    }

    &-supabase {
      background-color: #3ecf8e;
      color: #0b2b1c;
    }

    &-capacitor {
      background-color: #119eff;
      color: white;
    }

    &-express {
      background-color: #303030;
      color: white;
    }

    &-gsap {
      background-color: #88ce02;
      color: #1c2a00;
    }

    &-unity {
      background-color: #222c37;
      color: white;
    }

    &-prisma {
      background-color: #2d3748;
      color: white;
    }

    &-three {
      background-color: #ed9c55;
      color: #492708;
    }

    &-react {
      background-color: #61dafb;
      color: #0f2e36;
    }

    &-websockets {
      background-color: #2674a4;
      color: white;
    }

    &-redis {
      background-color: #ce4036;
      color: white;
    }

    &-html {
      background-color: #e34f26;
      color: white;
    }

    &-css {
      background-color: #264de4;
      color: white;
    }

    &-javascript {
      background-color: #ffdf4f;
      color: #362d03;
    }

    &-typescript {
      background-color: #3178c6;
      color: white;
    }

    &-node {
      background-color: #237d23;
      color: white;
    }

    &-next {
      background-color: white;
      color: black;
    }

    &-kubernetes {
      background-color: #326ce5;
      color: white;
    }

    &-postgresql {
      background-color: #2f6c92;
      color: white;
    }

    &-ogl {
      background-color: #0e5495;
      color: white;
    }

    &-glsl {
      background-color: #95630e;
      color: white;
    }

    &-php {
      background-color: #777bb4;
      color: white;
    }

    &-mysql {
      background-color: #00758f;
      color: white;
    }

    &-bootstrap {
      background-color: #7952b3;
      color: white;
    }

    &-figma {
      background-color: #a259ff;
      color: white;
    }

    &-git {
      background-color: #f05032;
      color: white;
    }

    &-flutter {
      background-color: #02569b;
      color: white;
    }

    &-dart {
      background-color: #0175c2;
      color: white;
    }

    &-firebase {
      background-color: #f59e0b;
      color: #1f1603;
    }

    &-tailwind {
      background-color: #06b6d4;
      color: #042f2e;
    }

    &-vue {
      background-color: #42b883;
      color: #052e16;
    }

    &-python {
      background-color: #3776ab;
      color: #ffffff;
    }

    &-vite {
      background-color: #8b5cf6;
      color: #ffffff;
    }
  }
}
</style>
