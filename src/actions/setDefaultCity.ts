import { parseIndex } from "../presentation/input.ts";
import type { Prompt } from "../presentation/input.ts";
import { printCityList, printSuccess, printWarning } from "../presentation/output.ts";
import { setDefaultCity as persistDefaultCity } from "../storage/citiesStorage.ts";
import type { Settings } from "../types/Settings.ts";
import { NO_CITIES_MESSAGE } from "../utils/constants.ts";
import { formatCity } from "../utils/format.ts";

export async function setDefaultCity(settings: Settings, prompt: Prompt): Promise<void> {
  if (settings.cities.length === 0) {
    printWarning(NO_CITIES_MESSAGE);
    return;
  }

  printCityList(settings.cities);
  const input = await prompt.ask("  Número de ciudad default: ");
  const index = input === null ? null : parseIndex(input, settings.cities.length);
  const city = index === null ? undefined : settings.cities[index];

  if (!city) {
    printWarning("Número inválido.");
    return;
  }

  await persistDefaultCity(settings, city);
  printSuccess(`Ciudad default: ${formatCity(city)}.`);
}
