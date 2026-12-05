import { stdout } from "node:process";
import { green, yellow } from "./colors.ts";
import {
  formatCity,
  printError,
  renderCityList,
  renderMenu,
  renderWeather,
} from "./format.ts";
import { createPrompt } from "./prompt.ts";
import type { Prompt } from "./prompt.ts";
import { loadSettings, saveSettings } from "./storage.ts";
import type { City, Settings } from "./types.ts";
import { geocode, getTemperature } from "./weather.ts";

function findCity(cities: City[], name: string | null): City | undefined {
  return name === null ? undefined : cities.find((city) => city.name === name);
}

function isSamePlace(a: City, b: City): boolean {
  return (
    a.latitude.toFixed(2) === b.latitude.toFixed(2) &&
    a.longitude.toFixed(2) === b.longitude.toFixed(2)
  );
}

function parseIndex(input: string, length: number): number | null {
  const value = Number(input);
  if (!Number.isInteger(value) || value < 1 || value > length) {
    return null;
  }
  return value - 1;
}

async function showCity(city: City, settings: Settings): Promise<void> {
  try {
    const temperature = await getTemperature(city, settings.unit);
    stdout.write(`\n${renderWeather(city, temperature, settings.unit)}\n`);
  } catch (error) {
    printError(error);
  }
}

async function showDefaultCity(settings: Settings): Promise<void> {
  const city = findCity(settings.cities, settings.defaultCity);

  if (!city) {
    stdout.write(`\n  ${yellow("No hay ciudad default. Usa la opción 5 para establecerla.")}\n`);
    return;
  }

  await showCity(city, settings);
}

async function showAllCities(settings: Settings): Promise<void> {
  if (settings.cities.length === 0) {
    stdout.write(`\n  ${yellow("No hay ciudades registradas. Usa la opción 3 para agregar una.")}\n`);
    return;
  }

  for (const city of settings.cities) {
    await showCity(city, settings);
  }
}

async function addCity(settings: Settings, prompt: Prompt): Promise<void> {
  const name = await prompt.ask("\n  Nombre de la ciudad: ");

  if (name === null || name === "") {
    stdout.write(`  ${yellow("El nombre no puede estar vacío.")}\n`);
    return;
  }

  try {
    const city = await geocode(name);

    if (!city) {
      stdout.write(`  ${yellow(`No se encontró "${name}".`)}\n`);
      return;
    }

    if (settings.cities.some((saved) => isSamePlace(saved, city))) {
      stdout.write(`  ${yellow(`${formatCity(city)} ya está registrada.`)}\n`);
      return;
    }

    settings.cities.push(city);
    await saveSettings(settings);
    stdout.write(`  ${green(`Agregada: ${formatCity(city)}.`)}\n`);
  } catch (error) {
    printError(error);
  }
}

async function removeCity(settings: Settings, prompt: Prompt): Promise<void> {
  if (settings.cities.length === 0) {
    stdout.write(`\n  ${yellow("No hay ciudades registradas.")}\n`);
    return;
  }

  stdout.write(`\n${renderCityList(settings.cities)}\n`);
  const input = await prompt.ask("  Número a eliminar: ");
  const index = input === null ? null : parseIndex(input, settings.cities.length);

  if (index === null) {
    stdout.write(`  ${yellow("Número inválido.")}\n`);
    return;
  }

  const removed = settings.cities.splice(index, 1)[0];
  if (!removed) {
    return;
  }

  if (settings.defaultCity === removed.name) {
    settings.defaultCity = null;
  }

  await saveSettings(settings);
  stdout.write(`  ${green(`Eliminada: ${formatCity(removed)}.`)}\n`);
}

async function setDefaultCity(settings: Settings, prompt: Prompt): Promise<void> {
  if (settings.cities.length === 0) {
    stdout.write(`\n  ${yellow("No hay ciudades registradas. Usa la opción 3 para agregar una.")}\n`);
    return;
  }

  stdout.write(`\n${renderCityList(settings.cities)}\n`);
  const input = await prompt.ask("  Número de ciudad default: ");
  const index = input === null ? null : parseIndex(input, settings.cities.length);
  const city = index === null ? undefined : settings.cities[index];

  if (!city) {
    stdout.write(`  ${yellow("Número inválido.")}\n`);
    return;
  }

  settings.defaultCity = city.name;
  await saveSettings(settings);
  stdout.write(`  ${green(`Ciudad default: ${formatCity(city)}.`)}\n`);
}

async function toggleUnit(settings: Settings): Promise<void> {
  settings.unit = settings.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveSettings(settings);
  stdout.write(`  ${green(`Unidad: ${settings.unit === "celsius" ? "°C" : "°F"}.`)}\n`);
}

export async function runMenu(): Promise<void> {
  const prompt = createPrompt();
  const settings = await loadSettings();

  try {
    while (true) {
      stdout.write(renderMenu(settings));
      const option = await prompt.ask("  Selecciona una opción: ");

      if (option === null) {
        return;
      }

      switch (option) {
        case "1":
          await showDefaultCity(settings);
          break;
        case "2":
          await showAllCities(settings);
          break;
        case "3":
          await addCity(settings, prompt);
          break;
        case "4":
          await removeCity(settings, prompt);
          break;
        case "5":
          await setDefaultCity(settings, prompt);
          break;
        case "8":
          await toggleUnit(settings);
          break;
        case "9":
          return;
        default:
          stdout.write(`\n  ${yellow("Opción inválida.")}\n`);
      }
    }
  } finally {
    prompt.close();
  }
}
