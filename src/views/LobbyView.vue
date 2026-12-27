<script setup lang="ts">
import Locations from '@/components/Locations.vue'
import MapComponent from '@/components/MapComponent.vue'
</script>

<template>
  <main class="split">
    <section class="split-panel">
      <h1>Who's meeting?</h1>
      <p class="muted helper">Add each starting point and the longest trip that person will make.</p>
      <Locations />
    </section>

    <MapComponent />
  </main>
</template>

<style scoped>
h1 {
  font-size: 22px;
}

.helper {
  margin: 4px 0 16px;
  font-size: 14px;
}
</style>