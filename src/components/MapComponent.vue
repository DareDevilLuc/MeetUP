<script setup lang="ts">
import {  onBeforeUnmount, onMounted, ref } from 'vue'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useMapStore } from '@/stores/mapStore'
import POIItem from './POIItem.vue'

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

    <Transition name="slide-fade">
      <div
        v-if="mapStore.rankedPois.length || mapStore.hasMorePois || mapStore.poisError"
        class="d-flex flex-column map-overlay justify-content-start"
      >
        POSSIBLE LOCATIONS TO MEET

        <div class="d-flex flex-column gap-1 overflow-y-auto mt-3">
          <POIItem
            v-for="(item, index) in mapStore.rankedPois"
            :key="index"
            :poi="item.poi"
            :maxTime="item.maxTime"
          />
          <p v-if="mapStore.poisError" class="mb-0" role="alert">{{ mapStore.poisError }}</p>
          <button
            v-if="mapStore.hasMorePois"
            type="button"
            :disabled="mapStore.isLoadingPois"
            @click="mapStore.loadMorePois"
          >
            {{ mapStore.isLoadingPois ? 'Loading…' : 'Load More' }}
          </button>
        </div>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.8s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(20px);
  opacity: 0;
}


.map-wrap {
  display: grid;
  position: relative;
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


.map-overlay {
  display: flex;
  justify-content: center;
  background-color: #f6f7f4;
  border-style: solid;
  border-width: 1px;
  position: absolute;
  top: 100px;
  right: 25px;
  width: 25%;
  height: 70%;
  z-index: 10;
  padding: 1rem;
  border-radius: 25px;
}

</style>
