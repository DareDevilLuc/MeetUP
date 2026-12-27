import { computed, ref, shallowRef, createVNode, render } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Location, POIProperties } from '@/types/Location.ts'
import type { RankedPOI } from '@/types/RankedPOI'
import type { Feature, FeatureCollection, GeoJsonProperties, Geometry, MultiPolygon, Point, Polygon } from 'geojson'
import * as turf from '@turf/turf'
import { getRandomPOIColor } from '@/utils/rng'
import LocationDetails from '@/components/LocationDetails.vue'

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

let INTERSECT_COLOR = '#8B4000' // dark orange 
let currId = 0
const urlBase = 'https://api.mapbox.com/isochrone/v1/mapbox/';
let profile = 'driving'

export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)

  const locations = shallowRef<Location[]>([])

  const isoError = ref('')

  async function FetchIsos(location: Location) {
    const minutes = location.travelbudget
    let iso: Location['iso']
    let message = ''

    try {
      const res = await fetch(`${urlBase}${profile}/${location.lng},${location.lat}?contours_minutes=${minutes}&contours_colors=${location.color.slice(1)}&polygons=true&access_token=${mapboxgl.accessToken}`)
      if (!res.ok) throw new Error(`Isochrone failed: ${res.status}`)
      iso = (await res.json()).features?.[0]
    } catch (error) {
      console.error(error)
      message = `Couldn't load the travel area for ${location.address}. Change the budget to retry.`
    }

    if (location.travelbudget !== minutes) return
    location.iso = iso
    if (message || locations.value.every((l) => l.iso)) isoError.value = message
    drawIsos()
  }

  function drawIsos(){
    const features: Feature<Polygon>[] = []
    for(const l of locations.value){
      if(l.iso) features.push(l.iso)
    }

    console.log(locations)

    map.value?.getSource<mapboxgl.GeoJSONSource>('iso')?.setData({type: 'FeatureCollection', features})
    getIntersection()
  }

  function getIntersection(){
    const features = locations.value.flatMap(location => location.iso ?? [])
    const overlap = features.length < 2 || features.length < locations.value.length ? null : turf.intersect(turf.featureCollection(features))

    map.value?.getSource<mapboxgl.GeoJSONSource>('intersectIso')?.setData(overlap ?? turf.featureCollection([]))

    getPois(overlap)
  }

  const poiMarkers: mapboxgl.Marker[] = []

  let latestOverlap: Feature<Polygon | MultiPolygon> | null = null
  let meetupPois: Promise<Feature<Point>[]> | undefined

  // the file is large, so load it once and keep only malls and cafes
  function loadMeetupPois() {
    meetupPois ??= fetch('/points_of_interest.geojson')
      .then((res) => res.json())
      .then((pois: FeatureCollection) => pois.features.filter((f): f is Feature<Point> =>
        f.geometry.type === 'Point' && (f.properties?.shop === 'mall' || f.properties?.amenity === 'cafe')))
      .catch((error) => {
        meetupPois = undefined // allow a retry
        throw error
      })
    return meetupPois
  }

  // for the popup when markers are clicked
  let activePopup: mapboxgl.Popup | null = null

  function openPoiPopup(lngLat: [number, number], properties: POIProperties) {
    if (!map.value) return

    activePopup?.remove() // close current popup

    const container = document.createElement('div')
    const vnode = createVNode(LocationDetails, { poi: properties, lngLat: lngLat })
    render(vnode, container)

    activePopup = new mapboxgl.Popup({
      offset: 20,
      anchor: 'bottom',
      closeButton: true,
      closeOnClick: true,
      className: 'poi-popup',
            maxWidth: '320px',
    })
      .setLngLat(lngLat)
      .setDOMContent(container)
      .addTo(map.value)

    activePopup.on('close', () => {
      render(null, container)
      activePopup = null
    })
  }

  const allPois = ref<Feature<Point>[]>([])
  const rankedPois = ref<RankedPOI[]>([])
  const isLoadingPois = ref(false)
  const poisError = ref('')
  const nextPoiIndex = ref(0)
  const hasMorePois = computed(() => nextPoiIndex.value < allPois.value.length)

  // used by both the markers and the list
  function focusPoi(poi: Feature<Point>) {
    if (!map.value) return
    const lngLat = poi.geometry.coordinates as [number, number]

    map.value.flyTo({
      center: lngLat,
      zoom: Math.max(map.value.getZoom(), 15),
      offset: [0, 150],
      essential: true,
    })
    openPoiPopup(lngLat, poi.properties as POIProperties)
  }

  function addPoiMarker(poi: Feature<Point>, currentMap: mapboxgl.Map) {
    const el = document.createElement('div')
    el.className = 'poi-marker'

    const dot = document.createElement('div')
    dot.className = 'poi-marker-dot'
    dot.style.backgroundColor = getRandomPOIColor()
    el.appendChild(dot)

    el.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation()
      focusPoi(poi)
    })

    const marker = new mapboxgl.Marker({ element: el })
      .setLngLat(poi.geometry.coordinates as [number, number])
      .addTo(currentMap)

    poiMarkers.push(marker)
  }

  function clearPoiMarkers() {
    poiMarkers.forEach((marker) => marker.remove())
    poiMarkers.length = 0
  }

  async function getPois(overlap: Feature<Polygon | MultiPolygon> | null) {
    const currentMap = map.value
    latestOverlap = overlap
    activePopup?.remove()
    clearPoiMarkers()
    allPois.value = []
    rankedPois.value = []
    nextPoiIndex.value = 0
    poisError.value = ''
    isLoadingPois.value = false
    if (!overlap || !currentMap) return

    try {
      const pois = await loadMeetupPois()

      if (overlap !== latestOverlap || currentMap !== map.value) return

      const center = turf.centroid(overlap)
      allPois.value = pois
        .filter((poi) => turf.booleanPointInPolygon(poi, overlap))
        .sort((a, b) => turf.distance(center, a) - turf.distance(center, b))
    } catch (error) {
      console.error(error)
      if (overlap === latestOverlap) {
        poisError.value = "Couldn't load places. Change a travel budget to retry."
      }
      return
    }

    await loadMorePois()
  }

  async function loadMorePois() {
    const currentMap = map.value
    const overlap = latestOverlap
    if (isLoadingPois.value || !currentMap || !hasMorePois.value) return

    // false once the shared area or the map has changed
    const isCurrent = () => overlap === latestOverlap && currentMap === map.value

    // Mapbox allows 25 points per request, and each friend uses one
    const batchSize = Math.min(20, 25 - locations.value.length)
    const batch = allPois.value.slice(nextPoiIndex.value, nextPoiIndex.value + batchSize)

    isLoadingPois.value = true
    poisError.value = ''

    try {
      const newRankings = await rankPois(batch)
      if (!isCurrent()) return

      nextPoiIndex.value += batch.length
      rankedPois.value.push(...newRankings)
      rankedPois.value.sort((a, b) => a.maxTime - b.maxTime)

      clearPoiMarkers()
      rankedPois.value.forEach((item) => addPoiMarker(item.poi, currentMap))
    } catch (error) {
      console.error(error)
      if (isCurrent()) poisError.value = "Couldn't get travel times. Please try again."
    } finally {
      if (isCurrent()) isLoadingPois.value = false
    }
  }

