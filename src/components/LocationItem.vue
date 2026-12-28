<script setup lang="ts">
import { ref, watch } from 'vue'
import { MapPin, X } from '@lucide/vue'
import { useMapStore } from '@/stores/mapStore'
import type { Location } from '@/types/Location'
import { modeLabels, modes } from '@/utils/travel'
import SegmentedControl from './SegmentedControl.vue'

const props = defineProps<{ location: Location }>()

const mapStore = useMapStore()
const minutes = ref(props.location.travelbudget)

// keeps the slider right when "Add 5 minutes" changes everyone's time
watch(() => props.location.travelbudget, (value) => (minutes.value = value))

</script>

<template>
  <div class="location-item">
    <MapPin class="pin" :size="26" :fill="location.color" color="#fff" :stroke-width="1.5" />

    <div class="content">
      <div class="top-row">
        <input
          type="text"
          class="name-input"
          aria-label="Friend's name"
          :value="location.name"
          @change="mapStore.renameLocation(location.id, ($event.target as HTMLInputElement).value)"
        />
        <button
          type="button"
          class="remove-button"
          :aria-label="`Remove ${location.name}`"
          @click="mapStore.removeLocation(location.id)"
        >
          <X :size="18" />
        </button>
      </div>

      <p class="address" :title="location.address">{{ location.address }}</p>

      <div class="trip-row">
        <SegmentedControl
          icons-only
          :label="`${location.name}'s travel mode`"
          :options="modes"
          :model-value="location.travelMode"
          @update:model-value="mapStore.setTravelMode(location.id, $event)"
        />
        <span class="minutes">
          <strong>{{ Math.round(minutes) }} min</strong> {{ modeLabels[location.travelMode] }}
        </span>
      </div>

      <v-slider
        v-model="minutes"
        :step="1"
        :min="5"
        :max="60"
        color="#0f766e"
        hide-details
        :aria-label="`${location.name}'s longest trip in minutes`"
        @end="mapStore.updateBudget(location.id, $event)"
        @keyup="mapStore.updateBudget(location.id, minutes)"
      />
    </div>
  </div>
</template>

<style scoped>
.location-item {
  display: flex;
  gap: 10px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
}

.pin {
  flex-shrink: 0;
  margin-top: 2px;
}

.content {
  flex: 1;
  min-width: 0;
}

.top-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-input {
  flex: 1;
  min-width: 0;
  height: 30px;
  margin-left: -7px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  color: var(--ink);
  font-weight: 600;
}

.name-input:hover {
  border-color: var(--line);
}

.name-input:focus {
  border-color: var(--teal);
  outline: none;
}

.remove-button {
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 0;
  background: none;
  color: var(--muted);
}

.remove-button:hover {
  color: var(--ink);
}

.address {
  overflow: hidden;
  color: var(--muted);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trip-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}

.minutes {
  font-size: 13px;
}
</style>