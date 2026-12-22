import { ref, computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Location } from '@/types/Location.ts'


let currId = 0
const urlBase = 'https://api.mapbox.com/isochrone/v1/mapbox/';
let profile = 'driving'
let minutes = 10


function getRandomHexColor() {
  const randomInt = Math.floor(Math.random() * 16777216);
  return `#${randomInt.toString(16).padStart(6, '0')}`;
}


export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)

  const locations = shallowRef<Location[]>([])

  async function FetchIsos() {
    let features = []
    for (const location of locations.value) {
      const query = await fetch(`${urlBase}${profile}/${location.lng},${location.lat}?contours_minutes=${minutes}&polygons=true&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`, {
        method: 'GET'
      })

      const data = await query.json()
      console.log(data)
      features.push(...data.features)
      map.value?.getSource('iso').setData({type: 'FeatureCollection', features})
    }
  }

  function initMap(container: HTMLDivElement) {

    map.value = new mapboxgl.Map({
      container: container,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [123.89, 10.31], // [lng, lat]
      zoom: 13,
    })

    map.value.on('load', () => {
      map.value?.addSource('iso', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: []
        }
      })

      map.value?.addLayer({
        id: 'isoLayer',
        type: 'fill',
        source: 'iso',
        layout: {},
        paint: {
          'fill-color': '#5a3fc0',
          'fill-opacity': 0.3
        }
      }, 'poi-label')
    })
  }

  function destroyMap() {
    map.value?.remove()
    map.value = null
  }

  function addLocation(lng: number, lat: number, address: string) {
    const marker = new Marker({ color: getRandomHexColor() })
      .setLngLat([lng, lat])
      .addTo(map.value)

    currId += 1

    locations.value = [...locations.value, { id: currId, address: address, lng: lng, lat: lat, marker: marker }]

    FetchIsos()
  }

  return { map, initMap, destroyMap, addLocation, locations }
})
