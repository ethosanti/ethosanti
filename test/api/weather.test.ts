import { afterEach, describe, expect, test } from "bun:test";
import { getTemperature } from "../../src/api/weather.ts";
import type { City } from "../../src/types/City.ts";
import type { FetchMock } from "../helpers/fetch.ts";
import { jsonResponse, mockFetch } from "../helpers/fetch.ts";

const city: City = {
  name: "Ottawa",
  country: "Canadá",
  latitude: 45.41,
  longitude: -75.7,
};

let mock: FetchMock | undefined;

afterEach(() => {
  mock?.restore();
  mock = undefined;
});

describe("getTemperature", () => {
  test("construye la URL de forecast con los parámetros esperados", async () => {
    mock = mockFetch(() => jsonResponse({ current: { temperature_2m: 10 } }));

    await getTemperature(city, "fahrenheit");

    const url = mock.urls()[0];
    expect(url?.origin).toBe("https://api.open-meteo.com");
    expect(url?.pathname).toBe("/v1/forecast");
    expect(url?.searchParams.get("latitude")).toBe("45.41");
    expect(url?.searchParams.get("longitude")).toBe("-75.7");
    expect(url?.searchParams.get("current")).toBe("temperature_2m");
    expect(url?.searchParams.get("temperature_unit")).toBe("fahrenheit");
  });

  test("devuelve la temperatura actual", async () => {
    mock = mockFetch(() => jsonResponse({ current: { temperature_2m: 12.3 } }));

    await expect(getTemperature(city, "celsius")).resolves.toBe(12.3);
  });

  test("lanza error cuando falta current", async () => {
    mock = mockFetch(() => jsonResponse({}));

    await expect(getTemperature(city, "celsius")).rejects.toThrow(
      "La respuesta de OpenMeteo no incluye temperatura.",
    );
  });

  test("lanza error cuando la temperatura no es numérica", async () => {
    mock = mockFetch(() => jsonResponse({ current: { temperature_2m: "12" } }));

    await expect(getTemperature(city, "celsius")).rejects.toThrow(
      "La respuesta de OpenMeteo no incluye temperatura.",
    );
  });
});
