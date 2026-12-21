<script setup lang="ts"></script>

<template>
  <span class="logo-badge" aria-label="Max">
    <span class="logo-text">MAX<span class="logo-dot">.</span></span>
  </span>
</template>

<style scoped lang="scss">
.logo-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.logo-text {
  font-weight: 900;
  font-size: 22px;
  letter-spacing: 0.06em;
  line-height: 1;
  color: currentColor;
}

.logo-dot {
  color: #2ad0b0;
}
</style>
