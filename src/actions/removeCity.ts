import { parseIndex } from "../presentation/input.ts";
import type { Prompt } from "../presentation/input.ts";
import { printCityList, printSuccess, printWarning } from "../presentation/output.ts";
import { removeCityAt } from "../storage/citiesStorage.ts";
import type { Settings } from "../types/Settings.ts";
import { formatCity } from "../utils/format.ts";

export async function removeCity(settings: Settings, prompt: Prompt): Promise<void> {
  if (settings.cities.length === 0) {
    printWarning("No hay ciudades registradas.");
    return;
  }

  printCityList(settings.cities);
  const input = await prompt.ask("  Número a eliminar: ");
  const index = input === null ? null : parseIndex(input, settings.cities.length);

  if (index === null) {
    printWarning("Número inválido.");
    return;
  }

  const removed = await removeCityAt(settings, index);

  if (!removed) {
    return;
  }

  printSuccess(`Eliminada: ${formatCity(removed)}.`);
}