async function rankPois(batch: Feature<Point>[]) {
  const friends = locations.value

  const coordinates = [
    ...friends.map(friend => [friend.lng, friend.lat]),
    ...batch.map(poi => poi.geometry.coordinates)
  ]

  const sources = friends.map((_, i) => i).join(';')

  const destinations = batch
    .map((_, i) => friends.length + i)
    .join(';')

  const url =
    `https://api.mapbox.com/directions-matrix/v1/mapbox/${profile}/` +
    coordinates.map(coord => coord.join(',')).join(';') +
    `?sources=${sources}&destinations=${destinations}` +
    `&annotations=duration&access_token=${mapboxgl.accessToken}`

  const response = await fetch(url)
  if (!response.ok) throw new Error('Matrix API request failed')

  const data = await response.json()

  return batch.flatMap((poi, index) => {
    const times = data.durations.map(
      (row: (number | null)[]) => row[index]
    )

    // Ignore POIs that cannot be reached by everyone.
    if (times.some((time: number | null) => time === null)) {
      return []
    }

    return [{
      poi,
      maxTime: Math.max(...times as number[])
    }]
  })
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

    })
  }

  // puts saved pins and areas on a newly created map
  function drawLocations() {
    const currentMap = map.value
    if (!currentMap) return
    locations.value.forEach((location) => location.marker.addTo(currentMap))
    drawIsos()
  }

  function destroyMap() {
    map.value?.remove()
    map.value = null
  }

  function addLocation(lng: number, lat: number, address: string) {
    if (!map.value) return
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

  function removeLocation(id: number) {
    const target = locations.value.find((l) => l.id === id)
    if (!target) return

    target.marker.remove()

    locations.value = locations.value.filter((l) => l.id !== id)

    drawIsos()

    if (locations.value.length < 2) {
      map.value?.getSource<mapboxgl.GeoJSONSource>('intersectIso')?.setData({
        type: 'Feature',
        properties: {},
        geometry: { type: 'Polygon', coordinates: [] }
      })
      poiMarkers.forEach((marker) => marker.remove())
      poiMarkers.length = 0
      rankedPois.value = []
      rankedPois.value.length = 0
    }
  }

  return { map, initMap, destroyMap, addLocation, removeLocation, drawLocations, locations, updateBudget, isoError, focusPoi, loadMorePois, rankedPois, isLoadingPois, poisError, hasMorePois }
})
