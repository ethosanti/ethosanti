import { describe, expect, test } from "bun:test";
import { parseIndex } from "../../src/presentation/input.ts";
import { runBunScript } from "../helpers/process.ts";

const PROMPT_SCRIPT = `
import { createPrompt } from "./src/presentation/input.ts";
const prompt = createPrompt();
const values = [await prompt.ask("a> "), await prompt.ask("b> ")];
prompt.close();
console.log("RESULT:" + JSON.stringify(values));
`;

describe("parseIndex", () => {
  test("convierte índices válidos a base cero", () => {
    expect(parseIndex("1", 3)).toBe(0);
    expect(parseIndex("2", 3)).toBe(1);
    expect(parseIndex("3", 3)).toBe(2);
  });

  test("rechaza índices fuera de rango", () => {
    expect(parseIndex("0", 3)).toBeNull();
    expect(parseIndex("4", 3)).toBeNull();
    expect(parseIndex("-1", 3)).toBeNull();
  });

  test("rechaza valores no numéricos", () => {
    expect(parseIndex("", 3)).toBeNull();
    expect(parseIndex("abc", 3)).toBeNull();
    expect(parseIndex("1.5", 3)).toBeNull();
  });
});

describe("createPrompt", () => {
  test("recorta la entrada y devuelve null al llegar a EOF", async () => {
    const result = await runBunScript(PROMPT_SCRIPT, "  Ottawa  \n");

    expect(result.exitCode).toBe(0);

    const line = result.stdout.split("RESULT:")[1]?.trim();
    expect(JSON.parse(line ?? "[]")).toEqual(["Ottawa", null]);
  });
});
