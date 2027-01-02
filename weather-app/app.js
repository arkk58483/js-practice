import { getWeatherForCity, retry, describeWeather } from "./api.js";

const form = document.querySelector("#search-form");
const input = document.querySelector("#city");
const button = form.querySelector('button[type="submit"]');
const result = document.querySelector("#result");

let state = {
  status: "idle", // "idle" | "loading" | "success" | "error"
  data: null,
  error: null,
};

function setState(patch) {
  state = { ...state, ...patch };
  render();
}

function formatErrorMessage(err) {
  if (err?.status === 404 || err?.message === "City not found") {
    return "City not found";
  }
  if (typeof err?.status === "number") {
    return `Weather service error (HTTP ${err.status}). Please try again.`;
  }
  return "Couldn't reach the weather service. Check your connection and try again.";
}

function render() {
  result.setAttribute("aria-busy", String(state.status === "loading"));

  switch (state.status) {
    case "idle":
      result.replaceChildren();
      break;
    case "loading": {
      const p = document.createElement("p");
      p.className = "status-loading";
      p.textContent = "Loading...";
      result.replaceChildren(p);
      break;
    }
    case "error": {
      const p = document.createElement("p");
      p.className = "status-error";
      p.textContent = state.error || "Something went wrong";
      result.replaceChildren(p);
      break;
    }
    case "success": {
      const { city, country, temperature, feelsLike, humidity, wind, code, units = {} } =
        state.data;
      const { label, emoji } = describeWeather(code);
      const tempUnit = units.temperature_2m ?? "°C";
      const windUnit = units.wind_speed_10m ?? "km/h";

      const card = document.createElement("div");
      card.className = "weather-card";

      const header = document.createElement("div");
      header.className = "weather-header";

      const title = document.createElement("strong");
      title.textContent = country ? `${city}, ${country}` : city;

      const temp = document.createElement("span");
      temp.className = "weather-temp";
      temp.textContent = `${temperature}${tempUnit}`;

      header.append(title, temp);

      const summary = document.createElement("p");
      summary.textContent = `${emoji} ${label}`;

      const meta = document.createElement("div");
      meta.className = "weather-meta";

      for (const text of [
        `Feels like: ${feelsLike}${tempUnit}`,
        `Humidity: ${humidity}%`,
        `Wind: ${wind} ${windUnit}`,
      ]) {
        const span = document.createElement("span");
        span.textContent = text;
        meta.append(span);
      }

      card.append(header, summary, meta);
      result.replaceChildren(card);
      break;
    }
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) return;

  button.disabled = true;
  setState({ status: "loading", error: null });

  try {
    const data = await retry(() => getWeatherForCity(city), 2, 300);
    setState({ status: "success", data, error: null });
  } catch (err) {
    console.error(err);
    // clear old data so a stale city isn't shown next to an error
    setState({ status: "error", data: null, error: formatErrorMessage(err) });
  } finally {
    button.disabled = false;
  }
});

render();