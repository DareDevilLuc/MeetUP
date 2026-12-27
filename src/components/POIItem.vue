<script setup lang="ts">
import { computed } from 'vue'
import type { POIProperties } from '@/types/Location'
import type { Feature, Point } from 'geojson'
import { useMapStore } from '@/stores/mapStore'

const mapStore = useMapStore()

const props = defineProps<{
  poi: Feature<Point>
  maxTime: number
}>()

const properties = computed(() => props.poi.properties as POIProperties)
const category = computed(() => (properties.value.shop === 'mall' ? 'Mall' : 'Cafe'))
</script>

<template>
  <div class="poi-item p-2" @click="mapStore.focusPoi(poi)">
    <div class="d-flex flex-column align-items-start">
      <div class="main-name">{{ properties.name ?? 'Unnamed location' }}</div>
      <div class="amenity-sub">{{ category }}</div>
      <div class="travel-time">
        {{ Math.max(1, Math.round(maxTime / 60)) }} min maximum travel time
      </div>
    </div>
  </div>
</template>

<style scoped>
.poi-item {
  background-color: #ffffff;
  border-radius: 16px;
  border: 1px solid gray;
  box-sizing: border-box;
  cursor: pointer;
}

.amenity-sub{
  color: dimgray;
}

.main-name {
  width: 100%;
  min-width: 0;
  font-size: larger;
  font-weight: bold;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}

</style>
