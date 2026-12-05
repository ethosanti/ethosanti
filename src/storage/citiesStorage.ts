import type { City } from "../types/City.ts";
import type { Settings } from "../types/Settings.ts";
import { saveSettings } from "./settingsStorage.ts";

export function findCity(cities: City[], name: string | null): City | undefined {
  return name === null ? undefined : cities.find((city) => city.name === name);
}

function isSamePlace(a: City, b: City): boolean {
  return (
    a.latitude.toFixed(2) === b.latitude.toFixed(2) &&
    a.longitude.toFixed(2) === b.longitude.toFixed(2)
  );
}

export function hasCity(cities: City[], city: City): boolean {
  return cities.some((saved) => isSamePlace(saved, city));
}

export async function addCity(settings: Settings, city: City): Promise<void> {
  settings.cities.push(city);
  await saveSettings(settings);
}

export async function removeCityAt(settings: Settings, index: number): Promise<City | undefined> {
  const removed = settings.cities.splice(index, 1)[0];

  if (!removed) {
    return undefined;
  }

  if (settings.defaultCity === removed.name) {
    settings.defaultCity = null;
  }

  await saveSettings(settings);
  return removed;
}

export async function setDefaultCity(settings: Settings, city: City): Promise<void> {
  settings.defaultCity = city.name;
  await saveSettings(settings);
}
