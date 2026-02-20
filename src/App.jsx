import React, { useState, useEffect, useCallback } from 'react';
import { PinIcon } from './components/Icons';
import { CurrentView } from './components/CurrentView';
import { HistoricalView } from './components/HistoricalView';
import { ForecastView } from './components/ForecastView';
import { MarineView } from './components/MarineView';
import { ErrorMessage } from './components/ErrorMessage';
import { Clouds } from './components/Clouds';
import { Sun } from './components/Sun';
import {
  getCurrent,
  getHistorical,
  getHistoricalRange,
  getForecast,
  getMarine,
  getLocations,
} from './api/weatherstack';

const TABS = ['Current', 'Historical', 'Forecast', 'Marine'];

export default function App() {
  const [query, setQuery] = useState('Hanoi, Vietnam');
  const [currentData, setCurrentData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [historicalData, setHistoricalData] = useState(null);
  const [marineData, setMarineData] = useState(null);
  const [tab, setTab] = useState('Current');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [units, setUnits] = useState('m');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsTimer, setSuggestionsTimer] = useState(null);

  // Always fetch in metric (Celsius) - we'll convert for display
  const fetchCurrent = useCallback(async (q = query) => {
    if (!q?.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await getCurrent(q, 'm'); // Always fetch in metric
      setCurrentData(data);
    } catch (e) {
      setError(e.message);
      setCurrentData(null);
    } finally {
      setLoading(false);
    }
  }, [query]);

  // Disable autocomplete for free plan - it requires Standard plan
  // Users can still type and search manually
  const fetchLocations = useCallback(async (search) => {
    // Disabled to avoid wasting API calls on free plan
    // Uncomment if you have Standard plan or higher:
    // if (!search?.trim() || search.length < 2) {
    //   setSuggestions([]);
    //   return;
    // }
    // try {
    //   const res = await getLocations(search);
    //   const list = res?.results ?? res?.data ?? (Array.isArray(res) ? res : []);
    //   setSuggestions(Array.isArray(list) ? list : []);
    // } catch {
    //   setSuggestions([]);
    // }
    setSuggestions([]);
  }, []);

  useEffect(() => {
    // Only fetch current weather on load (free plan feature)
    fetchCurrent();
  }, []);

  const onLocationChange = (e) => {
    const v = e.target.value;
    setQuery(v);
    // Disabled autocomplete to save API calls
    // if (suggestionsTimer) clearTimeout(suggestionsTimer);
    // const t = setTimeout(() => fetchLocations(v), 300);
    // setSuggestionsTimer(t);
  };

  const onSelectSuggestion = (item) => {
    const name = typeof item === 'string' ? item : (item.name || item.label || item.query || '');
    const full = [name, item.country].filter(Boolean).join(', ') || name;
    setQuery(full);
    setSuggestions([]);
    setShowSuggestions(false);
    fetchCurrent(full);
  };

  const onSearch = () => {
    setShowSuggestions(false);
    fetchCurrent();
  };

  const fetchHistorical = async (opts) => {
    if (!query?.trim()) {
      setError('Please enter a location first');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // Always fetch in metric, convert for display
      const data = opts.start && opts.end
        ? await getHistoricalRange(query, opts.start, opts.end, { units: 'm' })
        : await getHistorical(query, opts.date, { units: 'm' });
      setHistoricalData(data);
      setError(null); // Clear any previous errors on success
    } catch (e) {
      // Show the exact API error message
      setError(e.message);
      setHistoricalData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchForecast = async (days) => {
    if (!query?.trim()) {
      setError('Please enter a location first');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // Always fetch in metric, convert for display
      const data = await getForecast(query, days, { units: 'm', hourly: 1 });
      setForecastData(data);
      setCurrentData((prev) => (prev ? { ...prev, forecast: data.forecast } : null));
      setError(null); // Clear any previous errors on success
    } catch (e) {
      // Show the exact API error message
      setError(e.message);
      setForecastData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchMarine = async (lat, lon) => {
    if (!lat || !lon || isNaN(lat) || isNaN(lon)) {
      setError('Please enter valid latitude and longitude');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      // Always fetch in metric, convert for display
      const data = await getMarine(lat, lon, { units: 'm' });
      setMarineData(data);
      setError(null); // Clear any previous errors on success
    } catch (e) {
      // Show the exact API error message
      setError(e.message);
      setMarineData(null);
    } finally {
      setLoading(false);
    }
  };

  const displayData = currentData && (tab === 'Current' || tab === 'Historical')
    ? { ...currentData, forecast: forecastData?.forecast }
    : currentData;

  return (
    <>
      <Clouds />
      <Sun />
      <div className="app-shell">
        <div className="location-wrap">
        <div className="glass location-bar">
          <PinIcon />
          <input
            type="text"
            value={query}
            onChange={onLocationChange}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder="City, country or coordinates (press Enter to search)"
          />
        </div>
        {showSuggestions && suggestions.length > 0 && (
          <div className="glass autocomplete-list">
            {suggestions.slice(0, 8).map((item, i) => (
              <button
                key={i}
                type="button"
                onMouseDown={() => onSelectSuggestion(item)}
              >
                {typeof item === 'string' ? item : [item.name, item.country].filter(Boolean).join(', ')}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="nav-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={t === tab ? 'active' : ''}
            onClick={() => { setTab(t); setError(null); }}
          >
            {t}
          </button>
        ))}
        <select
          value={units}
          onChange={(e) => setUnits(e.target.value)}
          style={{
            marginLeft: 'auto',
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--glass-border)',
            background: 'var(--glass-bg)',
            color: 'inherit',
          }}
        >
          <option value="m">°C / km</option>
          <option value="f">°F / mi</option>
        </select>
      </div>

      {error && <ErrorMessage message={error} />}
      {loading && tab === 'Current' && <div className="loading">Loading current weather…</div>}
      {!loading && !currentData && tab === 'Current' && !error && (
        <div className="loading">Enter a location and press Enter to fetch current weather</div>
      )}

      {tab === 'Current' && !loading && (
        <CurrentView data={displayData} units={units} />
      )}
      {tab === 'Historical' && (
        <HistoricalView
          data={historicalData}
          query={query}
          historicalDate={historicalData?.historical && Object.keys(historicalData.historical)[0]}
          onFetch={fetchHistorical}
          loading={loading}
          error={error}
          units={units}
        />
      )}
      {tab === 'Forecast' && (
        <ForecastView
          data={forecastData}
          query={query}
          forecastDays={7}
          onFetch={fetchForecast}
          loading={loading}
          error={error}
          units={units}
        />
      )}
      {tab === 'Marine' && (
        <MarineView
          data={marineData}
          onFetch={fetchMarine}
          loading={loading}
          error={error}
          units={units}
        />
      )}
      </div>
    </>
  );
}
