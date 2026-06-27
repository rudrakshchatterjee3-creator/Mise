// Real network calls, no key: Open-Meteo geocoding + current weather.
// https://open-meteo.com/en/docs/geocoding-api and https://open-meteo.com/en/docs

export interface WeatherNow {
  place: string;
  temperatureC: number;
  condition: string;
  icon: "sun" | "cloud" | "rain" | "snow" | "storm" | "fog";
}

interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

// WMO weather codes, grouped to the handful of conditions worth showing.
function describeCode(code: number): { condition: string; icon: WeatherNow["icon"] } {
  if (code === 0) return { condition: "Clear sky", icon: "sun" };
  if ([1, 2, 3].includes(code)) return { condition: "Partly cloudy", icon: "cloud" };
  if ([45, 48].includes(code)) return { condition: "Foggy", icon: "fog" };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: "Drizzle", icon: "rain" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: "Rain", icon: "rain" };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: "Snow", icon: "snow" };
  if ([95, 96, 99].includes(code)) return { condition: "Thunderstorm", icon: "storm" };
  return { condition: "Overcast", icon: "cloud" };
}

async function geocode(city: string, state: string, country: string): Promise<GeoResult> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    city
  )}&count=10&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not look up that city.");
  const json = (await res.json()) as { results?: GeoResult[] };
  const results = json.results ?? [];
  if (results.length === 0) throw new Error(`No location found for "${city}".`);

  const matchesCountry = (r: GeoResult) =>
    r.country.toLowerCase().includes(country.toLowerCase()) ||
    country.toLowerCase().includes(r.country.toLowerCase());

  const byCountry = results.filter(matchesCountry);
  const pool = byCountry.length > 0 ? byCountry : results;

  const byState = pool.filter(
    (r) => r.admin1 && r.admin1.toLowerCase().includes(state.toLowerCase())
  );

  return byState[0] ?? pool[0];
}

export async function getWeatherForLocation(
  city: string,
  state: string,
  country: string
): Promise<WeatherNow> {
  const geo = await geocode(city, state, country);

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current=temperature_2m,weather_code&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not reach the weather service. Try again in a moment.");
  const json = (await res.json()) as {
    current?: { temperature_2m: number; weather_code: number };
  };
  if (!json.current) throw new Error("Weather service returned nothing usable.");

  const { condition, icon } = describeCode(json.current.weather_code);
  const place = geo.admin1 ? `${geo.name}, ${geo.admin1}` : geo.name;

  return {
    place,
    temperatureC: Math.round(json.current.temperature_2m),
    condition,
    icon,
  };
}
