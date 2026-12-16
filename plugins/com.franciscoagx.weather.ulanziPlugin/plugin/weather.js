const CURRENT_WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const REFRESH_MINUTES = { "0": 0, "1": 10, "2": 30, "3": 60, "4": 1 };

function weatherLanguage(language) {
  return /^es(?:[-_]|$)/i.test(language || "") ? "es" : "en";
}

class WeatherApiError extends Error {}

async function fetchCurrentWeather(settings, language, signal) {
  const query = new URLSearchParams({
    q: settings.city,
    appid: settings.apiKey,
    units: settings.unit,
    lang: weatherLanguage(language),
  });
  const response = await fetch(`${CURRENT_WEATHER_URL}?${query}`, {
    signal,
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok || Number(data.cod) !== 200) {
    const code = Number(data.cod) || response.status;
    throw new WeatherApiError(`EC${code}`);
  }

  const main = data.main || {};
  // OpenWeather lists the primary condition first, including its day/night variant.
  const condition = (Array.isArray(data.weather) && data.weather[0]) || {};
  return {
    temp: Number.isFinite(main.temp) ? main.temp : null,
    feelsLike: Number.isFinite(main.feels_like) ? main.feels_like : null,
    humidity: Number.isFinite(main.humidity) ? main.humidity : null,
    icon: /^(0[1-49]|1[013]|50)[dn]$/.test(condition.icon) ? condition.icon : "",
  };
}
