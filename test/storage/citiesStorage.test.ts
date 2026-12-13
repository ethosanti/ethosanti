import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  addCity,
  findCity,
  hasCity,
  removeCityAt,
  setDefaultCity,
} from "../../src/storage/citiesStorage.ts";
import { loadSettings } from "../../src/storage/settingsStorage.ts";
import type { City } from "../../src/types/City.ts";
import type { Settings } from "../../src/types/Settings.ts";
import { setupTempConfig } from "../helpers/tempConfig.ts";
import type { TempConfig } from "../helpers/tempConfig.ts";

const ottawa: City = {
  name: "Ottawa",
  country: "Canadá",
  latitude: 45.41117,
  longitude: -75.69812,
};

const toronto: City = {
  name: "Toronto",
  country: "Canadá",
  latitude: 43.7,
  longitude: -79.4,
};

let temp: TempConfig;

beforeEach(async () => {
  temp = await setupTempConfig();
});

afterEach(async () => {
  await temp.cleanup();
});

function createSettings(overrides: Partial<Settings> = {}): Settings {
  return {
    unit: "celsius",
    defaultCity: null,
    cities: [],
    ...overrides,
  };
}

describe("findCity", () => {
  test("encuentra una ciudad por nombre", () => {
    expect(findCity([ottawa, toronto], "Toronto")).toEqual(toronto);
  });

  test("devuelve undefined si el nombre es null", () => {
    expect(findCity([ottawa], null)).toBeUndefined();
  });

  test("devuelve undefined si no existe", () => {
    expect(findCity([ottawa], "Rota")).toBeUndefined();
  });
});

describe("hasCity", () => {
  test("considera iguales coordenadas con dos decimales", () => {
    expect(hasCity([ottawa], { ...ottawa, latitude: 45.41, longitude: -75.7 })).toBeTrue();
  });

  test("detecta coordenadas distintas", () => {
    expect(hasCity([ottawa], toronto)).toBeFalse();
  });
});

describe("addCity", () => {
  test("agrega la ciudad y la persiste", async () => {
    const settings = createSettings();

    await addCity(settings, ottawa);

    expect(settings.cities).toEqual([ottawa]);
    await expect(loadSettings()).resolves.toEqual(settings);
  });
});

describe("removeCityAt", () => {
  test("elimina la ciudad indicada y la persiste", async () => {
    const settings = createSettings({ cities: [ottawa, toronto] });

    await expect(removeCityAt(settings, 1)).resolves.toEqual(toronto);
    expect(settings.cities).toEqual([ottawa]);
    await expect(loadSettings()).resolves.toEqual(settings);
  });

  test("limpia la ciudad default si era la eliminada", async () => {
    const settings = createSettings({ defaultCity: "Ottawa", cities: [ottawa, toronto] });

    await removeCityAt(settings, 0);

    expect(settings.defaultCity).toBeNull();
    await expect(loadSettings()).resolves.toEqual(settings);
  });

  test("mantiene la ciudad default si se elimina otra", async () => {
    const settings = createSettings({ defaultCity: "Toronto", cities: [ottawa, toronto] });

    await removeCityAt(settings, 0);

    expect(settings.defaultCity).toBe("Toronto");
  });

  test("devuelve undefined para un índice fuera de rango", async () => {
    const settings = createSettings({ cities: [ottawa] });

    await expect(removeCityAt(settings, 5)).resolves.toBeUndefined();
    expect(settings.cities).toEqual([ottawa]);
  });
});

describe("setDefaultCity", () => {
  test("establece y persiste la ciudad default", async () => {
    const settings = createSettings({ cities: [ottawa, toronto] });

    await setDefaultCity(settings, toronto);

    expect(settings.defaultCity).toBe("Toronto");
    await expect(loadSettings()).resolves.toEqual(settings);
  });
});
