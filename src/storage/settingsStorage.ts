import type { City } from "../types/City.ts";
import type { Settings } from "../types/Settings.ts";
import { readConfig, writeConfig } from "./config.ts";

function defaultSettings(): Settings {
  return { unit: "celsius", defaultCity: null, cities: [] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCity(value: unknown): value is City {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.latitude === "number" &&
    typeof value.longitude === "number" &&
    (value.country === undefined || typeof value.country === "string")
  );
}

function normalize(value: unknown): Settings {
  if (!isRecord(value)) {
    return defaultSettings();
  }

  return {
    unit: value.unit === "fahrenheit" ? "fahrenheit" : "celsius",
    defaultCity: typeof value.defaultCity === "string" ? value.defaultCity : null,
    cities: Array.isArray(value.cities) ? value.cities.filter(isCity) : [],
  };
}

export async function loadSettings(): Promise<Settings> {
  return normalize(await readConfig());
}

export async function saveSettings(settings: Settings): Promise<void> {
  await writeConfig(settings);
}
