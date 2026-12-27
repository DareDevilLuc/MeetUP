<script setup lang="ts" generic="T extends string">
import type { Component } from 'vue'

defineProps<{
  label: string
  options: { value: T; label: string; icon?: Component }[]
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segmented" role="radiogroup" :aria-label="label">
    <label
      v-for="option in options"
      :key="option.value"
      :class="{ active: model === option.value }"
    >
      <input v-model="model" type="radio" :name="label" :value="option.value" />
      <component :is="option.icon" v-if="option.icon" :size="16" />
      {{ option.label }}
    </label>
  </div>
</template>

<style scoped>
.segmented {
  display: flex;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: #fff;
  color: var(--ink);
}

label {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}

label + label {
  border-left: 1px solid var(--line);
}

label:hover {
  background: var(--track);
}

label.active {
  background: var(--teal);
  color: #fff;
}

label:focus-within {
  box-shadow: inset 0 0 0 2px var(--teal);
}

label.active:focus-within {
  box-shadow:
    inset 0 0 0 2px var(--teal),
    inset 0 0 0 3px #fff;
}

input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
</style>
