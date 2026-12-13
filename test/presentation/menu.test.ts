import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { readConfig, writeConfig } from "../../src/storage/config.ts";
import type { City } from "../../src/types/City.ts";
import { NO_CITIES_MESSAGE } from "../../src/utils/constants.ts";
import { runCli } from "../helpers/cli.ts";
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

beforeEach(async () => {
  temp = await setupTempConfig();
});

afterEach(async () => {
  await temp.cleanup();
});

async function run(input: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return runCli(input, { APPDATA: temp.root, XDG_CONFIG_HOME: temp.root });
}

describe("menú interactivo", () => {
  test("muestra las opciones y sale con la opción 9", async () => {
    const result = await run("9\n");

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("WEATHER CLI");
    expect(result.stdout).toContain("1. Clima de ciudad default");
    expect(result.stdout).toContain("2. Clima de todas las ciudades (0)");
    expect(result.stdout).toContain("3. Buscar y agregar ciudad");
    expect(result.stdout).toContain("4. Eliminar ciudad");
    expect(result.stdout).toContain("5. Establecer ciudad default");
    expect(result.stdout).toContain("6. Listar ciudades");
    expect(result.stdout).toContain("8. Ajustes (°C)");
    expect(result.stdout).toContain("9. Salir");
    expect(result.stdout).toContain("¡Hasta luego!");
  });

  test("advierte una opción inválida y continúa", async () => {
    const result = await run("x\n9\n");

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Opción inválida.");
    expect(result.stdout).toContain("¡Hasta luego!");
  });

  test("termina limpiamente cuando stdin llega a EOF", async () => {
    const result = await run("");

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("¡Hasta luego!");
  });

  test("advierte cuando no hay ciudad default", async () => {
    const result = await run("1\n9\n");

    expect(result.stdout).toContain("No hay ciudad default.");
  });

  test("advierte cuando no hay ciudades registradas", async () => {
    const result = await run("2\n9\n");

    expect(result.stdout).toContain(NO_CITIES_MESSAGE);
  });

  test("lista las ciudades guardadas", async () => {
    await writeConfig({ unit: "celsius", defaultCity: null, cities: [ottawa, toronto] });

    const result = await run("6\n9\n");

    expect(result.stdout).toContain("1. Ottawa, Canadá");
    expect(result.stdout).toContain("2. Toronto, Canadá");
  });

  test("cambia la unidad y persiste la configuración", async () => {
    await writeConfig({ unit: "celsius", defaultCity: null, cities: [] });

    const result = await run("8\n9\n");
    const saved = (await readConfig()) as { unit: string };

    expect(result.stdout).toContain("Unidad: °F.");
    expect(saved.unit).toBe("fahrenheit");
  });

  test("establece y persiste la ciudad default", async () => {
    await writeConfig({ unit: "celsius", defaultCity: null, cities: [ottawa, toronto] });

    const result = await run("5\n2\n9\n");
    const saved = (await readConfig()) as { defaultCity: string | null };

    expect(result.stdout).toContain("Ciudad default: Toronto, Canadá.");
    expect(saved.defaultCity).toBe("Toronto");
  });

  test("elimina una ciudad y limpia la default si corresponde", async () => {
    await writeConfig({ unit: "celsius", defaultCity: "Ottawa", cities: [ottawa, toronto] });

    const result = await run("4\n1\n9\n");
    const saved = (await readConfig()) as { defaultCity: string | null; cities: City[] };

    expect(result.stdout).toContain("Eliminada: Ottawa, Canadá.");
    expect(saved.cities).toEqual([toronto]);
    expect(saved.defaultCity).toBeNull();
  });
});
