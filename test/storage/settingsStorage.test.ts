import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { City } from "../../src/types/City.ts";
import { writeConfig } from "../../src/storage/config.ts";
import { loadSettings, saveSettings } from "../../src/storage/settingsStorage.ts";
import { setupTempConfig } from "../helpers/tempConfig.ts";
import type { TempConfig } from "../helpers/tempConfig.ts";

const ottawa: City = {
  name: "Ottawa",
  country: "Canadá",
  latitude: 45.41,
  longitude: -75.7,
};

let temp: TempConfig;

beforeEach(async () => {
  temp = await setupTempConfig();
});

afterEach(async () => {
  await temp.cleanup();
});

async function writeInvalidJson(): Promise<void> {
  await mkdir(dirname(temp.configPath), { recursive: true });
  await writeFile(temp.configPath, "{ roto", "utf8");
}

describe("loadSettings", () => {
  test("usa valores por defecto si el archivo no existe", async () => {
    await expect(loadSettings()).resolves.toEqual({
      unit: "celsius",
      defaultCity: null,
      cities: [],
    });
  });

  test("usa valores por defecto si el JSON es inválido", async () => {
    await writeInvalidJson();

    await expect(loadSettings()).resolves.toEqual({
      unit: "celsius",
      defaultCity: null,
      cities: [],
    });
  });

  test("usa valores por defecto si el contenido no es un objeto", async () => {
    await writeConfig("texto");

    await expect(loadSettings()).resolves.toEqual({
      unit: "celsius",
      defaultCity: null,
      cities: [],
    });
  });

  test("normaliza unidad, ciudad default y ciudades", async () => {
    await writeConfig({
      unit: "fahrenheit",
      defaultCity: "Ottawa",
      cities: [ottawa, { name: "Rota" }, { name: "Toronto", latitude: 43.7, longitude: -79.4 }],
    });

    await expect(loadSettings()).resolves.toEqual({
      unit: "fahrenheit",
      defaultCity: "Ottawa",
      cities: [ottawa, { name: "Toronto", latitude: 43.7, longitude: -79.4 }],
    });
  });

  test("convierte una unidad desconocida a celsius", async () => {
    await writeConfig({ unit: "kelvin", defaultCity: 42, cities: "Ottawa" });

    await expect(loadSettings()).resolves.toEqual({
      unit: "celsius",
      defaultCity: null,
      cities: [],
    });
  });
});

describe("saveSettings", () => {
  test("guarda y vuelve a cargar la configuración", async () => {
    const settings = {
      unit: "fahrenheit" as const,
      defaultCity: "Ottawa",
      cities: [ottawa],
    };

    await saveSettings(settings);

    await expect(loadSettings()).resolves.toEqual(settings);
  });
});
