import type { City } from "../types/City.ts";
import type { GeocodingResponse } from "../types/Weather.ts";
import { GEOCODING_URL } from "../utils/constants.ts";
import { fetchJson } from "./client.ts";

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
