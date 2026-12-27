import type { Feature, Point } from "geojson"

export type RankedPOI = {
  poi: Feature<Point>
  times: number[]
  maxTime: number
}
