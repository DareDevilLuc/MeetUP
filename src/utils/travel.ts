export const modeLabels = { driving: 'by car', cycling: 'by bike', walking: 'on foot' }

export const toMinutes = (seconds: number) => Math.max(1, Math.round(seconds / 60))