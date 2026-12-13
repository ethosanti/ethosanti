import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENV_KEYS = ["APPDATA", "XDG_CONFIG_HOME"] as const;

export type TempConfig = {
  root: string;
  configPath: string;
  cleanup: () => Promise<void>;
};

export async function setupTempConfig(): Promise<TempConfig> {
  const root = await mkdtemp(join(tmpdir(), "weather-cli-test-"));
  const previous = new Map<string, string | undefined>();

  for (const key of ENV_KEYS) {
    previous.set(key, process.env[key]);
    process.env[key] = root;
  }

  return {
    root,
    configPath: join(root, "weather-cli", "config.json"),
    async cleanup() {
      for (const [key, value] of previous) {
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }

      await rm(root, { recursive: true, force: true });
    },
  };
}
