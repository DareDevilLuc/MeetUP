<script setup lang="ts">
import { computed } from 'vue'
import { useMapStore } from '@/stores/mapStore'
import { categoryIcons, type CategoryFilter } from '@/utils/poi'
import POIItem from './POIItem.vue'
import SegmentedControl from './SegmentedControl.vue'

const mapStore = useMapStore()

const filters: { value: CategoryFilter; label: string; icon?: typeof categoryIcons.Cafe }[] = [
  { value: 'All', label: 'All' },
  { value: 'Cafe', label: 'Cafes', icon: categoryIcons.Cafe },
  { value: 'Mall', label: 'Malls', icon: categoryIcons.Mall },
]

const summary = computed(() => {
    const shown = mapStore.rankedPois.length
    if (shown) return `Showing ${shown} of ${mapStore.allPois.length}, sorted by longest trip`
    if (mapStore.isLoadingPois) return 'Finding places…'
    if (mapStore.poisError) return ''
    return 'Nothing here. Try another filter or more travel time.'
})
</script>

<template>
  <aside class="results" aria-label="Places to meet">
    <header>
      <h2>Places to meet</h2>
      <p role="status">{{ summary }}</p>
      <SegmentedControl
        label="Place type"
        :options="filters"
        :model-value="mapStore.category"
        @update:model-value="mapStore.setCategory"
      />
    </header>

    <div class="list">
      <POIItem v-for="(item, index) in mapStore.rankedPois" :key="index" :item="item" />

      <p v-if="mapStore.poisError" class="error" role="alert">{{ mapStore.poisError }}</p>
      <button
        v-if="mapStore.hasMorePois"
        type="button"
        class="load-more"
        :disabled="mapStore.isLoadingPois"
        @click="mapStore.loadMorePois"
      >
        {{ mapStore.isLoadingPois ? 'Loading…' : 'Load more' }}
      </button>
    </div>
  </aside>
</template>

<style scoped>
.results {
  display: flex;
  flex: 0 0 clamp(280px, 25vw, 340px);
  flex-direction: column;
  border-left: 1px solid var(--line);
  background: #fff;
}

header {
  padding: 20px 16px 16px;
  border-bottom: 1px solid var(--line);
}

h2 {
  font-size: 18px;
}

header p {
  margin: 4px 0 14px;
  color: var(--muted);
  font-size: 13px;
}

.list {
  overflow-y: auto;
}

.error {
  padding: 16px 16px 0;
  font-size: 13px;
}

.load-more {
  display: block;
  width: calc(100% - 32px);
  height: 38px;
  margin: 16px;
  border: 1px solid #c5cdc7;
  border-radius: 6px;
  background: #fff;
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
}

.load-more:hover:enabled {
  border-color: var(--ink);
}

.load-more:disabled {
  color: var(--muted);
}

@media (max-width: 1024px) {
  .results {
    flex-basis: auto;
    border-left: 0;
  }
}
</style>
