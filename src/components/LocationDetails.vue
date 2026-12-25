<template>
    <!-- Name and other stuff area -->
    <div class="location-details">
        <h3>{{ poi.name ?? 'Unnamed Location' }}</h3>
        <p v-if="poi.amenity">{{ poi.amenity }}</p>
        <p v-else-if="poi.shop">{{ poi.shop }}</p>
        <p v-if="poi.opening_hours">Hours: {{ poi.opening_hours }}</p>
        <p v-if="poi.addr_full">{{ poi.addr_full }}</p>
        <p v-else-if="poi.adm3_name">{{ poi.adm3_name }}</p>
    </div>
</template>

<script setup lang="ts">
import type { POIProperties } from '@/types/Location';

defineProps<{ poi: POIProperties }>()
</script>