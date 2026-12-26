<script setup lang="ts">
import { MapboxSearchBox } from '@mapbox/search-js-web';
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { onMounted, ref, watch } from 'vue';
import { useMapStore } from '@/stores/mapStore';
import LocationItem from './LocationItem.vue';

const mapStore = useMapStore()
const searchEl = ref<HTMLDivElement | null>(null)

onMounted(() => {
  const searchBox = new MapboxSearchBox()
  searchBox.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  searchEl.value?.appendChild(searchBox as unknown as Node)
  searchBox.mapboxgl = mapboxgl
  searchBox.marker = false

  watch(() => mapStore.map,
  (m) => {
    if (!m) return
    searchBox.bindMap(m)
    m.on('load', mapStore.drawLocations)
  },
  { immediate: true })

  searchBox.addEventListener('retrieve', (event) => {
    const feature = event.detail.features[0]
    if (!feature || !mapStore.map) return
    const [lng, lat] = feature.geometry.coordinates as [number, number]
    mapStore.addLocation(lng, lat, feature.properties.full_address)
  })
})

</script>

<template>
  <div ref="searchEl" />

  <p v-if="mapStore.isoError" role="alert">{{ mapStore.isoError }}</p>

  
  <div class="d-flex flex-column flex-shrink-0 gap-3 my-3">
    <div v-if="mapStore.locations.length != 0">
      <LocationItem v-for="(location, index) in mapStore.locations" :key="location.id" :location="location" :name="`Friend ` + (index + 1)"/>
    </div>
    <div v-else>
      Start adding locations to view possible Points of Interests!
    </div>
  </div>

</template>
