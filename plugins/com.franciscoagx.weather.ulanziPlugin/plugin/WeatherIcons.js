// Each name corresponds to an editable SVG in assets/tabler/.
const WEATHER_ICON_NAMES = {
  "01d": "sun",
  "01n": "moon",
  "02d": "partly-cloudy-day",
  "02n": "partly-cloudy-night",
  "03": "cloud",
  "04": "overcast",
  "09": "cloud-rain",
  "10": "cloud-rain",
  "11": "cloud-storm",
  "13": "cloud-snow",
  "50": "cloud-fog",
};

function readWeatherIcon(name) {
  return new Promise(resolve => {
    const request = new XMLHttpRequest();
    request.open("GET", `../assets/tabler/${name}.svg`);
    request.onload = () => resolve(request.status === 0 || request.status === 200 ? request.responseText : "");
    request.onerror = () => resolve("");
    request.send();
  });
}

function weatherIconUrl(svg, foreground, accent) {
  // Rasterize above the display size so the Tabler strokes stay crisp.
  const artwork = svg
    .replace(/<svg\b[^>]*>/, tag => tag
      .replace(/\s(?:width|height)=(?:"[^"]*"|'[^']*')/g, "")
      .replace("<svg", '<svg width="128" height="128"'))
    .replace(/currentColor/g, foreground)
    // Keep each standalone SVG colored, and recolor only its marked accents for the active theme.
    .replace(/<[^>]+\sdata-weather-accent=""[^>]*>/g, tag => tag.replace(/stroke="[^"]+"/, `stroke="${accent}"`));
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artwork)}`;
}
