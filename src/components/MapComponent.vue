<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import * as turf from '@turf/turf'
import { useMapStore } from '@/stores/mapStore'
import type { Friend, Spot } from '@/data/sampleMeetup'
import UserAvatar from './UserAvatar.vue'

const props = withDefaults(
  defineProps<{ friends: Friend[]; spots?: Spot[]; selected?: Spot; showRange?: boolean }>(),
  { spots: () => [] },
)

const mapStore = useMapStore()
const hasToken = Boolean(import.meta.env.VITE_MAPBOX_TOKEN)
const mapEl = ref<HTMLDivElement>()
const friendEls = ref<HTMLElement[]>([])
const spotEls = ref<HTMLElement[]>([])

const routes = computed(() => {
  const { selected } = props
  return turf.featureCollection(
    selected
      ? props.friends.map((f) =>
          turf.lineString([f.position, selected.position], { color: f.color }),
        )
      : [],
  )
})

function addMarkers(map: mapboxgl.Map, places: (Friend | Spot)[], elements: HTMLElement[]) {
  places.forEach((place, i) =>
    new mapboxgl.Marker({ element: elements[i] }).setLngLat(place.position).addTo(map),
  )
}

function addLayers(map: mapboxgl.Map) {
  if (props.showRange) {
    const center = turf.center(turf.points(props.spots.map((s) => s.position)))
    map.addSource('range', { type: 'geojson', data: turf.circle(center, 2) })
    map.addLayer({
      id: 'range',
      type: 'fill',
      source: 'range',
      paint: { 'fill-color': '#36f236', 'fill-opacity': 0.2 },
    })
  }

  map.addSource('routes', { type: 'geojson', data: routes.value })
  map.addLayer({
    id: 'routes',
    type: 'line',
    source: 'routes',
    paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [2, 1.5] },
  })
}

onMounted(() => {
  if (!hasToken || !mapEl.value) return
  mapStore.initMap(mapEl.value)
  const map = mapStore.map
  if (!map) return

  // addMarkers(map, props.friends, friendEls.value)
  // addMarkers(map, props.spots, spotEls.value)

  const places = [...props.friends, ...props.spots].map((p) => p.position)
  const [west, south, east, north] = turf.bbox(turf.points(places))
  map.fitBounds([west, south, east, north], { padding: 80, animate: false })
  map.on('load', () => addLayers(map))
})

watch(routes, (data) => mapStore.map?.getSource<mapboxgl.GeoJSONSource>('routes')?.setData(data))

onBeforeUnmount(() => mapStore.destroyMap())
</script>

<template>
  <div class="map-wrap">
    <div v-if="hasToken" ref="mapEl" class="map" />
    <p v-else class="muted">Add VITE_MAPBOX_TOKEN to .env to see the map</p>

    <!-- Mapbox moves these elements onto the map -->
    <div hidden>
      <div v-for="friend in friends" :key="friend.name" ref="friendEls">
        <UserAvatar :label="friend.name.charAt(0)" :color="friend.color" />
        <span class="marker-name">{{ friend.name }}</span>
      </div>
      <div v-for="spot in spots" :key="spot.id" ref="spotEls">
        <UserAvatar
          :label="showRange ? spot.id : '★'"
          :color="spot.id === selected?.id ? 'var(--teal)' : 'var(--ink)'"
          :size="44"
        />
      </div>
    </div>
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

.marker-name {
  position: absolute;
  top: 10px;
  left: 42px;
  font-size: 13px;
  font-weight: 600;
}
</style>
