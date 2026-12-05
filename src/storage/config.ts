import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { CONFIG_DIR_NAME, CONFIG_FILE_NAME } from "../utils/constants.ts";

function configDir(): string {
  if (process.platform === "win32") {
    const appData = Bun.env.APPDATA ?? join(homedir(), "AppData", "Roaming");
    return join(appData, CONFIG_DIR_NAME);
  }

  const configHome = Bun.env.XDG_CONFIG_HOME ?? join(homedir(), ".config");
  return join(configHome, CONFIG_DIR_NAME);
}

function configPath(): string {
  return join(configDir(), CONFIG_FILE_NAME);
}

export async function readConfig(): Promise<unknown> {
  try {
    const raw = await readFile(configPath(), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function writeConfig(value: unknown): Promise<void> {
  await mkdir(configDir(), { recursive: true });
  await writeFile(configPath(), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}
