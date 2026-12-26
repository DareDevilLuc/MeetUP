<script setup lang="ts">
import type { Location } from '@/types/Location.ts'
import { ref, watch } from 'vue'
import { useMapStore } from '@/stores/mapStore';

const mapStore = useMapStore()

const props = defineProps<{
  location: Location,
  name: string
}>()

const budget = ref(props.location.travelbudget)

let timer: ReturnType<typeof setTimeout> | undefined

watch(budget, (minutes) => {
  clearTimeout(timer)
  if (!minutes) return

  timer = setTimeout(async () => {
    await mapStore.updateBudget(props.location.id, minutes)  
  }, 500)
})

const changeableName = ref(props.name);
import { X } from '@lucide/vue';

</script>

<template>
  <div class="card-box location-item">
    <div class="d-flex pb-2 gap-1">
      <input
        type="text"
        v-model="changeableName"
        :style="'color: '+ location.color"
        class="location-name-input"
      >

      <button
        type="button"
        class="location-button"
        aria-label="Remove location"
        @click="mapStore.removeLocation(location.id)"
      >
        <X />
      </button>
    </div>
    <div class="location-address">
      {{ location.address }}
    </div>

    <div class="d-flex align-items-center">
      <div class="d-flex flex-grow-1 justify-content-between mt-2 align-items-center">
        <span style="font-size: smaller; opacity: 50% ;">Travel Budget</span>
        <v-number-input v-model="budget" :min="1" :max="60" control-variant="hidden" variant="outlined" maxWidth="50" density="compact" hide-details></v-number-input>
      </div>
      <span class="ms-1">mins</span>
    </div>

    <v-slider :step="1" :min="1" :max="60" :color="location.color" v-model="budget" hide-details/>
  </div>
</template>

<style scoped>
.location-item{
  padding: 1rem;
}

.location-name-input {
  background-color: #ffffff;
  width: 100%;
  padding: 0.25rem 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}

.location-button {
  background-color: #ffffff;
  color: #6b7280;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  padding: 0 0.6rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.location-button:hover {
  background-color: #fee2e2;
  color: #dc2626;
  border-color: #fca5a5;
}

.location-button:active {
  background-color: #fecaca;
}

.location-address{
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
