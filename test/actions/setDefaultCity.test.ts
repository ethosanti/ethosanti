import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { setDefaultCity } from "../../src/actions/setDefaultCity.ts";
import { loadSettings } from "../../src/storage/settingsStorage.ts";
import type { City } from "../../src/types/City.ts";
import type { Settings } from "../../src/types/Settings.ts";
import { NO_CITIES_MESSAGE } from "../../src/utils/constants.ts";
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

describe("setDefaultCity", () => {
  test("advierte cuando no hay ciudades", async () => {
    await setDefaultCity(createSettings(), createFakePrompt(["1"]));

    expect(captured.text()).toContain(NO_CITIES_MESSAGE);
  });

  test("advierte cuando el número no es válido", async () => {
    await setDefaultCity(createSettings({ cities: [ottawa] }), createFakePrompt(["2"]));

    expect(captured.text()).toContain("Número inválido.");
  });

  test("advierte cuando no hay entrada", async () => {
    await setDefaultCity(createSettings({ cities: [ottawa] }), createFakePrompt([null]));

    expect(captured.text()).toContain("Número inválido.");
  });

  test("establece y persiste la ciudad default", async () => {
    const settings = createSettings({ cities: [ottawa, toronto] });

    await setDefaultCity(settings, createFakePrompt(["2"]));

    expect(captured.text()).toContain("Ciudad default: Toronto, Canadá.");
    expect(settings.defaultCity).toBe("Toronto");
    await expect(loadSettings()).resolves.toEqual(settings);
  });
});
