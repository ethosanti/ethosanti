import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { toggleUnit } from "../../src/actions/toggleUnit.ts";
import { loadSettings } from "../../src/storage/settingsStorage.ts";
import type { Settings } from "../../src/types/Settings.ts";
import type { CapturedOutput } from "../helpers/console.ts";
import { captureStdout } from "../helpers/console.ts";
import { setupTempConfig } from "../helpers/tempConfig.ts";
import type { TempConfig } from "../helpers/tempConfig.ts";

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

function createSettings(unit: Settings["unit"]): Settings {
  return { unit, defaultCity: null, cities: [] };
}

describe("toggleUnit", () => {
  test("cambia de celsius a fahrenheit y lo persiste", async () => {
    const settings = createSettings("celsius");

    await toggleUnit(settings);

    expect(settings.unit).toBe("fahrenheit");
    expect(captured.text()).toContain("Unidad: °F.");
    await expect(loadSettings()).resolves.toEqual(settings);
  });

  test("cambia de fahrenheit a celsius y lo persiste", async () => {
    const settings = createSettings("fahrenheit");

    await toggleUnit(settings);

    expect(settings.unit).toBe("celsius");
    expect(captured.text()).toContain("Unidad: °C.");
    await expect(loadSettings()).resolves.toEqual(settings);
  });
});
