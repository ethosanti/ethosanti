import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { getAllCitiesWeather, getDefaultCityWeather } from "../../src/actions/getWeather.ts";
import type { City } from "../../src/types/City.ts";
import type { Settings } from "../../src/types/Settings.ts";
import { NO_CITIES_MESSAGE } from "../../src/utils/constants.ts";
import type { CapturedOutput } from "../helpers/console.ts";
import { captureStdout } from "../helpers/console.ts";
import type { FetchMock } from "../helpers/fetch.ts";
import { jsonResponse, mockFetch } from "../helpers/fetch.ts";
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

describe("getDefaultCityWeather", () => {
  test("advierta cuando no hay ciudad default", async () => {
    await getDefaultCityWeather(createSettings({ cities: [ottawa] }));

    expect(captured.text()).toContain("No hay ciudad default.");
    expect(mock).toBeUndefined();
  });

  test("muestra el clima de la ciudad default", async () => {
    mock = mockFetch(() => jsonResponse({ current: { temperature_2m: 12.34 } }));

    await getDefaultCityWeather(createSettings({ defaultCity: "Ottawa", cities: [ottawa] }));

    expect(captured.text()).toContain("Ottawa, Canadá");
    expect(captured.text()).toContain("Temperatura: 12.3 °C");
  });

  test("muestra el error cuando la API falla", async () => {
    mock = mockFetch(() => Promise.reject(new Error("sin red")));

    await getDefaultCityWeather(createSettings({ defaultCity: "Ottawa", cities: [ottawa] }));

    expect(captured.text()).toContain("No se pudo conectar con OpenMeteo.");
  });
});

describe("getAllCitiesWeather", () => {
  test("advierte cuando no hay ciudades", async () => {
    await getAllCitiesWeather(createSettings());

    expect(captured.text()).toContain(NO_CITIES_MESSAGE);
    expect(mock).toBeUndefined();
  });

  test("muestra el clima de todas las ciudades", async () => {
    mock = mockFetch((input) => {
      const latitude = new URL(String(input)).searchParams.get("latitude");
      return jsonResponse({ current: { temperature_2m: latitude === "45.41" ? 10 : 20 } });
    });

    await getAllCitiesWeather(createSettings({ cities: [ottawa, toronto] }));

    expect(mock.calls).toHaveLength(2);
    expect(captured.text()).toContain("Ottawa, Canadá");
    expect(captured.text()).toContain("Temperatura: 10.0 °C");
    expect(captured.text()).toContain("Toronto, Canadá");
    expect(captured.text()).toContain("Temperatura: 20.0 °C");
  });
});
