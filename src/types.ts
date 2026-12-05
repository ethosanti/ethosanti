export type Unit = "celsius" | "fahrenheit";

export type City = {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
};

export type Settings = {
  unit: Unit;
  defaultCity: string | null;
  cities: City[];
};

export type GeocodingResponse = {
  results?: Array<{
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
};

export type ForecastResponse = {
  current?: {
    temperature_2m?: number;
  };
};
