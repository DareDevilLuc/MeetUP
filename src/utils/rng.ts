import { POIColors } from "@/types/Colors";

export function getRandomInt(min: number, max: number): number {
  const minCeiled = Math.ceil(min);
  const maxFloored = Math.floor(max);
  return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
}

export function getRandomPOIColor(): string {
    const color = POIColors.get(getRandomInt(0, POIColors.size - 1));

    if (color) {
        return color;
    }

    return 'red'; // red is default because why not
}