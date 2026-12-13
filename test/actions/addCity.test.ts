import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { addCity } from "../../src/actions/addCity.ts";
import { loadSettings } from "../../src/storage/settingsStorage.ts";
import type { City } from "../../src/types/City.ts";
import type { Settings } from "../../src/types/Settings.ts";
import type { CapturedOutput } from "../helpers/console.ts";
import { captureStdout } from "../helpers/console.ts";
import type { FetchMock } from "../helpers/fetch.ts";
import { jsonResponse, mockFetch } from "../helpers/fetch.ts";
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
let mock: FetchMock | undefined;

beforeEach(async () => {
  temp = await setupTempConfig();
  captured = captureStdout();
});

afterEach(async () => {
  mock?.restore();
  mock = undefined;
  captured.restore();
  await temp.cleanup();
});

function createSettings(overrides: Partial<Settings> = {}): Settings {
  return { unit: "celsius", defaultCity: null, cities: [], ...overrides };
}

describe("addCity", () => {
  test("advierte cuando el nombre está vacío", async () => {
    const settings = createSettings();

    await addCity(settings, createFakePrompt([""]));

    expect(captured.text()).toContain("El nombre no puede estar vacío.");
    expect(settings.cities).toEqual([]);
  });

  test("advierte cuando no hay entrada", async () => {
    const settings = createSettings();

    await addCity(settings, createFakePrompt([null]));

    expect(captured.text()).toContain("El nombre no puede estar vacío.");
  });

  test("advierte cuando la ciudad no se encuentra", async () => {
    mock = mockFetch(() => jsonResponse({}));
    const settings = createSettings();

    await addCity(settings, createFakePrompt(["Atlantis"]));

    expect(captured.text()).toContain('No se encontró "Atlantis".');
    expect(settings.cities).toEqual([]);
  });

  test("advierte cuando la ciudad ya está registrada", async () => {
    mock = mockFetch(() => jsonResponse({ results: [ottawa] }));
    const settings = createSettings({ cities: [ottawa] });

    await addCity(settings, createFakePrompt(["Ottawa"]));

    expect(captured.text()).toContain("Ottawa, Canadá ya está registrada.");
    expect(settings.cities).toEqual([ottawa]);
  });

  test("agrega y persiste una ciudad nueva", async () => {
    mock = mockFetch(() => jsonResponse({ results: [toronto] }));
    const settings = createSettings({ cities: [ottawa] });

    await addCity(settings, createFakePrompt(["Toronto"]));

    expect(captured.text()).toContain("Agregada: Toronto, Canadá.");
    expect(settings.cities).toEqual([ottawa, toronto]);
    await expect(loadSettings()).resolves.toEqual(settings);
  });

  test("muestra el error de la API y no persiste", async () => {
    mock = mockFetch(() => Promise.reject(new Error("sin red")));
    const settings = createSettings();

    await addCity(settings, createFakePrompt(["Ottawa"]));

    expect(captured.text()).toContain("No se pudo conectar con OpenMeteo.");
    expect(settings.cities).toEqual([]);
  });
});
