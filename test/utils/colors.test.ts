import { describe, expect, test } from "bun:test";
import { runBunScript } from "../helpers/process.ts";

const SCRIPT = `
import { bold, cyan } from "./src/utils/colors.ts";
console.log(JSON.stringify({ cyan: cyan("texto"), bold: bold("texto") }));
`;

type ColorsOutput = {
  cyan: string;
  bold: string;
};

async function renderColors(env: Record<string, string | undefined>): Promise<ColorsOutput> {
  const result = await runBunScript(SCRIPT, "", {
    NO_COLOR: undefined,
    FORCE_COLOR: undefined,
    TERM: "xterm-256color",
    ...env,
  });

  if (result.exitCode !== 0) {
    throw new Error(result.stderr);
  }

  return JSON.parse(result.stdout.trim()) as ColorsOutput;
}

describe("colors", () => {
  test("no colorea cuando no hay TTY", async () => {
    const { cyan, bold } = await renderColors({});

    expect(cyan).toBe("texto");
    expect(bold).toBe("texto");
  });

  test("NO_COLOR desactiva los códigos ANSI", async () => {
    const { cyan, bold } = await renderColors({ NO_COLOR: "1", FORCE_COLOR: "1" });

    expect(cyan).toBe("texto");
    expect(bold).toBe("texto");
  });

  test("FORCE_COLOR activa los códigos ANSI", async () => {
    const { cyan, bold } = await renderColors({ FORCE_COLOR: "1" });

    expect(cyan).toContain("\u001b[36m");
    expect(cyan).toContain("\u001b[0m");
    expect(bold).toContain("\u001b[1m");
    expect(bold).toContain("\u001b[22m");
  });
});
