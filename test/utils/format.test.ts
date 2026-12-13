import { describe, expect, test } from "bun:test";
import { formatCity, formatTemperature, unitLabel } from "../../src/utils/format.ts";
import type { City } from "../../src/types/City.ts";

const ottawa: City = {
  name: "Ottawa",
  country: "Canadá",
  latitude: 45.41,
  longitude: -75.7,
};

describe("unitLabel", () => {
  test("devuelve °C para celsius", () => {
    expect(unitLabel("celsius")).toBe("°C");
  });

  test("devuelve °F para fahrenheit", () => {
    expect(unitLabel("fahrenheit")).toBe("°F");
  });
});

describe("formatTemperature", () => {
  test("redondea a un decimal y agrega la unidad", () => {
    expect(formatTemperature(12.345, "celsius")).toBe("12.3 °C");
  });

  test("usa Fahrenheit cuando corresponde", () => {
    expect(formatTemperature(-4.06, "fahrenheit")).toBe("-4.1 °F");
  });
});

describe("formatCity", () => {
  test("incluye el país si existe", () => {
    expect(formatCity(ottawa)).toBe("Ottawa, Canadá");
  });

  test("omite la coma si no hay país", () => {
    expect(formatCity({ name: "Ottawa", latitude: 45.41, longitude: -75.7 })).toBe("Ottawa");
  });
});
