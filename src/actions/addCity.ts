import { geocode } from "../api/geocoding.ts";
import type { Prompt } from "../presentation/input.ts";
import { printError, printSuccess, printWarning } from "../presentation/output.ts";
import { addCity as persistCity, hasCity } from "../storage/citiesStorage.ts";
import type { Settings } from "../types/Settings.ts";
import { formatCity } from "../utils/format.ts";

export async function addCity(settings: Settings, prompt: Prompt): Promise<void> {
  const name = await prompt.ask("\n  Nombre de la ciudad: ");

  if (name === null || name === "") {
    printWarning("El nombre no puede estar vacío.");
    return;
  }

  try {
    const city = await geocode(name);

    if (!city) {
      printWarning(`No se encontró "${name}".`);
      return;
    }

    if (hasCity(settings.cities, city)) {
      printWarning(`${formatCity(city)} ya está registrada.`);
      return;
    }

    await persistCity(settings, city);
    printSuccess(`Agregada: ${formatCity(city)}.`);
  } catch (error) {
    printError(error);
  }
}
