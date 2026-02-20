import React from 'react';
import { CalendarIcon } from './Icons';
import { ErrorMessage } from './ErrorMessage';
import { displayTemp } from '../utils/conversions';

export function HistoricalView({ data, query, historicalDate, onFetch, loading, error, units = 'm' }) {
  const [start, setStart] = React.useState(historicalDate || '');
  const [end, setEnd] = React.useState('');
  const [useRange, setUseRange] = React.useState(false);

  return (
    <div className="glass section-block">
      <h3>Historical Weather</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
        {query || 'Enter a location and fetch current first.'} — Requires <strong>Standard plan</strong> or higher.
        {!query && ' If you get an error, it means this feature is not available on your current plan.'}
      </p>
      <div className="form-row">
        <label>
          <input
            type="checkbox"
            checked={useRange}
            onChange={(e) => setUseRange(e.target.checked)}
          />
          {' '}Date range
        </label>
        {!useRange && (
          <input
            type="date"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            placeholder="YYYY-MM-DD"
          />
        )}
        {useRange && (
          <>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              placeholder="Start"
            />
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              placeholder="End"
            />
          </>
        )}
        <button
          className="glass glass-sm"
          style={{ padding: '10px 18px' }}
          onClick={() => onFetch(useRange ? { start, end } : { date: start })}
          disabled={loading || !query || (useRange ? !start || !end : !start)}
        >
          {loading ? 'Loading…' : 'Fetch historical'}
        </button>
      </div>
      {error && <ErrorMessage message={error} />}
      {data?.historical && (() => {
        const tempUnit = units === 'f' ? '°F' : '°C';
        return (
        <div className="historical-grid" style={{ marginTop: 20 }}>
          {Object.entries(data.historical).map(([date, day]) => (
            <div key={date} className="glass glass-sm stat-card">
              <div className="panel-title"><CalendarIcon /> {date}</div>
              <div className="value">Min: {displayTemp(day.mintemp, units)}{tempUnit} / Max: {displayTemp(day.maxtemp, units)}{tempUnit}</div>
              <div className="hint">Avg: {displayTemp(day.avgtemp, units)}{tempUnit} · Sun: {day.sunhour}h · UV: {day.uv_index}</div>
              {day.astro && (
                <div className="hint" style={{ marginTop: 8 }}>
                  ☀️ {day.astro.sunrise} – {day.astro.sunset}
                </div>
              )}
            </div>
          ))}
        </div>
        );
      })()}
    </div>
  );
}
