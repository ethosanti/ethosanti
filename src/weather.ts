import type { City, ForecastResponse, GeocodingResponse, Unit } from "./types.ts";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const TIMEOUT_MS = 10_000;

async function fetchJson<T>(url: URL): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new Error("No se pudo conectar con OpenMeteo.");
  }

  if (!response.ok) {
    throw new Error(`OpenMeteo respondió con estado ${response.status}.`);
  }

  return (await response.json()) as T;
}

export async function geocode(name: string): Promise<City | null> {
  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", name);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "es");
  url.searchParams.set("format", "json");

  const data = await fetchJson<GeocodingResponse>(url);
  const match = data.results?.[0];

  if (!match || typeof match.latitude !== "number" || typeof match.longitude !== "number") {
    return null;
  }

  return {
    name: match.name,
    country: match.country,
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

export async function getTemperature(city: City, unit: Unit): Promise<number> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", String(city.latitude));
  url.searchParams.set("longitude", String(city.longitude));
  url.searchParams.set("current", "temperature_2m");
  url.searchParams.set("temperature_unit", unit);

  const data = await fetchJson<ForecastResponse>(url);
  const temperature = data.current?.temperature_2m;

  if (typeof temperature !== "number") {
    throw new Error("La respuesta de OpenMeteo no incluye temperatura.");
  }

  return temperature;
}
