<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useMapStore } from '@/stores/mapStore'
import ResultsPanel from './ResultsPanel.vue'

const mapStore = useMapStore()
const hasToken = Boolean(import.meta.env.VITE_MAPBOX_TOKEN)
const mapEl = ref<HTMLDivElement>()

onMounted(() => {
  if (!hasToken || !mapEl.value) return
  mapStore.initMap(mapEl.value)
})

onBeforeUnmount(() => mapStore.destroyMap())
</script>

<template>
  <div class="map-wrap">
    <div v-if="hasToken" ref="mapEl" class="map" />
    <ResultsPanel v-if="mapStore.hasOverlap" />
  </div>
</template>

<style scoped>
.map-wrap {
  display: flex;
  flex: 1;
  min-width: 0;
  background: var(--track);
}

.map {
  flex: 1;
  min-width: 0;
}

@media (max-width: 1024px) {
  .map-wrap {
    flex-direction: column;
  }

  .map {
    flex: none;
    height: 65vh;
  }
}
</style>