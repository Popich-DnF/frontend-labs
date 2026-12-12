import { citiesById } from './cities.js';

const endpoint = 'https://api.open-meteo.com/v1/forecast';
const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
});
const timeFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
});
const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const weatherCodes = {
  0: ['☀', 'Ясно'], 1: ['☀', 'Преимущественно ясно'], 2: ['⛅', 'Переменная облачность'],
  3: ['☁', 'Пасмурно'], 45: ['≋', 'Туман'], 48: ['≋', 'Туман с изморозью'],
  51: ['☂', 'Слабая морось'], 53: ['☂', 'Морось'], 55: ['☂', 'Сильная морось'],
  56: ['☂', 'Слабая ледяная морось'], 57: ['☂', 'Ледяная морось'],
  61: ['☂', 'Небольшой дождь'], 63: ['☂', 'Дождь'], 65: ['☂', 'Сильный дождь'],
  66: ['☂', 'Слабый ледяной дождь'], 67: ['☂', 'Ледяной дождь'],
  71: ['❄', 'Небольшой снег'], 73: ['❄', 'Снег'], 75: ['❄', 'Сильный снег'], 77: ['❄', 'Снежные зёрна'],
  80: ['☂', 'Небольшой ливень'], 81: ['☂', 'Ливень'], 82: ['☂', 'Сильный ливень'],
  85: ['❄', 'Небольшой снежный заряд'], 86: ['❄', 'Сильный снежный заряд'],
  95: ['ϟ', 'Гроза'], 96: ['ϟ', 'Гроза с мелким градом'], 97: ['ϟ', 'Сильная гроза'], 99: ['ϟ', 'Гроза с сильным градом'],
};

function localTime(value) {
  // The API has already converted the values to the city's local time.
  return new Date(value.includes('T') ? `${value}Z` : `${value}T00:00:00Z`);
}

export function formatDay(value) {
  return dateFormat.format(localTime(value));
}

export function formatCurrentTime(value) {
  return timeFormat.format(localTime(value));
}

export function temperature(value) {
  if (!Number.isFinite(value)) return '—';
  const rounded = Math.round(value);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  return `${sign}${Math.abs(rounded)}°`;
}

export function measurement(value, unit) {
  return Number.isFinite(value) ? `${numberFormat.format(value)}${unit}` : '—';
}

export function condition(code, isDay = 1) {
  const [icon, text] = weatherCodes[code] ?? ['—', 'Нет описания'];
  return { icon: icon === '☀' && isDay === 0 ? '☾' : icon, text };
}

function normalizeForecast(result, city) {
  const { current, daily } = result;
  if (typeof current?.time !== 'string' || !Number.isFinite(localTime(current.time).getTime())
    || !Number.isFinite(current.temperature_2m) || !Array.isArray(daily?.time)
    || daily.time.length < 5 || !daily.time.slice(0, 5).every(date =>
      typeof date === 'string' && Number.isFinite(localTime(date).getTime())
    )) {
    throw new Error('Ответ не содержит полного прогноза.');
  }

  const days = daily.time.slice(0, 5).map((date, index) => ({
    date,
    high: daily.temperature_2m_max[index],
    low: daily.temperature_2m_min[index],
    precipitation: daily.precipitation_probability_max[index],
    code: daily.weather_code[index],
  }));

  return {
    city,
    current: {
      time: current.time,
      day: current.is_day,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      wind: current.wind_speed_10m,
      code: current.weather_code,
    },
    days,
  };
}

export async function fetchForecasts(cityIds, signal) {
  const selected = [...new Set(cityIds)].map(id => citiesById.get(id));
  const url = new URL(endpoint);
  url.search = new URLSearchParams({
    latitude: selected.map(city => city.latitude).join(','),
    longitude: selected.map(city => city.longitude).join(','),
    timezone: selected.map(() => 'auto').join(','),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    wind_speed_unit: 'ms',
    forecast_days: '5',
  }).toString();

  const response = await fetch(url, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error(`Open-Meteo: HTTP ${response.status}`);
  const json = await response.json();
  const results = Array.isArray(json) ? json : [json];
  if (results.length !== selected.length) throw new Error('В ответе отсутствует город.');

  return Object.fromEntries(selected.map((city, index) => [city.id, normalizeForecast(results[index], city)]));
}
