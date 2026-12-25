import { reactive, ref } from 'vue'

// Placeholder data until the backend can supply real groups and travel times
export const travelModes = ['Walk', 'Commute', 'Motorbike', 'Car'] as const
export type TravelMode = (typeof travelModes)[number]
export type LngLat = [number, number]

export interface Friend {
  name: string
  color: string
  mode: TravelMode
  position: LngLat
  area?: string // unset until the friend shares a location
}

export interface Spot {
  id: number
  name: string
  position: LngLat
  minutes: number[] // same order as friends
}

export const groupName = 'Saturday catch-up'
export const inviteLink = 'meetUP.app/j/K7Q2'
export const meetingLabel = 'Sat, Dec 26 · 3:00 PM'
const meetingTime = new Date(2026, 11, 26, 15)

export const friends = reactive<Friend[]>([
  {
    name: 'Ana',
    color: '#e4572e',
    mode: 'Motorbike',
    position: [123.911, 10.37],
    area: 'Talamban',
  },
  { name: 'Ben', color: '#3a6ea5', mode: 'Commute', position: [123.94, 10.333], area: 'Mandaue' },
  {
    name: 'Carlo',
    color: '#8e5bb5',
    mode: 'Commute',
    position: [123.849, 10.245],
    area: 'Talisay',
  },
  { name: 'Dani', color: '#b7791f', mode: 'Car', position: [123.872, 10.336] },
])

export const spots: Spot[] = [
  {
    id: 1,
    name: 'Café · Cebu Business Park',
    position: [123.905, 10.318],
    minutes: [24, 22, 28, 18],
  },
  { id: 2, name: 'Food park · Mabolo', position: [123.918, 10.323], minutes: [30, 27, 29, 25] },
  { id: 3, name: 'Mall · N. Escario', position: [123.896, 10.317], minutes: [20, 17, 34, 14] },
]

export const selectedSpot = ref(spots[0]!)

export function tripSummary({ minutes }: Spot) {
  const longest = Math.max(...minutes)
  return `Longest trip ${longest} min · Gap ${longest - Math.min(...minutes)} min`
}

export function leaveTime(minutes: number) {
  return new Date(meetingTime.getTime() - minutes * 60_000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}
