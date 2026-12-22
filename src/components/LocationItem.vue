<script setup lang="ts">
import type { Location } from '@/types/Location.ts'

defineProps<{
  location: Location
}>()

</script>

<template>
  <div class="location-item">
    {{ location.address }}
  </div>
</template>

<style scoped>
.location-item{
  background-color: #ffffff;
  padding: 1rem;
  border-radius: 10px;
  border-style: solid;
  border-width: 1px;
  border-color: lightgray;
  box-shadow: 0px 2px 12px rgba(0,0,0,0.15);
}
</style>
