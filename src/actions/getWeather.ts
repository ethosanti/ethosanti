import { getTemperature } from "../api/weather.ts";
import { printError, printWarning, printWeather } from "../presentation/output.ts";
import { findCity } from "../storage/citiesStorage.ts";
import type { City } from "../types/City.ts";
import type { Settings, Unit } from "../types/Settings.ts";
import { NO_CITIES_MESSAGE } from "../utils/constants.ts";

async function getWeather(city: City, unit: Unit): Promise<void> {
  try {
    const temperature = await getTemperature(city, unit);
    printWeather(city, temperature, unit);
  } catch (error) {
    printError(error);
  }
}

export async function getDefaultCityWeather(settings: Settings): Promise<void> {
  const city = findCity(settings.cities, settings.defaultCity);

  if (!city) {
    printWarning("No hay ciudad default. Usa la opción 5 para establecerla.");
    return;
  }

  await getWeather(city, settings.unit);
}

export async function getAllCitiesWeather(settings: Settings): Promise<void> {
  if (settings.cities.length === 0) {
    printWarning(NO_CITIES_MESSAGE);
    return;
  }

  for (const city of settings.cities) {
    await getWeather(city, settings.unit);
  }
}
