import {
  ThermometerIcon,
  DropletIcon,
  EyeIcon,
  HumidityIcon,
  SunIcon,
  WindIcon,
  ClockIcon,
  CalendarIcon,
} from './Icons';
import { displayTemp, convertSpeed, convertDistance } from '../utils/conversions';

function formatTime(str) {
  if (!str) return '—';
  if (str.length <= 3) {
    const h = parseInt(str, 10);
    return `${h % 24}:00`;
  }
  return str;
}

function uvLevel(uv) {
  if (uv == null) return '—';
  if (uv <= 2) return `${uv} Low`;
  if (uv <= 5) return `${uv} Moderate`;
  if (uv <= 7) return `${uv} High`;
  if (uv <= 10) return `${uv} Very High`;
  return `${uv} Extreme`;
}

export function CurrentView({ data, units }) {
  if (!data?.location || !data?.current) return null;
  const { location, current } = data;
  const locName = [location.name, location.country].filter(Boolean).join(', ');
  const desc = current.weather_descriptions?.[0] || '—';
  const tempUnit = units === 'f' ? '°F' : '°C';
  
  // Convert temperatures (API data is in Celsius)
  const temp = displayTemp(current.temperature, units);
  const feelsLike = displayTemp(current.feelslike, units);
  const dewpoint = displayTemp(current.dewpoint, units);
  const maxTemp = displayTemp(current.temperature, units); // For summary

  const summary = `Today, expect ${desc.toLowerCase()} with temperatures reaching a maximum of ${maxTemp}${tempUnit}.`;

  return (
    <>
      <div className="glass current-main">
        <div className="temp">{temp}{tempUnit}</div>
        <div className="condition">{desc}</div>
        <div className="summary">{summary}</div>
      </div>

      <div className="stats-grid">
        <div className="glass glass-sm stat-card">
          <ThermometerIcon />
          <div className="label">Feels Like</div>
          <div className="value">{feelsLike !== '—' ? feelsLike : '—'}{feelsLike !== '—' ? tempUnit : ''}</div>
          <div className="hint">Humidity is making it feel warmer</div>
        </div>
        <div className="glass glass-sm stat-card">
          <DropletIcon />
          <div className="label">Precipitation</div>
          <div className="value">{(current.precip ?? 0)}" in last 24h</div>
          <div className="hint">Expected in next 24h</div>
        </div>
        <div className="glass glass-sm stat-card">
          <EyeIcon />
          <div className="label">Visibility</div>
          <div className="value">{convertDistance(current.visibility, units)}</div>
        </div>
        <div className="glass glass-sm stat-card">
          <HumidityIcon />
          <div className="label">Humidity</div>
          <div className="value">{current.humidity ?? '—'}%</div>
          <div className="hint">{dewpoint !== '—' ? `Dew point ${dewpoint}${tempUnit}` : '—'}</div>
        </div>
      </div>

      <div className="layout-grid">
        <div>
          <div className="glass uv-panel">
            <div className="panel-title">
              <SunIcon /> UV INDEX
            </div>
            <div className="value">{uvLevel(current.uv_index)}</div>
            <div className="hint" style={{ marginTop: 6 }}>Use sun protection until 16:00</div>
            <div className="uv-bar-wrap">
              <div
                className="uv-bar-indicator"
                style={{ left: `${Math.min(100, ((current.uv_index ?? 0) / 11) * 100)}%` }}
              />
            </div>
          </div>
          <div className="glass wind-panel">
            <div className="panel-title">
              <WindIcon /> WIND
            </div>
            <div className="value">{convertSpeed(current.wind_speed ?? 0, units)} Wind</div>
            <div className="hint">Gusts: {convertSpeed(current.wind_gust ?? current.wind_speed ?? 0, units)}</div>
            <div className="wind-compass">
              <span style={{ position: 'absolute', top: 2 }}>N</span>
              <span style={{ position: 'absolute', right: 2 }}>E</span>
              <span style={{ position: 'absolute', bottom: 2 }}>S</span>
              <span style={{ position: 'absolute', left: 2 }}>W</span>
            </div>
          </div>
        </div>
        <div>
          {(() => {
            const forecast = data.forecast;
            const hourlyList = Array.isArray(forecast?.hourly) ? forecast.hourly : (() => {
              const firstDay = forecast && Object.values(forecast).find((d) => d.hourly);
              return firstDay?.hourly ?? [];
            })();
            const dailyList = Array.isArray(forecast?.daily) ? forecast.daily : (forecast
              ? Object.entries(forecast).filter(([k]) => /^\d{4}-\d{2}-\d{2}$/.test(k)).map(([, d]) => d)
              : []);
            return (
              <>
            {hourlyList.length > 0 && (
            <div className="glass section-block">
              <div className="panel-title">
                <ClockIcon /> HOURLY FORECAST
              </div>
              <div className="hourly-row">
                <div className="glass-sm hour-card">
                  <span className="time">Now</span>
                  <span className="temp">{temp}{tempUnit}</span>
                  {current.weather_icons?.[0] && (
                    <img src={current.weather_icons[0]} alt="" />
                  )}
                </div>
                {(hourlyList.slice(0, 12)).map((h, i) => (
                  <div key={i} className="glass-sm hour-card">
                    <span className="time">{formatTime(h.time)}</span>
                    <span className="temp">{displayTemp(h.temperature, units)}{tempUnit}</span>
                    {h.weather_icons?.[0] && <img src={h.weather_icons[0]} alt="" />}
                  </div>
                ))}
              </div>
            </div>
            )}
            {dailyList.length > 0 && (
            <div className="glass section-block">
              <div className="panel-title">
                <CalendarIcon /> 10-DAY FORECAST
              </div>
              <div className="daily-row">
                <div className="glass-sm day-card">
                  <span className="day">Today</span>
                  <span className="temp">{temp}{tempUnit}</span>
                  {current.weather_icons?.[0] && (
                    <img src={current.weather_icons[0]} alt="" />
                  )}
                </div>
                {(dailyList.slice(0, 6)).map((d, i) => (
                  <div key={i} className="glass-sm day-card">
                    <span className="day">{d.date}</span>
                    <span className="temp">{displayTemp(d.maxtemp ?? d.avgtemp, units)}{tempUnit}</span>
                    {d.weather_icons?.[0] && <img src={d.weather_icons[0]} alt="" />}
                  </div>
                ))}
              </div>
            </div>
            )}
              </>
            );
          })()}
          {(!data.forecast?.hourly && !data.forecast?.daily) && (
            <div className="glass section-block">
              <div className="panel-title">
                <ClockIcon /> HOURLY FORECAST
              </div>
              <div className="hourly-row">
                <div className="glass-sm hour-card">
                  <span className="time">Now</span>
                  <span className="temp">{temp}{tempUnit}</span>
                  {current.weather_icons?.[0] && (
                    <img src={current.weather_icons[0]} alt="" />
                  )}
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Enable Forecast (Professional plan) for hourly and daily outlook.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
