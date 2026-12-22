export interface Location{
  id: number,
  address: string
  lng: number,
  lat: number,
  marker: mapboxgl.Marker
  color: string
}
