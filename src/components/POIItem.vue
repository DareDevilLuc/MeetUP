<script setup lang="ts">
import type { POIProperties } from '@/types/Location';
import type { Feature, Point } from 'geojson'
import { useMapStore } from '@/stores/mapStore';

const mapStore = useMapStore()


const props = defineProps<{
  poi: Feature<Point> 
  maxTime: number
}>()

let properties: POIProperties = props.poi.properties as POIProperties

function goToPOI(e: MouseEvent) {
  e.stopPropagation()

  const [lng, lat] = props.poi.geometry.coordinates
  mapStore.map?.flyTo({
    center: [lng as number, lat as number],
    zoom: 15,
    essential: true,
  })

  mapStore.openPoiPopup([lng as number, lat as number], properties)

}

</script>

<template>
  <div class="poi-item p-2" @click="goToPOI">
    <div class="d-flex flex-column align-items-start ">

      <div class="main-name">
        {{ properties.name }}
      </div>

      <div class="amenity-sub">
        {{ properties.amenity }}
      </div>

      <div class="travel-time">
        {{ Math.ceil(props.maxTime / 60) }} min maximum travel time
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
