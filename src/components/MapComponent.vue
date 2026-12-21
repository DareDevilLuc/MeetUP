<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

const mapEl = ref(null)
const map = shallowRef(null)

onMounted(() => {
  map.value = new mapboxgl.Map({
    container: mapEl.value,
    style: 'mapbox://styles/mapbox/streets-v12',
    center: [123.89, 10.31], // [lng, lat]
    zoom: 13,
  })

  map.value.on('click', (e) => {
      console.log(`Clicked at: ${e.lngLat.lng}, ${e.lngLat.lat}`);
      const {lng, lat} = e.lngLat
      const marker = new mapboxgl.Marker()
      .setLngLat([lng, lat])
      .addTo(map.value)
  });
})


onBeforeUnmount(() => map.value?.remove())

</script>

<template>
  <div ref="mapEl" class="map" />
</template>

<style scoped>
.map { width: 100%; height: 90vh; border-radius: 25px;}
</style>
