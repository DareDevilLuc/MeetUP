import { ref, computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Location } from '@/types/Location.ts'


let currId = 0

function getRandomHexColor() {
  const randomInt = Math.floor(Math.random() * 16777216);
  return `#${randomInt.toString(16).padStart(6, '0')}`;
}


export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)

  const locations = shallowRef<Location[]>([])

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

  function addLocation(lng: number, lat: number, address: string){
    const marker = new Marker({color: getRandomHexColor()})
    .setLngLat([ lng, lat ])
    .addTo(map.value)
    
    currId += 1
    
    locations.value = [...locations.value, {id: currId, address: address, lng: lng, lat: lat, marker: marker}]

    console.log(locations.value)

  }

  return { map, initMap, destroyMap, addLocation, locations}
})
