import { join } from "node:path";
import { projectRoot } from "./process.ts";

export type CliResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

export async function runCli(
  input: string,
  envOverrides: Record<string, string | undefined> = {},
): Promise<CliResult> {
  const env: Record<string, string> = {};

  for (const [key, value] of Object.entries({
    ...process.env,
    NO_COLOR: "1",
    ...envOverrides,
  })) {
    if (value !== undefined) {
      env[key] = value;
    }
  }

  const proc = Bun.spawn([process.execPath, join(projectRoot(), "src", "index.ts")], {
    cwd: projectRoot(),
    stdin: "pipe",
    stdout: "pipe",
    stderr: "pipe",
    env,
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
