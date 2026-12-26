<script setup lang="ts">
import {  onBeforeUnmount, onMounted, ref } from 'vue'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useMapStore } from '@/stores/mapStore'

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
  </div>
</template>

<style scoped>
.map-wrap {
  display: grid;
  flex: 1;
  place-items: center;
  min-width: 0;
  min-height: 400px;
  background: var(--track);
}

.map {
  width: 100%;
  height: 100%;
}

</style>
