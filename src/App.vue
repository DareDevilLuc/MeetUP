<script setup lang="ts">
import Locations from './components/Locations.vue';
import MapComponent from './components/MapComponent.vue';

</script>

<template>
  <div class="container-fluid min-vh-100 d-flex justify-content-center main-container">
    <div class="row w-100 align-items-center">
      <div class="col">
        <Locations/>
      </div>

      <div class="col-5">
        <MapComponent/>
      </div>

      <div class="col">
        test
      </div>
    </div>
  </div>
</template>

<style scoped>
.main-container{
  background-color: #f5f5f5;

}

</style>
    
