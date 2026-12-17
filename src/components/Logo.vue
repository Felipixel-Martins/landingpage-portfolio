<script setup lang="ts">
const logoSrc = `${import.meta.env.BASE_URL}assets/aistudio/image_383928a3.png`;
</script>

<template>
  <span class="logo-badge">
    <img :src="logoSrc" alt="FM" class="logo-image" />
  </span>
</template>

<style scoped lang="scss">
.logo-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  background-color: transparent;
  border: none;
  box-shadow: none;
  overflow: visible;
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  user-select: none;
}
</style>