<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const meetingPoint: L.LatLngTuple = [10.3258, 123.9075]
const friends: { name: string; minutes: number; color: string; position: L.LatLngTuple }[] = [
  { name: 'Cole', minutes: 14, color: '#4363d8', position: [10.3597, 123.9152] },
  { name: 'Angelo', minutes: 13, color: '#e6194b', position: [10.3007, 123.8788] },
  { name: 'Cj', minutes: 12, color: '#f58231', position: [10.335, 123.9397] },
  { name: 'Kyle', minutes: 15, color: '#911eb4', position: [10.347, 123.881] }
]

const mapEl = ref<HTMLDivElement | null>(null)
let map: L.Map | undefined

function addDot(position: L.LatLngTuple, radius: number, color: string) {
  return L.circleMarker(position, {
    radius,
    color: '#fff',
    weight: 3,
    fillColor: color,
    fillOpacity: 1,
    interactive: false,
  }).addTo(map!)
}

onMounted(() => {
  if (!mapEl.value) return

  map = L.map(mapEl.value, { dragging: !L.Browser.mobile, minZoom: 10 })
  map.attributionControl.setPrefix(false)

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  }).addTo(map)

  map.fitBounds(L.latLngBounds(friends.map((friend) => friend.position)), {
    paddingTopLeft: [40, 40],
    paddingBottomRight: [90, 40],
  })

  for (const { name, minutes, color, position } of friends) {
    L.polyline([position, meetingPoint], {
      color,
      weight: 3,
      dashArray: '8 6',
      interactive: false,
    }).addTo(map)

    addDot(position, 11, color).bindTooltip(`<strong>${name}</strong><br />${minutes} min`, {
      permanent: true,
      direction: 'right',
      offset: [12, 0],
      opacity: 1,
      className: 'friend-label',
    })
  }

  addDot(meetingPoint, 20, '#0f766e')
  addDot(meetingPoint, 5, '#fff')
})

onBeforeUnmount(() => map?.remove())
</script>

<template>
  <div ref="mapEl" class="home-map" role="region" aria-label="Example meet-up map" />
</template>

<style scoped>
.home-map {
  isolation: isolate;
  background: var(--track);
  font-family: inherit;
}

.home-map :deep(.leaflet-tile-pane) {
  filter: saturate(0.6);
  opacity: 0.6;
}

.home-map :deep(.friend-label) {
  padding: 4px 8px;
  border: 0;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgb(20 32 29 / 30%);
  color: var(--ink);
  font-size: 14px;
  line-height: 1.3;
}

.home-map :deep(.friend-label)::before {
  display: none;
}
</style>