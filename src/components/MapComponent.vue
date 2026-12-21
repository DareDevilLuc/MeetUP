<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useMapStore } from '@/stores/mapStore'

const mapStore = useMapStore()


const mapEl = ref(null)

onMounted(() => {
  mapStore.initMap(mapEl.value)
})


onBeforeUnmount(() => mapStore.destroyMap())

</script>

<template>
  <div ref="mapEl" class="map" />
</template>

<style scoped>
.map { width: 100%; height: 90vh; border-radius: 25px;}
</style>
