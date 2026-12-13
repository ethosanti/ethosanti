import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  printCityList,
  printError,
  printFarewell,
  printSuccess,
  printWarning,
  printWeather,
} from "../../src/presentation/output.ts";
import type { City } from "../../src/types/City.ts";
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

describe("mensajes de consola", () => {
  test("printSuccess escribe el mensaje", () => {
    printSuccess("lista");

    expect(captured.text()).toBe("  lista\n");
  });

  test("printWarning escribe el mensaje", () => {
    printWarning("cuidado");

    expect(captured.text()).toBe("  cuidado\n");
  });

  test("printError usa el mensaje del Error", () => {
    printError(new Error("boom"));

    expect(captured.text()).toBe("\n  boom\n");
  });

  test("printError usa un mensaje genérico para valores inesperados", () => {
    printError("otra cosa");

    expect(captured.text()).toBe("\n  Error inesperado.\n");
  });
});

describe("printWeather", () => {
  test("muestra la ciudad y la temperatura formateada", () => {
    printWeather(ottawa, 12.34, "celsius");

    const output = captured.text();
    expect(output).toContain("Ottawa, Canadá");
    expect(output).toContain("Temperatura: 12.3 °C");
    expect(output.startsWith("\n═")).toBeTrue();
  });
});

describe("printCityList", () => {
  test("numera las ciudades desde uno", () => {
    printCityList([ottawa, toronto]);

    expect(captured.text()).toContain("1. Ottawa, Canadá");
    expect(captured.text()).toContain("2. Toronto");
  });
});

describe("printFarewell", () => {
  test("resuelve y escribe la despedida", async () => {
    await printFarewell();

    expect(captured.text()).toContain("¡Hasta luego!");
  });
});
