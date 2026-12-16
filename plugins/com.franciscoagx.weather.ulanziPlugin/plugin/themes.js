const DEFAULT_WEATHER_THEME = "weather";
const WEATHER_THEMES = new Map([
  [DEFAULT_WEATHER_THEME, { text: "#fff", metrics: "#fff", iconAccent: "#ffd16a" }],
  ["light", {
    background: "#fff",
    text: "#1d2831",
    metrics: "#404b54",
    iconAccent: "#a75b18",
  }],
  ["dark", {
    background: "#000",
    text: "#fff",
    metrics: "#d4d4d4",
    iconAccent: "#bcb0ff",
  }],
]);

function normalizeWeatherTheme(theme) {
  // Preserve the corresponding selection for existing profiles.
  if (theme === "minimal") return "light";
  if (theme === "night") return "dark";
  return WEATHER_THEMES.has(theme) ? theme : DEFAULT_WEATHER_THEME;
}

const WEATHER_CARD_GRADIENTS = {
  "01": ["#195cae", "#538fc3"],
  "02": ["#195cae", "#538fc3"],
  "03": ["#344d6c", "#617e9d"],
  "04": ["#293d58", "#506c89"],
  "09": ["#101b2d", "#293e57"],
  "10": ["#101c31", "#304962"],
  "11": ["#14172c", "#34425f"],
  "13": ["#345c8b", "#6795bb"],
  "50": ["#364c60", "#657e91"],
  night: ["#101a35", "#26395b"],
  setup: ["#334f70", "#708ca6"],
};
