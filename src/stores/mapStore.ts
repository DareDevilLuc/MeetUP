import { ref, computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl from 'mapbox-gl'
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
      doubleClickZoom: false
    })

    map.value.addInteraction('map-click',{
      type: 'dblclick',
      handler: (e) => {
        console.log(`Clicked at: ${e.lngLat.lng}, ${e.lngLat.lat}`);
        const {lng, lat} = e.lngLat
        const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16);
        new mapboxgl.Marker({color : randomColor})
        .setLngLat([lng, lat])
        .addTo(map.value)
      }
    })
  }

  function destroyMap(){
    map.value?.remove()
    map.value = null
  }


  return { map, initMap, destroyMap}
})
