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
