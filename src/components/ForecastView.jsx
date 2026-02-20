import React from 'react';
import { CalendarIcon } from './Icons';
import { ErrorMessage } from './ErrorMessage';
import { displayTemp } from '../utils/conversions';

export function ForecastView({ data, query, forecastDays, onFetch, loading, error, units = 'm' }) {
  const [days, setDays] = React.useState(forecastDays || 7);

  return (
    <div className="glass section-block">
      <h3>Multi-day Forecast</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
        {query || 'Enter a location and fetch current first.'} — Requires <strong>Professional plan</strong> or higher (up to 14 days).
        {!query && ' If you get an error, it means this feature is not available on your current plan.'}
      </p>
      <div className="form-row">
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
        >
          {[1, 3, 5, 7, 10, 14].map((n) => (
            <option key={n} value={n}>{n} days</option>
          ))}
        </select>
        <button
          className="glass glass-sm"
          style={{ padding: '10px 18px' }}
          onClick={() => onFetch(days)}
          disabled={loading || !query}
        >
          {loading ? 'Loading…' : 'Fetch forecast'}
        </button>
      </div>
      {error && <ErrorMessage message={error} />}
      {data?.forecast && (() => {
        const tempUnit = units === 'f' ? '°F' : '°C';
        const dailyList = Array.isArray(data.forecast.daily)
          ? data.forecast.daily
          : Object.entries(data.forecast)
              .filter(([k]) => /^\d{4}-\d{2}-\d{2}$/.test(k))
              .map(([date, day]) => ({ ...day, date }));
        if (!dailyList.length) return null;
        return (
        <div style={{ marginTop: 20 }}>
          <div className="panel-title"><CalendarIcon /> FORECAST</div>
          {dailyList.map((day, i) => (
            <div key={i} className="glass glass-sm forecast-day">
              <span className="date">{day.date}</span>
              <span className="temps">
                {displayTemp(day.maxtemp ?? day.avgtemp, units)}{tempUnit} / {displayTemp(day.mintemp, units)}{tempUnit}
              </span>
              {day.weather_icons?.[0] && (
                <img src={day.weather_icons[0]} alt={day.weather_descriptions?.[0]} />
              )}
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {day.weather_descriptions?.[0]}
              </span>
            </div>
          ))}
        </div>
        );
      })()}
    </div>
  );
}
