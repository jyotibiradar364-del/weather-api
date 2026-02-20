const API_KEY = 'abcb3260ee591a361af1d220fabd3f6b';
const BASE = 'https://api.weatherstack.com';

// Rate limit / usage limit error codes from Weatherstack
export const RATE_LIMIT_CODES = [104, 429];

function buildParams(obj) {
  const params = new URLSearchParams({ access_key: API_KEY, ...obj });
  return params.toString();
}

function getApiErrorMessage(data, fallback) {
  if (!data?.error) return null;
  const err = data.error;
  const message = err.info || err.message || fallback;
  return { message, code: err.code, type: err.type };
}

function handleResponse(data, fallback) {
  const parsed = getApiErrorMessage(data, fallback);
  if (parsed) throw new Error(parsed.message);
  return data;
}

export async function getCurrent(query, units = 'm') {
  const qs = buildParams({ query, units });
  const res = await fetch(`${BASE}/current?${qs}`);
  const data = await res.json();
  return handleResponse(data, 'Current weather request failed');
}

export async function getHistorical(query, historicalDate, options = {}) {
  const { hourly = 0, interval, units = 'm' } = options;
  const params = { query, units, historical_date: historicalDate, hourly: hourly ? 1 : 0 };
  if (interval) params.interval = interval;
  const qs = buildParams(params);
  const res = await fetch(`${BASE}/historical?${qs}`);
  const data = await res.json();
  return handleResponse(data, 'Historical weather request failed');
}

export async function getHistoricalRange(query, startDate, endDate, options = {}) {
  const { hourly = 0, interval, units = 'm' } = options;
  const params = {
    query,
    units,
    historical_date_start: startDate,
    historical_date_end: endDate,
    hourly: hourly ? 1 : 0,
  };
  if (interval) params.interval = interval;
  const qs = buildParams(params);
  const res = await fetch(`${BASE}/historical?${qs}`);
  const data = await res.json();
  return handleResponse(data, 'Historical range request failed');
}

export async function getForecast(query, forecastDays = 7, options = {}) {
  const { hourly = 0, interval, units = 'm' } = options;
  const params = { query, units, forecast_days: forecastDays, hourly: hourly ? 1 : 0 };
  if (interval) params.interval = interval;
  const qs = buildParams(params);
  const res = await fetch(`${BASE}/forecast?${qs}`);
  const data = await res.json();
  return handleResponse(data, 'Forecast request failed');
}

export async function getMarine(lat, lon, options = {}) {
  const { units = 'm' } = options;
  const qs = buildParams({ query: `${lat},${lon}`, units });
  const res = await fetch(`${BASE}/marine?${qs}`);
  const data = await res.json();
  return handleResponse(data, 'Marine weather request failed');
}

export async function getLocations(query) {
  const qs = buildParams({ query });
  const res = await fetch(`${BASE}/locations?${qs}`);
  const data = await res.json();
  return handleResponse(data, 'Location search failed');
}
