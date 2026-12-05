import { stdout } from "node:process";
import { addCity } from "../actions/addCity.ts";
import { getAllCitiesWeather, getDefaultCityWeather } from "../actions/getWeather.ts";
import { listCities } from "../actions/listCities.ts";
import { removeCity } from "../actions/removeCity.ts";
import { setDefaultCity } from "../actions/setDefaultCity.ts";
import { toggleUnit } from "../actions/toggleUnit.ts";
import { loadSettings } from "../storage/settingsStorage.ts";
import type { MenuOption } from "../types/MenuOption.ts";
import type { Settings } from "../types/Settings.ts";
import { bold, cyan } from "../utils/colors.ts";
import { MENU_BAR, MENU_TITLE, MENU_WIDTH } from "../utils/constants.ts";
import { unitLabel } from "../utils/format.ts";
import { createPrompt } from "./input.ts";
import type { Prompt } from "./input.ts";
import { printFarewell, printWarning } from "./output.ts";

function center(text: string): string {
  const padding = Math.max(0, Math.floor((MENU_WIDTH - text.length) / 2));
  return `${" ".repeat(padding)}${text}`;
}

function buildMenu(
  settings: Settings,
  prompt: Prompt,
  onExit: () => void,
): MenuOption[] {
  return [
    {
      key: "1",
      label: "Clima de ciudad default",
      run: () => getDefaultCityWeather(settings),
    },
    {
      key: "2",
      label: `Clima de todas las ciudades (${settings.cities.length})`,
      run: () => getAllCitiesWeather(settings),
    },
    {
      key: "3",
      label: "Buscar y agregar ciudad",
      run: () => addCity(settings, prompt),
    },
    {
      key: "4",
      label: "Eliminar ciudad",
      run: () => removeCity(settings, prompt),
    },
    {
      key: "5",
      label: "Establecer ciudad default",
      run: () => setDefaultCity(settings, prompt),
    },
    {
      key: "6",
      label: "Listar ciudades",
      run: () => listCities(settings),
    },
    {
      key: "8",
      label: `Ajustes (${unitLabel(settings.unit)})`,
      run: () => toggleUnit(settings),
    },
    {
      key: "9",
      label: "Salir",
      run: async () => {
        onExit();
      },
    },
  ];
}

function renderMenu(options: MenuOption[]): string {
  const lines = [
    cyan(MENU_BAR),
    cyan(bold(center(MENU_TITLE))),
    cyan(MENU_BAR),
    ...options.map((option) => `  ${cyan(option.key)}. ${option.label}`),
    cyan(MENU_BAR),
  ];
  return `\n${lines.join("\n")}\n`;
}

export async function runMenu(): Promise<void> {
  const prompt = createPrompt();
  const settings = await loadSettings();
  let shouldExit = false;

  try {
    while (!shouldExit) {
      const options = buildMenu(settings, prompt, () => {
        shouldExit = true;
      });

      stdout.write(renderMenu(options));
      const selected = await prompt.ask("  Selecciona una opción: ");

      if (selected === null) {
        break;
      }

      const option = options.find((candidate) => candidate.key === selected);

      if (!option) {
        printWarning("Opción inválida.");
        continue;
      }

      await option.run();
    }
  } finally {
    prompt.close();
  }

  await printFarewell();
  process.exit(0);
}
