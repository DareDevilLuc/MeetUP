import { ref, computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)


  function initMap(container : HTMLDivElement){

    map.value = new mapboxgl.Map({
      container: container,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [123.89, 10.31], // [lng, lat]
      zoom: 13,
    })
  }

  function destroyMap(){
    map.value?.remove()
    map.value = null
  }

  function addLocation(lng: number, lat: number){
    const marker = new Marker()
    .setLngLat([ lng, lat ])
    .addTo(map.value)

  }

  return { map, initMap, destroyMap, addLocation}
})
