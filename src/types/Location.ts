import type { Feature, Polygon } from 'geojson'

export type TravelMode = 'driving' | 'cycling' | 'walking'

export interface Location{
  id: number,
  name: string
  address: string
  lng: number,
  lat: number,
  marker: mapboxgl.Marker
  color: string
  travelbudget: number,
  travelMode: TravelMode
  iso?: Feature<Polygon>
}

export interface POIProperties {
  id: string
  name?: string
  amenity?: string
  shop?: string
  opening_hours?: string
  addr_full?: string
  addr_street?: string
  adm3_name?: string
  adm4_name?: string
}