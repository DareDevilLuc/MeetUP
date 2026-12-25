<template>
    <!-- Name and other stuff area -->
    <div class="max-w-6 d-flex p-3 bg-white">
        <p>{{ props.name }}</p>
    </div>
</template>

<script setup lang="ts">
import type { POIProperties } from '@/types/Location';

const props = defineProps<POIProperties>()
</script>