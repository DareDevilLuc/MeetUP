import { Bike, Car, Footprints } from '@lucide/vue'
import type { TravelMode } from '@/types/Location'

export const modeLabels = { driving: 'by car', cycling: 'by bike', walking: 'on foot' }

export const modeIcons = { driving: Car, cycling: Bike, walking: Footprints }

export const modes: { value: TravelMode; label: string; icon: typeof Car }[] = [
  { value: 'driving', label: 'Car', icon: modeIcons.driving },
  { value: 'cycling', label: 'Bike', icon: modeIcons.cycling },
  { value: 'walking', label: 'Walk', icon: modeIcons.walking },
]

export const toMinutes = (seconds: number) => Math.max(1, Math.round(seconds / 60))