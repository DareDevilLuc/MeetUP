import type { Feature, Point } from "geojson"
import type { TravelMode } from "./Location"

export type RankedPOI = {
  poi: Feature<Point>
  times: number[]
  modes: TravelMode[] // how each friend travels, in the same order as times
  maxTime: number
}