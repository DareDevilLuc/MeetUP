<script setup lang="ts">
import type { Location } from '@/types/Location.ts'
import { ref, watch } from 'vue'
import { useMapStore } from '@/stores/mapStore';

const mapStore = useMapStore()

const props = defineProps<{
  location: Location
}>()

const budget = ref()
budget.value = 10

let timer: ReturnType<typeof setTimeout> | undefined

watch(budget, (minutes) => {
  clearTimeout(timer)

  timer = setTimeout(async () => {
    await mapStore.updateBudget(props.location.id, minutes)  
  }, 500)
})

</script>

<template>
  <div class="location-item d-flex flex-column">
    <div class="location-address">
      {{ location.address }}
    </div>

    <div class="d-flex align-items-center">
      <div class="d-flex flex-grow-1 justify-content-between mt-2 align-items-center">
        <span style="font-size: smaller; opacity: 50% ;">Travel Budget</span>
        <v-number-input v-model="budget" control-variant="hidden" variant="outlined" maxWidth="50" density="compact" hide-details></v-number-input>
      </div>
      <span class="ms-1">mins</span>
    </div>

    <v-slider :step="1" :max="60" v-model="budget"/>
  </div>
</template>

<style scoped>
.location-item{
  background-color: #ffffff;
  padding: 1rem;
  border-radius: 10px;
  border-style: solid;
  border-width: 1px;
  border-color: lightgray;
  box-shadow: 0px 2px 12px rgba(0,0,0,0.15);
}

.location-address{
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
</style>
