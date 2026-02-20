// Temperature conversion utilities
// API always returns in metric (Celsius), we convert for display

export function celsiusToFahrenheit(c) {
  if (c == null || isNaN(c)) return null;
  return Math.round((c * 9/5) + 32);
}

export function fahrenheitToCelsius(f) {
  if (f == null || isNaN(f)) return null;
  return Math.round((f - 32) * 5/9);
}

export function convertTemp(value, fromUnit, toUnit) {
  if (value == null || isNaN(value)) return value;
  if (fromUnit === toUnit) return Math.round(value);
  if (fromUnit === 'm' && toUnit === 'f') {
    return celsiusToFahrenheit(value);
  }
  if (fromUnit === 'f' && toUnit === 'm') {
    return fahrenheitToCelsius(value);
  }
  return Math.round(value);
}

// Convert temperature for display (assumes API data is in metric/Celsius)
export function displayTemp(value, displayUnit) {
  if (value == null || isNaN(value)) return '—';
  const converted = displayUnit === 'f' ? celsiusToFahrenheit(value) : Math.round(value);
  return converted;
}

// Convert speed (km/h to mph)
export function convertSpeed(kmh, displayUnit) {
  if (kmh == null || isNaN(kmh)) return '—';
  if (displayUnit === 'f') {
    return (kmh * 0.621371).toFixed(1) + ' mph';
  }
  return kmh.toFixed(1) + ' km/h';
}

// Convert distance (km to miles)
export function convertDistance(km, displayUnit) {
  if (km == null || isNaN(km)) return '—';
  if (displayUnit === 'f') {
    return (km * 0.621371).toFixed(1) + ' mi';
  }
  return km.toFixed(1) + ' km';
}
