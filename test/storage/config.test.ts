import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { readConfig, writeConfig } from "../../src/storage/config.ts";
import type { TempConfig } from "../helpers/tempConfig.ts";
import { setupTempConfig } from "../helpers/tempConfig.ts";

let temp: TempConfig;

beforeEach(async () => {
  temp = await setupTempConfig();
});

afterEach(async () => {
  await temp.cleanup();
});

describe("writeConfig", () => {
  test("crea el directorio y escribe JSON formateado", async () => {
    await writeConfig({ unit: "celsius", cities: [] });

    const raw = await readFile(temp.configPath, "utf8");
    expect(raw).toBe(`${JSON.stringify({ unit: "celsius", cities: [] }, null, 2)}\n`);
  });
});

describe("readConfig", () => {
  test("lee un archivo JSON válido", async () => {
    await writeConfig({ unit: "fahrenheit" });

    await expect(readConfig()).resolves.toEqual({ unit: "fahrenheit" });
  });

  test("devuelve null cuando el archivo no existe", async () => {
    await expect(readConfig()).resolves.toBeNull();
  });

  test("devuelve null cuando el JSON es inválido", async () => {
    await mkdir(dirname(temp.configPath), { recursive: true });
    await writeFile(temp.configPath, "{ json roto", "utf8");

    await expect(readConfig()).resolves.toBeNull();
  });
});
