import { afterEach, describe, expect, test } from "bun:test";
import { geocode } from "../../src/api/geocoding.ts";
import type { FetchMock } from "../helpers/fetch.ts";
import { jsonResponse, mockFetch } from "../helpers/fetch.ts";

let mock: FetchMock | undefined;

afterEach(() => {
  mock?.restore();
  mock = undefined;
});

describe("geocode", () => {
  test("construye la URL de geocoding con los parámetros esperados", async () => {
    mock = mockFetch(() =>
      jsonResponse({
        results: [{ name: "Ottawa", country: "Canadá", latitude: 45.41, longitude: -75.7 }],
      }),
    );

    await geocode("Ottawa");

    const url = mock.urls()[0];
    expect(url?.origin).toBe("https://geocoding-api.open-meteo.com");
    expect(url?.pathname).toBe("/v1/search");
    expect(url?.searchParams.get("name")).toBe("Ottawa");
    expect(url?.searchParams.get("count")).toBe("1");
    expect(url?.searchParams.get("language")).toBe("es");
    expect(url?.searchParams.get("format")).toBe("json");
  });

  test("mapea el primer resultado a una ciudad", async () => {
    mock = mockFetch(() =>
      jsonResponse({
        results: [{ name: "Ottawa", country: "Canadá", latitude: 45.41, longitude: -75.7 }],
      }),
    );

    await expect(geocode("Ottawa")).resolves.toEqual({
      name: "Ottawa",
      country: "Canadá",
      latitude: 45.41,
      longitude: -75.7,
    });
  });

  test("devuelve null cuando no hay resultados", async () => {
    mock = mockFetch(() => jsonResponse({}));

    await expect(geocode("Atlantis")).resolves.toBeNull();
  });

  test("devuelve null cuando las coordenadas no son números", async () => {
    mock = mockFetch(() =>
      jsonResponse({
        results: [{ name: "Rota", latitude: "45.41", longitude: -75.7 }],
      }),
    );

    await expect(geocode("Rota")).resolves.toBeNull();
  });

  test("permite resultados sin país", async () => {
    mock = mockFetch(() =>
      jsonResponse({
        results: [{ name: "Ottawa", latitude: 45.41, longitude: -75.7 }],
      }),
    );

    await expect(geocode("Ottawa")).resolves.toEqual({
      name: "Ottawa",
      country: undefined,
      latitude: 45.41,
      longitude: -75.7,
    });
  });
});
