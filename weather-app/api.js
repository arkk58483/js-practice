// Intentionally returns { status, data } (consistent across all callers in this module).
const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(8000) });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return { status: response.status, data: await response.json() };
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retry only on 5xx, network errors, and timeouts/aborts (4xx returns false).
const isRetryableError = (error) => {
  if (typeof error?.status === "number") {
    return error.status >= 500;
  }
  // Note: also catches local bugs without a status (e.g., TypeError); narrow in production.
  return true;
};

const retry = async (fn, times, delayMs = 0) => {
  if (times < 1) {
    throw new RangeError("times must be at least 1");
  }
  for (let i = 1; ; i++) {
    try {
      return await fn();
    } catch (error) {
      if (!isRetryableError(error) || i >= times) {
        throw error;
      }
      if (delayMs > 0) {
        await sleep(delayMs);
      }
    }
  }
};

const getCoordinates = async (city) => {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", city);
  url.searchParams.set("count", "1");
  const { data } = await fetchJson(url);
  if (!Array.isArray(data.results) || data.results.length === 0) {
    const error = new Error("City not found");
    error.status = 404; // 4xx: retrying cannot resolve a missing city
    throw error;
  }
  const match = data.results[0];
  return {
    name: match.name,
    country: match.country ?? "",
    latitude: match.latitude,
    longitude: match.longitude,
  };
};

const getWeather = async (lat, lon) => {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", lat);
  url.searchParams.set("longitude", lon);
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
  );
  const { data } = await fetchJson(url);
  if (!data.current) {
    throw new Error("Weather data unavailable");
  }
  return {
    current: data.current,
    units: data.current_units ?? {},
  };
};

const getWeatherForCity = async (city) => {
  const coordinates = await getCoordinates(city);
  const { current, units } = await getWeather(coordinates.latitude, coordinates.longitude);
  return {
    city: coordinates.name,
    country: coordinates.country,
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    code: current.weather_code,
    units,
  };
};

const weatherCodeMap = {
  0: { label: "Clear", emoji: "☀️" },
  1: { label: "Cloudy", emoji: "⛅" },
  2: { label: "Cloudy", emoji: "⛅" },
  3: { label: "Cloudy", emoji: "☁️" },
  45: { label: "Fog", emoji: "🌫️" },
  48: { label: "Fog", emoji: "🌫️" },
  51: { label: "Rain or drizzle", emoji: "🌦️" },
  53: { label: "Rain or drizzle", emoji: "🌦️" },
  55: { label: "Rain or drizzle", emoji: "🌧️" },
  56: { label: "Rain or drizzle", emoji: "🌧️" },
  57: { label: "Rain or drizzle", emoji: "🌧️" },
  61: { label: "Rain or drizzle", emoji: "🌧️" },
  63: { label: "Rain or drizzle", emoji: "🌧️" },
  65: { label: "Rain or drizzle", emoji: "🌧️" },
  66: { label: "Rain or drizzle", emoji: "🌧️" },
  67: { label: "Rain or drizzle", emoji: "🌧️" },
  71: { label: "Snow", emoji: "❄️" },
  73: { label: "Snow", emoji: "❄️" },
  75: { label: "Snow", emoji: "❄️" },
  77: { label: "Snow", emoji: "❄️" },
  80: { label: "Showers", emoji: "🌦️" },
  81: { label: "Showers", emoji: "🌦️" },
  82: { label: "Showers", emoji: "🌧️" },
  85: { label: "Snow", emoji: "🌨️" },
  86: { label: "Snow", emoji: "🌨️" },
  95: { label: "Thunderstorm", emoji: "⛈️" },
  96: { label: "Thunderstorm", emoji: "⛈️" },
  99: { label: "Thunderstorm", emoji: "⛈️" },
};

const describeWeather = (code) =>
  weatherCodeMap[code] ?? { label: "Unknown", emoji: "❓" };

export {
  fetchJson,
  getCoordinates,
  getWeather,
  getWeatherForCity,
  sleep,
  retry,
  describeWeather,
};