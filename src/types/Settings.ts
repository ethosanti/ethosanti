import type { City } from "./City.ts";

export type Unit = "celsius" | "fahrenheit";

export type Settings = {
  unit: Unit;
  defaultCity: string | null;
  cities: City[];
};
