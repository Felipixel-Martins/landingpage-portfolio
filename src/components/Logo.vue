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
  border-radius: 12px;
  overflow: hidden;
  background-color: #0b0b0e;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.22);
}

.logo-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.09);
  display: block;
  user-select: none;
}
</style>
