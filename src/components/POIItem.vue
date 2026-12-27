<script setup lang="ts">
import { computed } from 'vue'
import { useMapStore } from '@/stores/mapStore'
import type { POIProperties } from '@/types/Location'
import type { RankedPOI } from '@/types/RankedPOI'
import { categoryIcons, getCategory } from '@/utils/poi'

const props = defineProps<{ item: RankedPOI }>()

const mapStore = useMapStore()

const place = computed(() => props.item.poi.properties as POIProperties)
const icon = computed(() => categoryIcons[getCategory(props.item.poi)])

const toMinutes = (seconds: number) => Math.max(1, Math.round(seconds / 60))
</script>

<template>
  <button
    type="button"
    class="poi-item"
    :class="{ selected: mapStore.selectedPoiId === place.id }"
    @click="mapStore.focusPoi(item.poi)"
    @mouseenter="mapStore.highlightPoi(place.id, true)"
    @mouseleave="mapStore.highlightPoi(place.id, false)"
  >
    <component :is="icon" class="icon" :size="18" />

    <span class="text">
      <span class="name">{{ place.name ?? 'Unnamed location' }}</span>
      <span class="area">{{ place.adm4_name ?? place.adm3_name }}</span>
      <span class="trips">
        <span v-for="(time, i) in item.times" :key="i" class="trip">
          <span class="dot" :style="{ background: mapStore.locations[i]?.color }" />
          {{ toMinutes(time) }}
        </span>
      </span>
    </span>

    <span class="longest">
      <strong>{{ toMinutes(item.maxTime) }}</strong> min
    </span>
  </button>
</template>

<style scoped>
.poi-item {
  display: flex;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: #fff;
  color: var(--ink);
  text-align: left;
}

.poi-item:hover {
  background: #f6f7f4;
}

.poi-item.selected {
  background: var(--track);
}

.poi-item:focus-visible {
  outline: 2px solid var(--teal);
  outline-offset: -2px;
}

.icon {
  flex-shrink: 0;
  margin-top: 1px;
  color: var(--muted);
}

.text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.name {
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.area {
  color: var(--muted);
  font-size: 13px;
}

.trips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin-top: 6px;
  font-size: 12px;
}

.trip {
  display: flex;
  align-items: center;
  gap: 5px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.longest {
  flex-shrink: 0;
  color: var(--muted);
  font-size: 12px;
}

.longest strong {
  color: var(--ink);
  font-size: 18px;
}
</style>