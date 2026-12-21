<script setup lang="ts">
import { MapboxSearchBox } from '@mapbox/search-js-web';
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { onMounted, ref } from 'vue';

const searchEl = ref(null)

onMounted(() => {
  const searchBox = new MapboxSearchBox()
  searchBox.accessToken = import.meta.env.VITE_MAPBOX_TOKEN

  searchEl.value.appendChild(searchBox)
})

</script>

<template>

  <div ref="searchEl"/>

</template>

<style scoped>

</style>
    
