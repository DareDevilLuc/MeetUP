import { shallowRef } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Location } from '@/types/Location.ts'
import * as turf from '@turf/turf'


let HIGHLIGHT_COLORS = [
  '#4363d8', // blue
  '#e6194b', // red
  '#f58231', // orange
  '#ffc800', // yellow
  '#00a6a6', // teal
  '#f032e6', // magenta
  '#9a6324', // brown
  '#3cb44b' // green
]

let INTERSECT_COLOR = '#ffffff' // white 
let currId = 0
const urlBase = 'https://api.mapbox.com/isochrone/v1/mapbox/';
let profile = 'driving'



export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)

  const locations = shallowRef<Location[]>([])

  async function FetchIsos(location: Location) {
    const query = await fetch(`${urlBase}${profile}/${location.lng},${location.lat}?contours_minutes=${location.travelbudget}&contours_colors=${location.color.slice(1)}&polygons=true&access_token=${import.meta.env.VITE_MAPBOX_TOKEN}`, {
        method: 'GET'
      })

    const data = await query.json()
    location.iso = data.features[0]
    drawIsos()
  }

  function drawIsos(){
    const features = []
    for(const l of locations.value){
      if(l.iso) features.push(l.iso)
    }

    console.log(locations)

    map.value?.getSource('iso').setData({type: 'FeatureCollection', features})
    getIntersection()
  }

  function getIntersection(){
    const features = locations.value.map(location => location.iso)

    if(features.length < 2) return

    const overlap = turf.intersect(turf.featureCollection(features))

    if(!overlap) return

    map.value?.getSource('intersectIso').setData(overlap)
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

      map.value?.addSource('intersectIso', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Polygon',
            coordinates: []
          }
        }
      })

      map.value?.addLayer({
        id: 'isoLayer',
        type: 'fill',
        source: 'iso',
        layout: {},
        paint: {
          'fill-color': ['get', 'color'],
          'fill-opacity': 0.2
        }
      }, 'poi-label')

      map.value?.addLayer({
        id: 'intersectLayer',
        type: 'fill',
        source: 'intersectIso',
        layout: {},
        paint: {
          'fill-color': INTERSECT_COLOR,
          'fill-opacity': 0.5
        }
      })

      map.value?.addLayer({
        id: 'intersectOutlineLayer',
        type: 'line',
        source: 'intersectIso',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-width': 5,
          'line-opacity': 1,
          'line-color': INTERSECT_COLOR 
        }
      })


      // map.value?.addLayer({
      //   id: 'isoOutlineLayer',
      //   type: 'line',
      //   source: 'iso',
      //   layout: {
      //     'line-join': 'round',
      //     'line-cap': 'round'
      //   },
      //   paint: {
      //     'line-width': 2.5,
      //     'line-opacity': 0.5,
      //     'line-color': ['get', 'color']
      //   }
      // })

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

    let location = { id: currId, address: address, lng: lng, lat: lat, marker: marker, color: markerColor, travelbudget: 10}

    locations.value = [...locations.value, location]

    FetchIsos(location)
  }

  async function updateBudget(id:number, minutes: number){
    const changedLocation: Location | undefined = locations.value.find((l) => l.id == id)
    if(!changedLocation) return

    changedLocation.travelbudget = minutes

    FetchIsos(changedLocation)
  }

  return { map, initMap, destroyMap, addLocation, locations, updateBudget}
})
