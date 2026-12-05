import type { City } from "../types/City.ts";
import type { Unit } from "../types/Settings.ts";

export function unitLabel(unit: Unit): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function formatTemperature(value: number, unit: Unit): string {
  return `${value.toFixed(1)} ${unitLabel(unit)}`;
}

export function formatCity(city: City): string {
  return city.country ? `${city.name}, ${city.country}` : city.name;
}
