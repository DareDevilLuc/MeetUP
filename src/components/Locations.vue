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
  searchEl.value?.appendChild(searchBox)
  searchBox.mapboxgl = mapboxgl
  searchBox.marker = false

  watch(() => mapStore.map,
  (m) => {if (m) searchBox.bindMap(m)},
  { immediate: true })

  searchBox.addEventListener('retrieve', (event) => {
    const coords = event.detail.features[0]?.geometry.coordinates 
    const address = event.detail.features[0]?.properties.full_address
    console.log(event.detail)
    const [lng, lat] = coords
    mapStore.addLocation(lng, lat, address)
  })
})

</script>

<template>
  <div class="locations-col">
    <h1 class="head-title">LOCATIONS</h1>
    <div class="mt-3" ref="searchEl"/>

    <div class="locations-list d-flex flex-column mt-2">
      <LocationItem v-for="location in mapStore.locations" :key="location.id" :location="location"/>
    </div>
  </div>

</template>

<style scoped>
.head-title{
  font-size: large;
  opacity: 50%;
}


.locations-col{
  background-color: #fbfbfb;
  height: 100%;
  border-radius: 25px;
  padding: 1.5rem;
  border-style: solid;
  border-width: 1px;
  border-color: lightgray;
  max-width: 100%;
}

.locations-list{
  gap: 1rem;
}

</style>
    
