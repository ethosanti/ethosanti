import { printCityList, printWarning } from "../presentation/output.ts";
import type { Settings } from "../types/Settings.ts";
import { NO_CITIES_MESSAGE } from "../utils/constants.ts";

export async function listCities(settings: Settings): Promise<void> {
  if (settings.cities.length === 0) {
    printWarning(NO_CITIES_MESSAGE);
    return;
  }

  printCityList(settings.cities);
}
