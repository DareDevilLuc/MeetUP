<script setup lang="ts">
import type { Location } from '@/types/Location.ts'
import { ref, watch } from 'vue'
import { useMapStore } from '@/stores/mapStore';

const mapStore = useMapStore()

const props = defineProps<{
  location: Location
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

</script>

<template>
  <div class="card-box location-item">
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

.location-address{
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
