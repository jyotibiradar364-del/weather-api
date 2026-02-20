import React from 'react';
import { WindIcon } from './Icons';
import { ErrorMessage } from './ErrorMessage';
import { convertSpeed } from '../utils/conversions';

export function MarineView({ data, onFetch, loading, error, units = 'm' }) {
  const [lat, setLat] = React.useState('');
  const [lon, setLon] = React.useState('');

  return (
    <div className="glass section-block">
      <h3>Marine Weather</h3>
      <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
        Enter coordinates for marine data. Requires <strong>Standard plan</strong> or higher.
        If you get an error, it means this feature is not available on your current plan.
      </p>
      <div className="form-row">
        <input
          type="text"
          placeholder="Latitude"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
        />
        <input
          type="text"
          placeholder="Longitude"
          value={lon}
          onChange={(e) => setLon(e.target.value)}
        />
        <button
          className="glass glass-sm"
          style={{ padding: '10px 18px' }}
          onClick={() => onFetch(parseFloat(lat), parseFloat(lon))}
          disabled={loading || !lat || !lon}
        >
          {loading ? 'Loading…' : 'Fetch marine'}
        </button>
      </div>
      {error && <ErrorMessage message={error} />}
      {data?.marine && (() => {
        const marineList = Array.isArray(data.marine) ? data.marine : Object.values(data.marine);
        return (
        <div className="marine-grid" style={{ marginTop: 20 }}>
          {marineList.map((m, i) => (
            <div key={i} className="glass glass-sm stat-card">
              <WindIcon />
              <div className="label">Wave / Wind</div>
              <div className="value">
                {m.wave_height ?? '—'}m / {convertSpeed(m.wind_speed, units)}
              </div>
              <div className="hint">
                {m.wind_direction} · {m.wind_degree}°
              </div>
            </div>
          ))}
        </div>
        );
      })()}
    </div>
  );
}
