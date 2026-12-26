<script setup lang="ts">
import type { POIProperties } from '@/types/Location';

const props = defineProps<{ 
  poi: POIProperties, lngLat: [number, number] 
}>()

const locationQuery = props.poi.name
  ? [props.poi.name, props.poi.addr_full, props.poi.adm3_name].filter(Boolean).join(', ')
  : `${props.lngLat[1]},${props.lngLat[0]}`

const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`
</script>

<template>
    <!-- Name and other stuff area -->
    <div class="location-details">
        <h3>{{ poi.name ?? 'Unnamed Location' }}</h3>
        <p v-if="poi.amenity">{{ poi.amenity }}</p>
        <p v-else-if="poi.shop">{{ poi.shop }}</p>
        <p v-if="poi.opening_hours">Hours: {{ poi.opening_hours }}</p>
        <p v-if="poi.addr_full">{{ poi.addr_full }}</p>
        <p v-else-if="poi.adm3_name">{{ poi.adm3_name }}</p>

        <a :href="mapUrl" target="_blank" rel="noopener noreferrer">Search</a>
    </div>
</template>

