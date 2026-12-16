const weatherActions = new Map();
const weatherCard = new WeatherCard();

function addWeatherAction({ context, param }) {
  let action = weatherActions.get(context);
  if (!action) {
    action = new ConfigAction($UD, context, weatherCard);
    weatherActions.set(context, action);
  }
  action.configure(param || {}, true);
}

function updateWeatherSettings({ context, param }) {
  weatherActions.get(context)?.configure(param || {});
}

$UD.onAdd(addWeatherAction);
$UD.onParamFromApp(updateWeatherSettings);
$UD.onParamFromPlugin(updateWeatherSettings);
$UD.onRun(event => {
  const action = weatherActions.get(event.context);
  if (action) action.run();
  else addWeatherAction(event);
});

$UD.onClear(({ param }) => {
  for (const { context } of param || []) {
    weatherActions.get(context)?.stop();
    weatherActions.delete(context);
  }
});

$UD.connect("com.ulanzi.ulanzistudio.franciscoagxweather");
