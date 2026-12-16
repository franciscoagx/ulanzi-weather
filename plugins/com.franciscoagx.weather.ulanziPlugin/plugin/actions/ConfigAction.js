const DEFAULT_WEATHER_SETTINGS = {
  apiKey: "",
  city: "",
  unit: "metric",
  refreshRate: "0",
  rounding: "true",
  theme: DEFAULT_WEATHER_THEME,
};

class ConfigAction {
  constructor(deck, context, card) {
    this.deck = deck;
    this.context = context;
    this.card = card;
    this.settings = { ...DEFAULT_WEATHER_SETTINGS };
    this.publishedCard = null;
    this.interval = null;
    this.request = null;
  }

  configure(params, added = false) {
    const settings = { ...this.settings };
    for (const name of Object.keys(DEFAULT_WEATHER_SETTINGS)) {
      if (params[name] != null) settings[name] = params[name];
    }
    settings.apiKey = String(settings.apiKey).trim();
    settings.city = String(settings.city).trim();
    settings.refreshRate = String(settings.refreshRate);
    settings.theme = normalizeWeatherTheme(settings.theme);
    if (!added && Object.keys(settings).every(name => settings[name] === this.settings[name])) return;

    this.stop();
    this.settings = settings;
    if (added) this.publishedCard = null;
    this.refresh();

    const minutes = REFRESH_MINUTES[settings.refreshRate];
    if (settings.apiKey && settings.city && minutes > 0) {
      this.interval = setInterval(() => this.refresh(), minutes * 60_000);
    }
  }

  run() {
    if (this.settings.refreshRate === "0") this.refresh();
  }

  stop() {
    if (this.interval !== null) {
      clearInterval(this.interval);
      this.interval = null;
    }
    if (this.request) this.request.abort();
    this.request = null;
  }

  async refresh() {
    // A slow request can span multiple presses. Let it finish before polling again.
    if (this.request) return;
    const request = new AbortController();
    this.request = request;
    const { settings } = this;
    const { language } = this.deck;
    let timeout;

    try {
      if (!settings.apiKey || !settings.city) {
        const spanish = /^es(?:[-_]|$)/i.test(language || "");
        const missing = !settings.apiKey ? "key" : "city";
        await this.publish({ missing, spanish, theme: settings.theme }, request);
        return;
      }

      // Release the polling slot even when the connection stalls.
      timeout = setTimeout(() => request.abort(), 15_000);
      const weather = await fetchCurrentWeather(settings, language, request.signal);
      clearTimeout(timeout);
      timeout = undefined;
      await this.publish({
        ...weather,
        city: settings.city,
        theme: settings.theme,
        rounding: String(settings.rounding) === "true",
      }, request);
    } catch (error) {
      if (this.request === request && !request.signal.aborted) {
        const message = error instanceof WeatherApiError ? error.message : (weatherLanguage(language) === "es" ? "Sin conexión" : "Offline");
        await this.publish({ message, theme: settings.theme }, request);
      }
    } finally {
      if (timeout !== undefined) clearTimeout(timeout);
      if (this.request === request) this.request = null;
    }
  }

  async publish(view, request) {
    const key = JSON.stringify(view);
    if (request.signal.aborted || key === this.publishedCard) return;

    // Rendering is asynchronous. Settings or the key may have changed since it began.
    const image = await this.card.render(view);
    if (this.request !== request || request.signal.aborted) return;
    this.deck.setBaseDataIcon(this.context, image, "");
    this.publishedCard = key;
  }
}
