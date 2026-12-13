import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { listCities } from "../../src/actions/listCities.ts";
import type { City } from "../../src/types/City.ts";
import type { Settings } from "../../src/types/Settings.ts";
import { NO_CITIES_MESSAGE } from "../../src/utils/constants.ts";
import type { CapturedOutput } from "../helpers/console.ts";
import { captureStdout } from "../helpers/console.ts";

const ottawa: City = {
  name: "Ottawa",
  country: "Canadá",
  latitude: 45.41,
  longitude: -75.7,
};

const toronto: City = {
  name: "Toronto",
  latitude: 43.7,
  longitude: -79.4,
};

let captured: CapturedOutput;

beforeEach(() => {
  captured = captureStdout();
});

afterEach(() => {
  captured.restore();
});

function createSettings(overrides: Partial<Settings> = {}): Settings {
  return { unit: "celsius", defaultCity: null, cities: [], ...overrides };
}

describe("listCities", () => {
  test("advierte cuando no hay ciudades", async () => {
    await listCities(createSettings());

    expect(captured.text()).toContain(NO_CITIES_MESSAGE);
  });

  test("lista las ciudades numeradas", async () => {
    await listCities(createSettings({ cities: [ottawa, toronto] }));

    expect(captured.text()).toContain("1. Ottawa, Canadá");
    expect(captured.text()).toContain("2. Toronto");
  });
});
