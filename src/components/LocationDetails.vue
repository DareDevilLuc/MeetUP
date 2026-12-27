<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Copy, ExternalLink } from '@lucide/vue'
import { useMapStore } from '@/stores/mapStore'
import type { POIProperties } from '@/types/Location'
import type { RankedPOI } from '@/types/RankedPOI'
import { getCategory } from '@/utils/poi'
import { modeLabels, toMinutes } from '@/utils/travel'

const props = defineProps<{ item: RankedPOI }>()

const mapStore = useMapStore()

const poi = props.item.poi.properties as POIProperties
const [lng, lat] = props.item.poi.geometry.coordinates as [number, number]

const category = getCategory(props.item.poi)

const address = [poi.addr_street, poi.adm4_name, poi.adm3_name].filter(Boolean).join(', ')

const hours = poi.opening_hours?.replace('24/7', 'Open 24 hours').replace('Mo-Su', 'Daily')

// ---------- Travel times ----------

const modeLabel = modeLabels[mapStore.travelMode]
const longest = toMinutes(props.item.maxTime)

const trips = computed(() =>
  props.item.times.map((time, i) => ({
    name: mapStore.locations[i]?.name,
    color: mapStore.locations[i]?.color,
    minutes: toMinutes(time),
  })),
)

// ---------- Links ----------

const locationQuery = poi.name
  ? [poi.name, poi.addr_full, poi.adm3_name].filter(Boolean).join(', ')
  : `${lat},${lng}`

const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`

const copied = ref(false)

async function copyPlace() {
  const place = poi.name ?? 'this place'
  await navigator.clipboard.writeText(
    `Let's meet at ${place} (${longest} min at most for everyone, ${modeLabel}): ${mapUrl}`,
  )
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="location-details">
    <h3>{{ poi.name ?? 'Unnamed location' }}</h3>
    <p class="muted">{{ category }}<template v-if="hours">, {{ hours }}</template></p>
    <p v-if="address" class="muted">{{ address }}</p>

    <table>
      <caption>Travel time {{ modeLabel }}</caption>
      <tbody>
        <tr v-for="(trip, i) in trips" :key="i">
          <th scope="row" :title="trip.name">{{ trip.name }}</th>
          <td class="track">
            <span
              class="bar"
              :style="{ width: `${(trip.minutes / longest) * 100}%`, background: trip.color }"
            />
          </td>
          <td class="minutes">{{ trip.minutes }} min</td>
        </tr>
      </tbody>
    </table>

    <div class="actions">
      <a :href="mapUrl" class="primary-btn" target="_blank" rel="noopener noreferrer">
        <ExternalLink :size="15" /> Google Maps
      </a>
      <button type="button" @click="copyPlace">
        <component :is="copied ? Check : Copy" :size="15" />
        {{ copied ? 'Copied' : 'Copy to share' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.location-details {
  width: 280px;
  color: var(--ink);
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  line-height: 1.45;
}

h3 {
  margin: 0 0 2px;
  padding-right: 24px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
}

p {
  line-height: inherit;
}

table {
  width: 100%;
  margin-top: 12px;
  border-top: 1px solid var(--line);
}

caption {
  padding: 0 0 6px;
  color: var(--ink);
  caption-side: top;
  font-weight: 600;
}

th {
  max-width: 90px;
  padding: 4px 10px 4px 0;
  overflow: hidden;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

tr:first-child > * {
  padding-top: 10px;
}

.track {
  width: 100%;
}

.bar {
  display: block;
  height: 8px;
  border-radius: 2px;
}

.minutes {
  padding-left: 10px;
  font-weight: 600;
  text-align: right;
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.actions > * {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
}

.actions button {
  border: 1px solid #c5cdc7;
  background: #fff;
  color: var(--ink);
}

.actions button:hover {
  border-color: var(--ink);
}
</style>