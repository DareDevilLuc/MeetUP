<script setup lang="ts">
import { onMounted } from 'vue';
import Locations from './components/Locations.vue';
import MapComponent from './components/MapComponent.vue';


</script>

<template>
  <div class=" min-vh-100 main-container d-flex">
    <div class="container-fluid d-flex align-items-center justify-content-center">
      <div class="row main-row">
        <div class="col">
          <Locations/>
        </div>

        <div class="col-7 ">
          <MapComponent/>
        </div>

        <div class="col ">
          test
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.main-container{
  background-color: #f5f5f5;
}

.main-row{
  min-height: 90vh;
  width: 90%;
}

.col{
  min-width: 0;
}

</style>
    
