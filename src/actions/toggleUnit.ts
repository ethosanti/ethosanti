import { printSuccess } from "../presentation/output.ts";
import { saveSettings } from "../storage/settingsStorage.ts";
import type { Settings } from "../types/Settings.ts";
import { unitLabel } from "../utils/format.ts";

export async function toggleUnit(settings: Settings): Promise<void> {
  settings.unit = settings.unit === "celsius" ? "fahrenheit" : "celsius";
  await saveSettings(settings);
  printSuccess(`Unidad: ${unitLabel(settings.unit)}.`);
}
