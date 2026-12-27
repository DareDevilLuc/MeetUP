<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { MapboxSearchBox } from '@mapbox/search-js-web'
import mapboxgl from 'mapbox-gl'
import { Bike, Car, Footprints, TriangleAlert } from '@lucide/vue'
import { useMapStore } from '@/stores/mapStore'
import type { TravelMode } from '@/types/Location'
import LocationItem from './LocationItem.vue'
import SegmentedControl from './SegmentedControl.vue'

const mapStore = useMapStore()
const canExtend = computed(() => mapStore.locations.some((l) => l.travelbudget < 60))
const searchEl = ref<HTMLDivElement | null>(null)

const modes: { value: TravelMode; label: string; icon: typeof Car }[] = [
  { value: 'driving', label: 'Car', icon: Car },
  { value: 'cycling', label: 'Bike', icon: Bike },
  { value: 'walking', label: 'Walk', icon: Footprints },
]

onMounted(() => {
  const searchBox = new MapboxSearchBox()
  searchBox.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  searchBox.placeholder = "Search a friend's address or landmark"
  searchBox.options = { country: 'PH', language: 'en', proximity: [123.89, 10.31] }
  searchBox.theme = {
    variables: {
      fontFamily: 'Inter, sans-serif',
      colorPrimary: '#0f766e',
      borderRadius: '6px',
      border: '1px solid #c5cdc7',
      boxShadow: 'none',
    },
  }
  searchBox.mapboxgl = mapboxgl
  searchBox.marker = false
  searchEl.value?.appendChild(searchBox as unknown as Node)

  watch(
    () => mapStore.map,
    (m) => {
      if (!m) return
      searchBox.bindMap(m)
      m.on('load', mapStore.drawLocations)
    },
    { immediate: true },
  )

  searchBox.addEventListener('retrieve', (event) => {
    const feature = event.detail.features[0]
    if (!feature) return
    const [lng, lat] = feature.geometry.coordinates as [number, number]
    const { full_address, name } = feature.properties

    // a landmark's address leaves out its name, so add it
    const address = full_address?.startsWith(name)
      ? full_address
      : [name, full_address].filter(Boolean).join(', ')

    mapStore.addLocation(lng, lat, address)

    // ready for the next person, even if their address is pasted in
    setTimeout(() => {
      searchBox.value = ''
      searchEl.value?.querySelector('input')?.removeAttribute('data-mapbox-success')
    })
  })
})
</script>

<template>
  <div ref="searchEl" class="search" />

  <SegmentedControl
    label="Travel mode"
    :options="modes"
    :model-value="mapStore.travelMode"
    @update:model-value="mapStore.setTravelMode"
  />

  <p v-if="mapStore.isoError" class="error" role="alert">
    <TriangleAlert :size="16" />
    {{ mapStore.isoError }}
  </p>

  <div class="people">
    <LocationItem v-for="location in mapStore.locations" :key="location.id" :location="location" />
  </div>

  <div class="next-step" role="status">
    <p v-if="mapStore.locations.length === 0">Search for the first person's starting point.</p>
    <p v-else-if="mapStore.locations.length === 1">Add one more person to see where you can meet.</p>
    <template v-else-if="mapStore.noSharedArea && canExtend">
      <p>There's no area everyone can reach yet.</p>
      <button type="button" class="secondary-btn" @click="mapStore.extendEveryone(5)">
        Add 5 minutes for everyone
      </button>
    </template>
    <p v-else-if="mapStore.noSharedArea">
      There's no shared area even at 60 minutes. Try another travel mode.
    </p>
  </div>
</template>

<style scoped>
.search {
  flex-shrink: 0;
  margin-bottom: 12px;
}

.people {
  flex-shrink: 0;
  margin-top: 4px;
}

.next-step {
  margin-top: 16px;
  color: var(--muted);
  font-size: 14px;
}

.secondary-btn {
  height: 40px;
  margin-top: 10px;
  padding: 0 16px;
  border: 1px solid var(--ink);
  border-radius: 6px;
  background: #fff;
  color: var(--ink);
  font-weight: 600;
}

.secondary-btn:hover {
  border-color: var(--teal);
  background: var(--teal);
  color: #fff;
}

.error {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  color: #b91c1c;
  font-size: 14px;
}

.error svg {
  flex-shrink: 0;
}
</style>