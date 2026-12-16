const form = document.querySelector("#property-inspector");
const apiKeyStorage = "openweather_apiKey";
let lastSaved;

function saveSettings() {
  const settings = Utils.getFormValue(form);
  const serialized = JSON.stringify(settings);
  if (serialized === lastSaved) return;

  if (settings.apiKey) localStorage.setItem(apiKeyStorage, settings.apiKey);
  else localStorage.removeItem(apiKeyStorage);

  lastSaved = serialized;
  $UD.sendParamFromPlugin(settings);
}

function loadSettings(params) {
  // Reuse the saved key when configuring a new weather button.
  const apiKey = params.apiKey || localStorage.getItem(apiKeyStorage) || "";
  Utils.setFormValue({ ...params, apiKey, theme: normalizeWeatherTheme(params.theme) }, form);
  lastSaved = JSON.stringify(Utils.getFormValue(form));
}

// Commit completed edits so typing a key or city does not trigger partial queries.
form.addEventListener("change", saveSettings);
form.addEventListener("keydown", event => {
  if (event.key !== "Enter" || !event.target.matches("input")) return;
  event.preventDefault();
  saveSettings();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  saveSettings();
});

document.getElementById("help").addEventListener("click", event => {
  event.preventDefault();
  $UD.openUrl("https://openweathermap.org/api/current", false);
});

$UD.onConnected(() => document.querySelector(".udpi-wrapper").classList.remove("hidden"));
$UD.onAdd(({ param }) => loadSettings(param || {}));
$UD.onParamFromApp(({ param }) => loadSettings(param || {}));
$UD.connect("com.ulanzi.ulanzistudio.franciscoagxweather.config");
