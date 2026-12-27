import { computed, nextTick, ref, shallowRef, createVNode, render } from 'vue'
import { defineStore } from 'pinia'
import mapboxgl, { Marker } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { Location, POIProperties, TravelMode } from '@/types/Location.ts'
import type { RankedPOI } from '@/types/RankedPOI'
import type { Feature, FeatureCollection, GeoJsonProperties, Geometry, MultiPolygon, Point, Polygon } from 'geojson'
import * as turf from '@turf/turf'
import LocationDetails from '@/components/LocationDetails.vue'
import { categoryIcons, getCategory, type CategoryFilter } from '@/utils/poi'

let HIGHLIGHT_COLORS = [
  '#4363d8', // blue
  '#e6194b', // red
  '#f58231', // orange
  '#ffc800', // yellow
  '#911eb4', // purple
  '#f032e6', // magenta
  '#9a6324', // brown
  '#3cb44b' // green
]

let INTERSECT_COLOR = '#0f766e' // teal
const urlBase = 'https://api.mapbox.com/isochrone/v1/mapbox/';
const MAX_MINUTES = 60

export const useMapStore = defineStore('map', () => {
  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
  const map = shallowRef<mapboxgl.Map | null>(null)

  const locations = shallowRef<Location[]>([])

  const isoError = ref('')

  const travelMode = ref<TravelMode>('driving')
  const noSharedArea = ref(false)
  let pendingIsos = 0

  // replaces the friend instead of editing it, so the page updates
  function patchLocation(id: number, changes: Partial<Location>) {
    locations.value = locations.value.map((l) => (l.id === id ? { ...l, ...changes } : l))
  }

  async function FetchIsos(id: number) {
    const location = locations.value.find((l) => l.id === id)
    if (!location) return
    
    const { lng, lat, color, name, travelbudget } = location
    const mode = travelMode.value
    let iso: Location['iso']
    let message = ''
    pendingIsos++

    try {
      const res = await fetch(`${urlBase}${mode}/${lng},${lat}?contours_minutes=${travelbudget}&contours_colors=${color.slice(1)}&polygons=true&access_token=${mapboxgl.accessToken}`)
      if (!res.ok) throw new Error(`Isochrone failed: ${res.status}`)
      iso = (await res.json()).features?.[0]
    } catch (error) {
      console.error(error)
      message = `Couldn't load the travel area for ${name}. Change the travel time to retry.`
    }

    pendingIsos--

    const current = locations.value.find((l) => l.id === id)
    if (current?.travelbudget === travelbudget && travelMode.value === mode) {
      patchLocation(id, { iso })
      if (message) isoError.value = message
    }

    if (!pendingIsos) drawIsos()
  }

  function drawIsos(){
    const features: Feature<Polygon>[] = []
    for(const l of locations.value){
      if(l.iso) features.push(l.iso)
    }

    map.value?.getSource<mapboxgl.GeoJSONSource>('iso')?.setData({type: 'FeatureCollection', features})
    getIntersection()
  }

  function getIntersection(){
    const features = locations.value.flatMap(location => location.iso ?? [])
    const allLoaded = features.length === locations.value.length
    const canCompare = allLoaded && features.length >= 2
    const overlap = canCompare ? turf.intersect(turf.featureCollection(features)) : null

    noSharedArea.value = canCompare && !overlap
    if (allLoaded) isoError.value = ''

    map.value?.getSource<mapboxgl.GeoJSONSource>('intersectIso')?.setData(overlap ?? turf.featureCollection([]))

    getPois(overlap)
    fitAreas(features)
  }

  // zooms the map so every travel area is visible
  async function fitAreas(areas: Feature<Polygon>[]) {
    await nextTick() 
    if (!map.value || !areas.length) return

    const [west, south, east, north] = turf.bbox(turf.featureCollection(areas))
    map.value.resize()
    map.value.fitBounds([west, south, east, north], { padding: 40 })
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

  function openPoiPopup(item: RankedPOI) {
    if (!map.value) return

    const lngLat = item.poi.geometry.coordinates as [number, number]
    const { id } = item.poi.properties as POIProperties

    activePopup?.remove() // close current popup

    const container = document.createElement('div')
    const vnode = createVNode(LocationDetails, { item })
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

    selectedPoiId.value = id
    highlightPoi(id, true)

    activePopup.on('close', () => {
      render(null, container)
      activePopup = null
      selectedPoiId.value = null
      highlightPoi(id, false)
    })
  }

  const allPois = ref<Feature<Point>[]>([])
  const rankedPois = ref<RankedPOI[]>([])
  const isLoadingPois = ref(false)
  const poisError = ref('')
  const nextPoiIndex = ref(0)
  const hasMorePois = computed(() => nextPoiIndex.value < allPois.value.length)

  const hasOverlap = ref(false)
  const category = ref<CategoryFilter>('All')
  const selectedPoiId = ref<string | null>(null)
  let poisInArea: Feature<Point>[] = []

  // used by both the markers and the list
  function focusPoi(item: RankedPOI) {
    if (!map.value) return

    map.value.getContainer().scrollIntoView({ behavior: 'smooth', block: 'nearest' })

    map.value.flyTo({
      center: item.poi.geometry.coordinates as [number, number],
      zoom: Math.max(map.value.getZoom(), 15),
      offset: [0, 150],
      essential: true,
    })
    openPoiPopup(item)
  }

  function addPoiMarker(item: RankedPOI, currentMap: mapboxgl.Map) {
    const { poi } = item
    const { id, name } = poi.properties as POIProperties

    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'poi-marker'
    el.dataset.id = id
    el.setAttribute('aria-label', name ?? 'Unnamed location')
    el.classList.toggle('is-active', id === selectedPoiId.value)

    const dot = document.createElement('span')
    dot.className = 'poi-marker-dot'
    render(createVNode(categoryIcons[getCategory(poi)], { size: 14 }), dot)
    el.appendChild(dot)

    el.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation()
      focusPoi(item)
    })

    const marker = new mapboxgl.Marker({ element: el })
      .setLngLat(poi.geometry.coordinates as [number, number])
      .addTo(currentMap)

    poiMarkers.push(marker)
  }

  function highlightPoi(id: string, on: boolean) {
    poiMarkers
      .map((marker) => marker.getElement())
      .filter((el) => el.dataset.id === id)
      .forEach((el) => el.classList.toggle('is-active', on || id === selectedPoiId.value))
  }

  function clearPois() {
    activePopup?.remove()
    poiMarkers.forEach((marker) => marker.remove())
    poiMarkers.length = 0
    allPois.value = []
    rankedPois.value = []
    nextPoiIndex.value = 0
    poisError.value = ''
    isLoadingPois.value = false
  }

  async function getPois(overlap: Feature<Polygon | MultiPolygon> | null) {
    const currentMap = map.value
    latestOverlap = overlap
    hasOverlap.value = Boolean(overlap)
    poisInArea = []
    clearPois()
    if (!overlap || !currentMap) return

    isLoadingPois.value = true

    try {
      const pois = await loadMeetupPois()

      if (overlap !== latestOverlap || currentMap !== map.value) return

      const center = turf.centroid(overlap)
      poisInArea = pois
        .filter((poi) => turf.booleanPointInPolygon(poi, overlap))
        .sort((a, b) => turf.distance(center, a) - turf.distance(center, b))
    } catch (error) {
      console.error(error)
      if (overlap === latestOverlap) {
        isLoadingPois.value = false
        poisError.value = "Couldn't load places. Change a travel budget to retry."
      }
      return
    }

    showPois()
  }

  function showPois() {
    clearPois()
    allPois.value = poisInArea.filter(
      (poi) => category.value === 'All' || getCategory(poi) === category.value,
    )
    loadMorePois()
  }

  function setCategory(value: CategoryFilter) {
    category.value = value
    if (poisInArea.length) showPois()
  }

  async function loadMorePois() {
    const currentMap = map.value
    const pois = allPois.value
    if (isLoadingPois.value || !currentMap || !hasMorePois.value) return

    // false once the area, filter or map has changed
    const isCurrent = () => pois === allPois.value && currentMap === map.value

    // Mapbox allows 25 points per request, and each friend uses one
    const batchSize = Math.min(20, 25 - locations.value.length)
    const batch = pois.slice(nextPoiIndex.value, nextPoiIndex.value + batchSize)

    isLoadingPois.value = true
    poisError.value = ''

    try {
      const newRankings = await rankPois(batch)
      if (!isCurrent()) return

      nextPoiIndex.value += batch.length
      rankedPois.value.push(...newRankings)
      rankedPois.value.sort((a, b) => a.maxTime - b.maxTime)
      newRankings.forEach((item) => addPoiMarker(item, currentMap))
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
    `https://api.mapbox.com/directions-matrix/v1/mapbox/${travelMode.value}/` +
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
      times,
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
          'fill-opacity': 0.12
        }
      }, 'poi-label')

      map.value?.addLayer({
        id: 'isoOutlineLayer',
        type: 'line',
        source: 'iso',
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 2,
          'line-opacity': 0.9
        }
      }, 'poi-label')

      map.value?.addLayer({
        id: 'intersectLayer',
        type: 'fill',
        source: 'intersectIso',
        layout: {},
        paint: {
          'fill-color': INTERSECT_COLOR,
          'fill-opacity': 0.35
        }
      }, 'poi-label')

      map.value?.addLayer({
        id: 'intersectOutlineLayer',
        type: 'line',
        source: 'intersectIso',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-width': 2.5,
          'line-color': INTERSECT_COLOR
        }
      }, 'poi-label')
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

    // the lowest number nobody is using, so a deleted friend's number is free again
    let id = 1
    while (locations.value.some((l) => l.id === id)) id++

    const markerColor = HIGHLIGHT_COLORS[(id - 1) % HIGHLIGHT_COLORS.length] ?? '#4363d8'
    const marker = new Marker({ color: markerColor })
      .setLngLat([lng, lat])
      .addTo(map.value)

    const location: Location = { id, name: `Friend ${id}`, address, lng, lat, marker, color: markerColor, travelbudget: 15 }

    locations.value = [...locations.value, location]

    FetchIsos(id)
  }
  
  function renameLocation(id: number, name: string) {
    patchLocation(id, { name: name.trim() || `Friend ${id}` })
  }

  function updateBudget(id: number, minutes: number) {
    const location = locations.value.find((l) => l.id === id)
    if (!location || (location.travelbudget === minutes && location.iso)) return

    // replaces the friend instead of editing it, so the page updates
    patchLocation(id, { travelbudget: minutes })
    FetchIsos(id)
  }

  function extendEveryone(minutes: number) {
    locations.value.forEach((l) =>
    updateBudget(l.id, Math.min(l.travelbudget + minutes, MAX_MINUTES)),
    )
  }

  function setTravelMode(mode: TravelMode) {
    travelMode.value = mode
    locations.value.forEach((l) => FetchIsos(l.id))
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

  return { map, initMap, destroyMap, addLocation, removeLocation, drawLocations, locations, renameLocation, updateBudget, extendEveryone, travelMode, setTravelMode, noSharedArea, isoError, focusPoi, highlightPoi, selectedPoiId, hasOverlap, category, setCategory, allPois, loadMorePois, rankedPois, isLoadingPois, poisError, hasMorePois }
})
