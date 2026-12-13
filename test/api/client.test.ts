import { afterEach, describe, expect, test } from "bun:test";
import { fetchJson } from "../../src/api/client.ts";
import type { FetchMock } from "../helpers/fetch.ts";
import { jsonResponse, mockFetch } from "../helpers/fetch.ts";

let mock: FetchMock | undefined;

afterEach(() => {
  mock?.restore();
  mock = undefined;
});

describe("fetchJson", () => {
  test("devuelve el JSON cuando la respuesta es exitosa", async () => {
    mock = mockFetch(() => jsonResponse({ ok: true }));
    const data = await fetchJson<{ ok: boolean }>(new URL("https://example.test/data"));

    expect(data).toEqual({ ok: true });
    expect(mock.calls).toHaveLength(1);
  });

  test("pasa una señal de aborto a fetch", async () => {
    mock = mockFetch(() => jsonResponse({}));
    await fetchJson(new URL("https://example.test/data"));

    expect(mock.calls[0]?.init?.signal).toBeInstanceOf(AbortSignal);
  });

  test("lanza error con el estado cuando la respuesta no es exitosa", async () => {
    mock = mockFetch(() => jsonResponse({}, 500));

    await expect(fetchJson(new URL("https://example.test/data"))).rejects.toThrow(
      "OpenMeteo respondió con estado 500.",
    );
  });

  test("lanza error de conexión cuando fetch falla", async () => {
    mock = mockFetch(() => Promise.reject(new Error("sin red")));

    await expect(fetchJson(new URL("https://example.test/data"))).rejects.toThrow(
      "No se pudo conectar con OpenMeteo.",
    );
  });
});
