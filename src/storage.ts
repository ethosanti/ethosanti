import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import type { City, Settings } from "./types.ts";

function defaultSettings(): Settings {
  return { unit: "celsius", defaultCity: null, cities: [] };
}

function configDir(): string {
  if (process.platform === "win32") {
    const appData = Bun.env.APPDATA ?? join(homedir(), "AppData", "Roaming");
    return join(appData, "weather-cli");
  }

  const configHome = Bun.env.XDG_CONFIG_HOME ?? join(homedir(), ".config");
  return join(configHome, "weather-cli");
}

function configPath(): string {
  return join(configDir(), "config.json");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCity(value: unknown): value is City {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.latitude === "number" &&
    typeof value.longitude === "number" &&
    (value.country === undefined || typeof value.country === "string")
  );
}

function normalize(value: unknown): Settings {
  if (!isRecord(value)) {
    return defaultSettings();
  }

  return {
    unit: value.unit === "fahrenheit" ? "fahrenheit" : "celsius",
    defaultCity: typeof value.defaultCity === "string" ? value.defaultCity : null,
    cities: Array.isArray(value.cities) ? value.cities.filter(isCity) : [],
  };
}

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await readFile(configPath(), "utf8");
    return normalize(JSON.parse(raw));
  } catch {
    return defaultSettings();
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await mkdir(configDir(), { recursive: true });
  await writeFile(configPath(), `${JSON.stringify(settings, null, 2)}\n`, "utf8");
}
