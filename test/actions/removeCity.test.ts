import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { removeCity } from "../../src/actions/removeCity.ts";
import { loadSettings } from "../../src/storage/settingsStorage.ts";
import type { City } from "../../src/types/City.ts";
import type { Settings } from "../../src/types/Settings.ts";
import type { CapturedOutput } from "../helpers/console.ts";
import { captureStdout } from "../helpers/console.ts";
import { createFakePrompt } from "../helpers/prompt.ts";
import { setupTempConfig } from "../helpers/tempConfig.ts";
import type { TempConfig } from "../helpers/tempConfig.ts";

const ottawa: City = {
  name: "Ottawa",
  country: "Canadá",
  latitude: 45.41,
  longitude: -75.7,
};

const toronto: City = {
  name: "Toronto",
  country: "Canadá",
  latitude: 43.7,
  longitude: -79.4,
};

let temp: TempConfig;
let captured: CapturedOutput;

beforeEach(async () => {
  temp = await setupTempConfig();
  captured = captureStdout();
});

afterEach(async () => {
  captured.restore();
  await temp.cleanup();
});

function createSettings(overrides: Partial<Settings> = {}): Settings {
  return { unit: "celsius", defaultCity: null, cities: [], ...overrides };
}

describe("removeCity", () => {
  test("advierte cuando no hay ciudades", async () => {
    await removeCity(createSettings(), createFakePrompt(["1"]));

    expect(captured.text()).toContain("No hay ciudades registradas.");
  });

  test("advierte cuando el número no es válido", async () => {
    await removeCity(createSettings({ cities: [ottawa] }), createFakePrompt(["0"]));

    expect(captured.text()).toContain("Número inválido.");
  });

  test("advierte cuando no hay entrada", async () => {
    await removeCity(createSettings({ cities: [ottawa] }), createFakePrompt([null]));

    expect(captured.text()).toContain("Número inválido.");
  });

  test("elimina la ciudad seleccionada y la persiste", async () => {
    const settings = createSettings({ cities: [ottawa, toronto] });

    await removeCity(settings, createFakePrompt(["2"]));

    expect(captured.text()).toContain("Eliminada: Toronto, Canadá.");
    expect(settings.cities).toEqual([ottawa]);
    await expect(loadSettings()).resolves.toEqual(settings);
  });

  test("limpia la ciudad default cuando se elimina", async () => {
    const settings = createSettings({ defaultCity: "Ottawa", cities: [ottawa, toronto] });

    await removeCity(settings, createFakePrompt(["1"]));

    expect(settings.defaultCity).toBeNull();
    await expect(loadSettings()).resolves.toEqual(settings);
  });
});
