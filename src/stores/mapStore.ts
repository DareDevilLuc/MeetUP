import { ref, computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Location } from '@/types/Location.ts'


let HIGHLIGHT_COLORS = [
  '#4363d8', // blue
  '#e6194b', // red
  '#f58231', // orange
  '#ffc800', // yellow
  '#3cb44b', // green
  '#00a6a6', // teal
  '#911eb4', // purple
  '#f032e6', // magenta
  '#9a6324', // brown
]

let currId = 0
const urlBase = 'https://api.mapbox.com/isochrone/v1/mapbox/';
let profile = 'driving'
let minutes = 10



export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)

  const locations = shallowRef<Location[]>([])

  async function FetchIsos() {
    let features = []
    for (const location of locations.value) {
      const query = await fetch(`${urlBase}${profile}/${location.lng},${location.lat}?contours_minutes=${minutes}&contours_colors=${location.color.slice(1)}&polygons=true&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`, {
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
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.5
        }
      }, 'poi-label')

    })
  }

  function destroyMap() {
    map.value?.remove()
    map.value = null
  }

  function addLocation(lng: number, lat: number, address: string) {
    const markerColor = HIGHLIGHT_COLORS[currId % HIGHLIGHT_COLORS.length] ?? '#4363d8'
    const marker = new Marker({ color: markerColor })
      .setLngLat([lng, lat])
      .addTo(map.value)

    currId += 1

    locations.value = [...locations.value, { id: currId, address: address, lng: lng, lat: lat, marker: marker, color: markerColor}]

    FetchIsos()
  }

  return { map, initMap, destroyMap, addLocation, locations }
})
