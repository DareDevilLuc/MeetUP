<script setup lang="ts">
withDefaults(defineProps<{ label: string | number; color?: string; size?: number }>(), {
  color: 'var(--teal)',
  size: 36,
})
</script>

<template>
  <span
    class="avatar"
    :style="{
      background: color,
      width: `${size}px`,
      height: `${size}px`,
      fontSize: `${size * 0.4}px`,
    }"
  >
    {{ label }}
  </span>
</template>

<style scoped>
.avatar {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  border-radius: 50%;
  color: #fff;
  font-weight: 700;
}
</style>
