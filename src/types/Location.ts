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
  iso?: Feature<Polygon>
}

export interface POIProperties {
  id: string;
  name: string | null;
  name_en: string | null;
  name_fil: string | null;
  name_latin: string | null;
  amenity: string | null;
  man_made: string | null;
  shop: string | null;
  tourism: string | null;
  opening_hours: string | null;
  beds: number | string | null;
  rooms: number | string | null;
  addr_full: string | null;
  addr_housenumber: string | null;
  addr_street: string | null;
  addr_city: string | null;
  source: string | null;
  adm0_pcode: string | null;
  adm0_name: string | null;
  adm1_pcode: string | null;
  adm1_name: string | null;
  adm2_pcode: string | null;
  adm2_name: string | null;
  adm3_pcode: string | null;
  adm3_name: string | null;
  adm4_pcode: string | null;
  adm4_name: string | null;
}