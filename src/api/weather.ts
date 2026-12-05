import type { City } from "../types/City.ts";
import type { Unit } from "../types/Settings.ts";
import type { ForecastResponse } from "../types/Weather.ts";
import { FORECAST_URL } from "../utils/constants.ts";
import { fetchJson } from "./client.ts";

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
