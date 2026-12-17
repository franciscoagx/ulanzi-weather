# Weather by Francisco

Current weather for the Ulanzi D200 and other supported Ulanzi Studio keypads. A key displays the city, temperature, apparent temperature, humidity, and a condition icon. The inspector supports English and Spanish, with English as the default. Themes include a weather-dependent palette, a light mode, and a pure-black dark mode.

## Install and configure

1. Extract the release ZIP so the `com.franciscoagx.weather.ulanziPlugin` directory is directly inside `%APPDATA%\Ulanzi\UlanziDeck\Plugins`.
2. Restart Ulanzi Studio, add **Weather by Francisco → Current Weather** to a key, and enter your OpenWeather API key and city.
3. Select the unit, theme, and refresh interval. **Every Minute** makes a request every 60 seconds.

The custom service UUID is `com.ulanzi.ulanzistudio.franciscoagxweather`. Add the new action to your profile if you previously used the official OpenWeather action.

## Edit the SVGs

Weather and interface artwork is stored as individual SVGs in [assets/tabler](plugins/com.franciscoagx.weather.ulanziPlugin/assets/tabler). [WeatherIcons.js](plugins/com.franciscoagx.weather.ulanziPlugin/plugin/WeatherIcons.js) maps OpenWeather condition codes to their filenames. Composite icons clip the parts of the rear shape that are behind the foreground cloud. The renderer recolors `currentColor` and strokes marked with `data-weather-accent` using the weather-specific palette in [themes.js](plugins/com.franciscoagx.weather.ulanziPlugin/plugin/themes.js). The listing icon has an [editable SVG source](plugins/com.franciscoagx.weather.ulanziPlugin/assets/tabler/weather-logo.svg) and a PNG for Ulanzi Studio. Weather cards are rendered as PNG for the device.

## Documentation and attribution

- [Ulanzi Studio plugin SDK](https://github.com/UlanziTechnology/UlanziDeckPlugin-SDK)
- [Current Weather API](https://openweathermap.org/api/current)
- [OpenWeather condition codes](https://openweathermap.org/api/weather-conditions)
- [Tailwind CSS color palette](https://v3.tailwindcss.com/docs/customizing-colors)
- [Tabler Icons v3.59.0](https://github.com/tabler/tabler-icons/tree/v3.59.0) · [MIT license](plugins/com.franciscoagx.weather.ulanziPlugin/assets/tabler/LICENSE)
- [Roboto license](plugins/com.franciscoagx.weather.ulanziPlugin/assets/fonts/LICENSE-Roboto.txt)

This is an independently named customization of the Ulanzi OpenWeather plugin. Retain third-party notices and verify redistribution rights before making the fork public.
