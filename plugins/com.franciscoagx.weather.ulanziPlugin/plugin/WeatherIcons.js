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
  const artwork = svg.replace(/currentColor/g, foreground).replace(/#f5a623/gi, accent);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artwork)}`;
}
