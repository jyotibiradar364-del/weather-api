# Weather App (Weatherstack)

Minimal, glassmorphic React weather app using the [Weatherstack API](https://weatherstack.com/).

## Features

- **Current weather** — Real-time conditions, feels like, precipitation, visibility, humidity, UV index, wind
- **Historical** — Single date or date range (Standard plan+)
- **Forecast** — Multi-day forecast up to 14 days with optional hourly (Professional plan+)
- **Marine** — Marine weather by latitude/longitude (Standard plan+)
- **Locations** — Location search/autocomplete (Standard plan+)
- Units: °C/km or °F/mi

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## API key

The app uses the Weatherstack API key provided in the project. For production, consider using a backend proxy so the key is not exposed in the client.

## Plan limits

- **Free:** Current weather only.
- **Standard:** + Historical, Marine, Locations.
- **Professional:** + Forecast (up to 14 days).

Errors from the API (e.g. plan limit) are shown in the UI.
