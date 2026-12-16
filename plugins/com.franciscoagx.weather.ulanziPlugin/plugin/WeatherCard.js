const WEATHER_CARD_SIZE = 196;
const WEATHER_CARD_FONT = 'Roboto, "Source Han Sans SC", sans-serif';

class WeatherCard {
  constructor() {
    this.images = new Map();
    this.sources = new Map();
    this.fonts = null;
  }

  loadImage(name, themeName) {
    if (!name) return null;
    const key = `${themeName}:${name}`;
    if (!this.images.has(key)) {
      // Decode the SVG once for each condition and theme.
      const theme = WEATHER_THEMES.get(themeName);
      if (!this.sources.has(name)) this.sources.set(name, readWeatherIcon(name));
      const image = this.sources.get(name).then(async svg => {
        if (!svg) return null;
        const result = await Utils.loadImagePromise(weatherIconUrl(svg, theme.text, theme.iconAccent));
        return result.img || null;
      });
      this.images.set(key, image);
    }
    return this.images.get(key);
  }

  async render(view) {
    if (!this.fonts) {
      this.fonts = Promise.allSettled([
        document.fonts.load("400 24px Roboto"),
        document.fonts.load("700 84px Roboto"),
      ]);
    }
    const themeName = normalizeWeatherTheme(view.theme);
    const icon = view.icon ? WEATHER_ICON_NAMES[view.icon] || WEATHER_ICON_NAMES[view.icon.slice(0, 2)] : null;
    const names = view.missing ? [view.missing === "key" ? "key" : "search"] : [icon, "temperature", "droplet"];
    const [art] = await Promise.all([Promise.all(names.map(name => this.loadImage(name, themeName))), this.fonts]);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = WEATHER_CARD_SIZE;
    const context = canvas.getContext("2d");

    if (view.missing || view.message) {
      this.drawStatus(context, view, art[0]);
    } else {
      this.drawWeather(context, view, art);
    }
    return canvas.toDataURL("image/png");
  }

  drawBackground(context, fill) {
    const size = WEATHER_CARD_SIZE;
    const radius = 27;
    context.beginPath();
    context.moveTo(radius, 0);
    context.arcTo(size, 0, size, size, radius);
    context.arcTo(size, size, 0, size, radius);
    context.arcTo(0, size, 0, 0, radius);
    context.arcTo(0, 0, size, 0, radius);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.clip();
  }

  gradient(context, colors) {
    const gradient = context.createLinearGradient(0, 0, 120, WEATHER_CARD_SIZE);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    return gradient;
  }

  drawWeather(context, view, [art, thermometer, drop]) {
    const name = normalizeWeatherTheme(view.theme);
    const theme = WEATHER_THEMES.get(name);
    const condition = view.icon.slice(0, 2);
    const hasSun = view.icon === "01d" || view.icon === "02d";
    const isClearNight = view.icon === "01n" || view.icon === "02n";
    const colors = WEATHER_CARD_GRADIENTS[isClearNight ? "night" : condition] || WEATHER_CARD_GRADIENTS["03"];
    this.drawBackground(context, theme.background || this.gradient(context, colors));

    if (hasSun && name === DEFAULT_WEATHER_THEME) {
      const glow = context.createRadialGradient(150, 148, 1, 150, 148, 87);
      glow.addColorStop(0, "rgba(255, 225, 162, 0.30)");
      glow.addColorStop(1, "rgba(255, 225, 162, 0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, WEATHER_CARD_SIZE, WEATHER_CARD_SIZE);
    }
    if (art) context.drawImage(art, 99, 102, 88, 88);

    context.fillStyle = theme.text;
    context.font = `700 23px ${WEATHER_CARD_FONT}`;
    this.drawCity(context, view.city);

    const temperature = this.formatTemperature(view.temp, view.rounding);
    context.font = `700 84px ${WEATHER_CARD_FONT}`;
    const availableWidth = 168;
    const width = context.measureText(temperature).width;
    const fontSize = Math.min(84, Math.floor(84 * availableWidth / width));
    context.font = `700 ${fontSize}px ${WEATHER_CARD_FONT}`;
    context.fillText(temperature, 13, 111);

    this.drawMetrics(context, view, theme.metrics, thermometer, drop);
  }

  drawCity(context, city) {
    const width = 168;
    if (context.measureText(city).width <= width) {
      context.fillText(city, 15, 33);
      return;
    }
    // Retain the start of long city names at the same readable type size.
    const characters = Array.from(city);
    while (characters.length && context.measureText(`${characters.join("")}…`).width > width) {
      characters.pop();
    }
    context.fillText(`${characters.join("")}…`, 15, 33);
  }

  formatTemperature(value, round) {
    if (value === null) return "—";
    const number = round ? Math.ceil(value) : value;
    return `${String(number).replace("-", "−")}°`;
  }

  drawMetrics(context, { feelsLike, humidity, rounding }, color, thermometer, drop) {
    if (thermometer) context.drawImage(thermometer, 11, 132, 22, 22);
    if (drop) context.drawImage(drop, 11, 161, 22, 22);
    context.fillStyle = color;
    context.font = `400 24px ${WEATHER_CARD_FONT}`;
    context.fillText(this.formatTemperature(feelsLike, rounding), 36, 153, 63);
    context.fillText(humidity === null ? "—" : `${humidity}%`, 36, 182, 63);
  }

  drawStatus(context, { missing, spanish, message, theme: name }, icon) {
    const theme = WEATHER_THEMES.get(normalizeWeatherTheme(name));
    this.drawBackground(context, theme.background || this.gradient(context, WEATHER_CARD_GRADIENTS.setup));
    context.fillStyle = theme.text;
    context.textAlign = "center";
    context.font = `700 22px ${WEATHER_CARD_FONT}`;

    if (message) {
      context.fillText(message, 98, 105, 162);
      return;
    }

    if (icon) context.drawImage(icon, 76, 51, 44, 44);

    const prompt = missing === "key"
      ? (spanish ? "Añade tu clave API" : "Add your API key")
      : (spanish ? "Configura la ciudad" : "Set your city");
    context.fillText(prompt, 98, 133, 162);
  }
}
