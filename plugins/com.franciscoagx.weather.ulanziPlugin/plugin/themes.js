const DEFAULT_WEATHER_THEME = "weather";
const WEATHER_THEMES = new Map([
  [DEFAULT_WEATHER_THEME, { text: "#fff", metrics: "#f1f5f9" }],
  ["light", { background: "#fff", text: "#0f172a", metrics: "#475569" }],
  ["dark", { background: "#000", text: "#fff", metrics: "#d4d4d4" }],
]);

function normalizeWeatherTheme(theme) {
  // Preserve the corresponding selection for existing profiles.
  if (theme === "minimal") return "light";
  if (theme === "night") return "dark";
  return WEATHER_THEMES.has(theme) ? theme : DEFAULT_WEATHER_THEME;
}

// Tailwind CSS 3.4 palette. Each accent pairs a lighter shade with one for white cards.
const CONDITION_APPEARANCE = {
  sun:      { gradient: ["#1e40af", "#2563eb"], accents: ["#fcd34d", "#b45309"] }, // blue, amber
  moon:     { gradient: ["#0f172a", "#3730a3"], accents: ["#a5b4fc", "#4338ca"] }, // slate/indigo, indigo
  clouds:   { gradient: ["#1e293b", "#475569"], accents: ["#cbd5e1", "#475569"] }, // slate
  rain:     { gradient: ["#0c4a6e", "#0369a1"], accents: ["#7dd3fc", "#0369a1"] }, // sky
  storm:    { gradient: ["#2e1065", "#5b21b6"], accents: ["#c4b5fd", "#6d28d9"] }, // violet
  snow:     { gradient: ["#164e63", "#0e7490"], accents: ["#a5f3fc", "#0e7490"] }, // cyan
  mist:     { gradient: ["#134e4a", "#0f766e"], accents: ["#5eead4", "#0f766e"] }, // teal
  setup:    { gradient: ["#1e293b", "#475569"], accents: ["#cbd5e1", "#475569"] },
};

const CONDITION_GROUPS = {
  "01d": "sun", "01n": "moon",
  "02d": "sun", "02n": "moon",
  "03": "clouds", "04": "clouds",
  "09": "rain", "10": "rain",
  "11": "storm", "13": "snow", "50": "mist",
};

function conditionAppearance(icon) {
  return CONDITION_APPEARANCE[CONDITION_GROUPS[icon] || CONDITION_GROUPS[icon.slice(0, 2)] || "clouds"];
}
