import { stdout } from "node:process";
import type { City } from "../types/City.ts";
import type { Unit } from "../types/Settings.ts";
import { cyan, green, red, yellow } from "../utils/colors.ts";
import { MENU_BAR } from "../utils/constants.ts";
import { formatCity, formatTemperature } from "../utils/format.ts";

export function printSuccess(message: string): void {
  stdout.write(`  ${green(message)}\n`);
}

export function printWarning(message: string): void {
  stdout.write(`  ${yellow(message)}\n`);
}

export function printError(error: unknown): void {
  const message = error instanceof Error ? error.message : "Error inesperado.";
  stdout.write(`\n  ${red(message)}\n`);
}

export function printWeather(city: City, temperature: number, unit: Unit): void {
  stdout.write(`\n${renderWeather(city, temperature, unit)}\n`);
}

export function printCityList(cities: City[]): void {
  stdout.write(`\n${renderCityList(cities)}\n`);
}

export function printFarewell(): Promise<void> {
  return new Promise((resolve) => {
    stdout.write(`\n  ${green("¡Hasta luego!")}\n`, () => resolve());
  });
}

function renderWeather(city: City, temperature: number, unit: Unit): string {
  return [
    MENU_BAR,
    `  ${formatCity(city)}`,
    `  Temperatura: ${yellow(formatTemperature(temperature, unit))}`,
    MENU_BAR,
  ].join("\n");
}

function renderCityList(cities: City[]): string {
  return cities
    .map((city, index) => `  ${cyan(String(index + 1))}. ${formatCity(city)}`)
    .join("\n");
}
