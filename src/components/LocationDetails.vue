<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Check, Copy, ExternalLink } from '@lucide/vue'
import { useMapStore } from '@/stores/mapStore'
import type { POIProperties } from '@/types/Location'

const props = defineProps<{
  poi: POIProperties
  lngLat: [number, number]
}>()

const category = props.poi.shop === 'mall' ? 'Mall' : 'Cafe'

const address = [props.poi.addr_street, props.poi.adm4_name, props.poi.adm3_name]
  .filter(Boolean)
  .join(', ')

const hours = props.poi.opening_hours
  ?.replace('24/7', 'Open 24 hours')
  .replace('Mo-Su', 'Daily')

// ---------- Travel times ----------

const friends = useMapStore().locations
const minutes = ref<number[]>([])
const isLoading = ref(true)
const longest = computed(() => Math.max(...minutes.value))

onMounted(async () => {
  const points = [...friends.map((f) => [f.lng, f.lat]), props.lngLat].join(';')
  const sources = friends.map((_, i) => i).join(';')

  try {
    const res = await fetch(
      `https://api.mapbox.com/directions-matrix/v1/mapbox/driving/${points}` +
        `?sources=${sources}&destinations=${friends.length}&annotations=duration` +
        `&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`,
    )
    if (!res.ok) throw new Error(`Matrix failed: ${res.status}`)
    const durations: (number | null)[][] = (await res.json()).durations
    const seconds = durations.map((row) => row[0])

    // only show the comparison when there is a route for everyone
    if (seconds.every((s) => s != null)) {
      minutes.value = seconds.map((s) => Math.max(1, Math.round(s / 60)))
    }
  } catch (error) {
    console.error(error) 
  } finally {
    isLoading.value = false
  }
})

// ---------- Links ----------

const locationQuery = props.poi.name
  ? [props.poi.name, props.poi.addr_full, props.poi.adm3_name].filter(Boolean).join(', ')
  : `${props.lngLat[1]},${props.lngLat[0]}`

const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`

const copied = ref(false)

async function copyPlace() {
  const trip = minutes.value.length ? ` (${longest.value} min at most for everyone)` : ''
  await navigator.clipboard.writeText(`Let's meet at ${props.poi.name ?? 'this place'}${trip}: ${mapUrl}`)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="location-details">
    <h3>{{ poi.name ?? 'Unnamed location' }}</h3>
    <p class="muted">{{ category }}<template v-if="hours">, {{ hours }}</template></p>
    <p v-if="address" class="muted">{{ address }}</p>

    <p v-if="isLoading" class="muted loading" role="status">Getting travel times…</p>
    <table v-else-if="minutes.length">
      <caption>Travel time by car</caption>
      <tbody>
        <tr v-for="(friend, i) in friends" :key="friend.id">
          <th scope="row">Friend {{ i + 1 }}</th>
          <td class="track">
            <span
              class="bar"
              :style="{ width: `${((minutes[i] ?? 0) / longest) * 100}%`, background: friend.color }"
            />
          </td>
          <td class="minutes">{{ minutes[i] }} min</td>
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

.loading {
  margin-top: 12px;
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