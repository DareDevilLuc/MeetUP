<script setup lang="ts">
import { MapboxSearchBox } from '@mapbox/search-js-web';
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { onMounted, ref, watch } from 'vue';
import { useMapStore } from '@/stores/mapStore';

const mapStore = useMapStore()
const searchEl = ref<HTMLDivElement | null>(null)

onMounted(() => {
  const searchBox = new MapboxSearchBox()
  searchBox.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  searchEl.value?.appendChild(searchBox)
  searchBox.mapboxgl = mapboxgl
  searchBox.marker = false

  watch(() => mapStore.map,
  (m) => {if (m) searchBox.bindMap(m)},
  { immediate: true })

  searchBox.addEventListener('retrieve', (event) => {
    const coords = event.detail.features[0]?.geometry.coordinates 
    const address = event.detail.features[0]?.properties.full_address
    const [lng, lat] = coords
    mapStore.addLocation(lng, lat, address)
  })
})

</script>

<template>
  <div ref="searchEl" />
</template>
