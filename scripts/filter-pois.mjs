// only cafes and malls, with only the details the app shows
// Usage: node scripts/filter-pois.mjs path/to/points_of_interest.geojson
import { createReadStream, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const details = [
  'id',
  'name',
  'amenity',
  'shop',
  'opening_hours',
  'addr_full',
  'addr_street',
  'adm3_name',
  'adm4_name',
]

const places = []

// the big file has one place per line, so read it line by line
for await (const line of createInterface({ input: createReadStream(process.argv[2]) })) {
  if (!line.startsWith('{ "type": "Feature"')) continue

  const { geometry, properties } = JSON.parse(line.trim().replace(/,$/, ''))
  const isMeetupPlace = properties.shop === 'mall' || properties.amenity === 'cafe'
  if (geometry.type !== 'Point' || !isMeetupPlace) continue

  const used = details.filter((key) => properties[key]).map((key) => [key, properties[key]])
  places.push(
    JSON.stringify({ type: 'Feature', properties: Object.fromEntries(used), geometry }),
  )
}

writeFileSync(
  'public/meetup_pois.json',
  `{"type":"FeatureCollection","features":[\n${places.join(',\n')}\n]}\n`,
)
console.log(`Kept ${places.length} places`)