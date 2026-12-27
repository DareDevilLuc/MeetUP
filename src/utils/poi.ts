import { Coffee, ShoppingBag } from '@lucide/vue'
import type { Feature, Point } from 'geojson'

export type PoiCategory = 'Cafe' | 'Mall'
export type CategoryFilter = 'All' | PoiCategory

export const categoryIcons = { Cafe: Coffee, Mall: ShoppingBag }

export function getCategory(poi: Feature<Point>): PoiCategory {
    return poi.properties?.shop === 'mall' ? 'Mall' : 'Cafe'
}