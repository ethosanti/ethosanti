import { bold, cyan, red, yellow } from "./colors.ts";
import type { City, Settings, Unit } from "./types.ts";

const WIDTH = 40;
const BAR = "═".repeat(WIDTH);
const TITLE = "WEATHER CLI";

function center(text: string): string {
  const padding = Math.max(0, Math.floor((WIDTH - text.length) / 2));
  return `${" ".repeat(padding)}${text}`;
}

export function unitLabel(unit: Unit): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function formatTemperature(value: number, unit: Unit): string {
  return `${value.toFixed(1)} ${unitLabel(unit)}`;
}

export function formatCity(city: City): string {
  return city.country ? `${city.name}, ${city.country}` : city.name;
}

export function renderMenu(settings: Settings): string {
  const options: ReadonlyArray<readonly [string, string]> = [
    ["1", "Clima de ciudad default"],
    ["2", `Clima de todas las ciudades (${settings.cities.length})`],
    ["3", "Buscar y agregar ciudad"],
    ["4", "Eliminar ciudad"],
    ["5", "Establecer ciudad default"],
    ["8", `Ajustes (${unitLabel(settings.unit)})`],
    ["9", "Salir"],
  ];

  const lines = [
    cyan(BAR),
    cyan(bold(center(TITLE))),
    cyan(BAR),
    ...options.map(([key, label]) => `  ${cyan(key)}. ${label}`),
    cyan(BAR),
  ];
  return `\n${lines.join("\n")}\n`;
}

export function renderWeather(city: City, temperature: number, unit: Unit): string {
  return [
    BAR,
    `  ${formatCity(city)}`,
    `  Temperatura: ${yellow(formatTemperature(temperature, unit))}`,
    BAR,
  ].join("\n");
}

export function renderCityList(cities: City[]): string {
  return cities
    .map((city, index) => `  ${cyan(String(index + 1))}. ${formatCity(city)}`)
    .join("\n");
}

export function printError(error: unknown): void {
  const message = error instanceof Error ? error.message : "Error inesperado.";
  process.stdout.write(`\n  ${red(message)}\n`);
}
