import { TIMEOUT_MS } from "../utils/constants.ts";

export async function fetchJson<T>(url: URL): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new Error("No se pudo conectar con OpenMeteo.");
  }

  if (!response.ok) {
    throw new Error(`OpenMeteo respondió con estado ${response.status}.`);
  }

  return (await response.json()) as T;
}
