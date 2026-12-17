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
  sun:      { gradient: ["#195cae", "#538fc3"], accents: ["#fcd34d", "#b45309"] }, // original daytime blue, amber
  moon:     { gradient: ["#0f172a", "#3730a3"], accents: ["#ede9fe", "#7c3aed"] }, // slate/indigo, violet
  clouds:   { gradient: ["#1e293b", "#475569"], accents: ["#cbd5e1", "#475569"] }, // slate
  overcast: { gradient: ["#1e293b", "#475569"], accents: ["#cbd5e1", "#64748b"] }, // slate
  rain:     { gradient: ["#0c4a6e", "#0369a1"], accents: ["#bfdbfe", "#2563eb"] }, // sky, blue
  storm:    { gradient: ["#2e1065", "#5b21b6"], accents: ["#fde047", "#a16207"] }, // violet, yellow
  snow:     { gradient: ["#164e63", "#0e7490"], accents: ["#f0f9ff", "#0284c7"] }, // cyan, sky
  mist:     { gradient: ["#18181b", "#52525b"], accents: ["#d1d5db", "#4b5563"] }, // zinc, gray
  setup:    { gradient: ["#1e293b", "#475569"], accents: ["#cbd5e1", "#475569"] },
};

const CONDITION_GROUPS = {
  "01d": "sun", "01n": "moon",
  "02d": "sun", "02n": "moon",
  "03": "clouds", "04": "overcast",
  "09": "rain", "10": "rain",
  "11": "storm", "13": "snow", "50": "mist",
};

function conditionAppearance(icon) {
  return CONDITION_APPEARANCE[CONDITION_GROUPS[icon] || CONDITION_GROUPS[icon.slice(0, 2)] || "clouds"];
}
