import { join } from "node:path";

export type ScriptResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

export function projectRoot(): string {
  return join(import.meta.dir, "..", "..");
}

function buildEnv(overrides: Record<string, string | undefined>): Record<string, string> {
  const env: Record<string, string> = {};

  for (const [key, value] of Object.entries({ ...process.env, ...overrides })) {
    if (value !== undefined) {
      env[key] = value;
    }
  }

  return env;
}

export async function runBunScript(
  script: string,
  input = "",
  envOverrides: Record<string, string | undefined> = {},
): Promise<ScriptResult> {
  const proc = Bun.spawn([process.execPath, "-e", script], {
    cwd: projectRoot(),
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
    env: buildEnv(envOverrides),
  });

  proc.stdin.write(input);
  proc.stdin.end();

  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);

  return { stdout, stderr, exitCode };
}
