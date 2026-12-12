'use strict';

const apiEndpoint = 'https://api.open-meteo.com/v1/forecast';
const cities = {
  omsk: { name: 'Омск', latitude: 54.9924, longitude: 73.3686 },
  novosibirsk: { name: 'Новосибирск', latitude: 55.0084, longitude: 82.9357 },
  moscow: { name: 'Москва', latitude: 55.7558, longitude: 37.6176 },
  petersburg: { name: 'Санкт-Петербург', latitude: 59.9343, longitude: 30.3351 },
};

const weatherCodes = {
  0: ['☀', 'Ясно'],
  1: ['☀', 'Преимущественно ясно'],
  2: ['☁', 'Переменная облачность'],
  3: ['☁', 'Пасмурно'],
  45: ['≋', 'Туман'],
  48: ['≋', 'Туман с изморозью'],
  51: ['☂', 'Слабая морось'],
  53: ['☂', 'Морось'],
  55: ['☂', 'Сильная морось'],
  56: ['☂', 'Слабая ледяная морось'],
  57: ['☂', 'Ледяная морось'],
  61: ['☂', 'Небольшой дождь'],
  63: ['☂', 'Дождь'],
  65: ['☂', 'Сильный дождь'],
  66: ['☂', 'Слабый ледяной дождь'],
  67: ['☂', 'Ледяной дождь'],
  71: ['❄', 'Небольшой снег'],
  73: ['❄', 'Снег'],
  75: ['❄', 'Сильный снег'],
  77: ['❄', 'Снежные зёрна'],
  80: ['☂', 'Небольшой ливень'],
  81: ['☂', 'Ливень'],
  82: ['☂', 'Сильный ливень'],
  85: ['❄', 'Небольшой снежный заряд'],
  86: ['❄', 'Сильный снежный заряд'],
  95: ['ϟ', 'Гроза'],
  96: ['ϟ', 'Гроза с мелким градом'],
  97: ['ϟ', 'Сильная гроза'],
  99: ['ϟ', 'Гроза с сильным градом'],
};

const dashboard = document.querySelector('#dashboard');
const citySelect = document.querySelector('#city');
const refreshButton = document.querySelector('#refresh');
const retryButton = document.querySelector('#retry');
const notification = document.querySelector('#notification');
const notificationTitle = document.querySelector('#notification-title');
const notificationMessage = document.querySelector('#notification-message');
const forecast = document.querySelector('#forecast');
const announcement = document.querySelector('#forecast-status');
const hourList = document.querySelector('#hours');
const dayList = document.querySelector('#days');
let activeRequest = null;

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
});
const dayFormat = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
});
const smallNumberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

function textNode(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function condition(code, isDay = 1) {
  const [icon, label] = weatherCodes[code] ?? ['—', 'Нет описания'];
  return { icon: icon === '☀' && isDay === 0 ? '☾' : icon, label };
}

function temperature(value) {
  if (!Number.isFinite(value)) return '—';

  const rounded = Math.round(value);
  const sign = rounded > 0 ? '+' : rounded < 0 ? '−' : '';
  return `${sign}${Math.abs(rounded)}°`;
}

function measurement(value, unit) {
  return Number.isFinite(value) ? `${smallNumberFormat.format(value)}${unit}` : '—';
}

function forecastUrl(city) {
  const url = new URL(apiEndpoint);
  url.search = new URLSearchParams({
    latitude: city.latitude,
    longitude: city.longitude,
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    hourly: 'temperature_2m',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '5',
    wind_speed_unit: 'ms',
  }).toString();
  return url;
}

// Open-Meteo already returns the time in the selected city's timezone.
// Format the wall-clock values as UTC so the browser does not shift them again.
function cityTime(value) {
  return new Date(value.includes('T') ? `${value}Z` : `${value}T00:00:00Z`);
}

function renderHours(hourly, currentTime) {
  const hours = hourly.time
    .map((timestamp, index) => ({ timestamp, value: hourly.temperature_2m[index] }))
    .filter(slot => slot.timestamp > currentTime)
    .slice(0, 8);
  if (hours.length !== 8) throw new Error('Недостаточно почасовых данных.');

  const available = hours.map(slot => slot.value).filter(Number.isFinite).map(Math.round);
  const minimum = Math.min(...available);
  const range = Math.max(...available) - minimum;
  const items = hours.map(({ timestamp, value }) => {
    const item = document.createElement('li');
    item.className = 'hour';
    const track = document.createElement('span');
    track.className = 'hour__bar-track';
    track.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('span');
    bar.className = 'hour__bar';
    const height = Number.isFinite(value) ? 25 + 75 * ((Math.round(value) - minimum) / (range || 1)) : 0;
    bar.style.setProperty('--height', `${height}%`);
    track.append(bar);
    const time = textNode('time', 'hour__time', timestamp.slice(11, 16));
    time.dateTime = timestamp;
    item.append(textNode('span', 'hour__temperature', temperature(value)), track, time);
    return item;
  });

  hourList.replaceChildren(...items);
}

function renderDays(daily) {
  const items = daily.time.slice(0, 5).map((date, index) => {
    const item = document.createElement('li');
    item.className = 'day';

    const weather = condition(daily.weather_code[index]);
    const icon = textNode('span', 'day__icon', weather.icon);
    icon.setAttribute('aria-hidden', 'true');
    const description = textNode('p', 'day__weather', weather.label);
    description.prepend(icon);

    const range = textNode('p', 'day__range', temperature(daily.temperature_2m_max[index]));
    range.append(' / ', textNode('span', 'day__minimum', temperature(daily.temperature_2m_min[index])));
    const precipitation = measurement(daily.precipitation_probability_max[index], '%');

    const day = textNode('time', 'day__name', index === 0 ? 'Сегодня' : dayFormat.format(cityTime(date)));
    day.dateTime = date;
    item.append(day, description, range, textNode('p', 'day__precipitation', `Осадки ${precipitation}`));
    return item;
  });

  if (items.length !== 5) throw new Error('Недостаточно данных по дням.');
  dayList.replaceChildren(...items);
}

function renderForecast(city, data) {
  const { current, hourly, daily } = data;
  const weather = condition(current.weather_code, current.is_day);

  document.querySelector('#city-name').textContent = city.name;
  document.querySelector('#updated').textContent = `Данные на ${dateFormat.format(cityTime(current.time))}`;
  document.querySelector('#temperature').textContent = temperature(current.temperature_2m);
  document.querySelector('#condition').textContent = weather.label;
  document.querySelector('#condition-icon').textContent = weather.icon;
  document.querySelector('#feels-like').textContent = temperature(current.apparent_temperature);
  document.querySelector('#wind').textContent = measurement(current.wind_speed_10m, ' м/с');
  document.querySelector('#humidity').textContent = measurement(current.relative_humidity_2m, '%');

  renderHours(hourly, current.time);
  renderDays(daily);
}

function showNotification(title, message, allowRetry) {
  notificationTitle.textContent = title;
  notificationMessage.textContent = message;
  retryButton.hidden = !allowRetry;
  notification.hidden = false;
  forecast.hidden = true;
}

async function loadForecast() {
  const city = cities[citySelect.value];
  if (!city) return;

  activeRequest?.abort();
  const controller = new AbortController();
  activeRequest = controller;
  const timeout = setTimeout(() => controller.abort(), 10000);

  dashboard.setAttribute('aria-busy', 'true');
  refreshButton.disabled = true;
  announcement.textContent = '';
  showNotification('Загружаем прогноз', `Запрашиваем данные для города ${city.name}…`, false);

  try {
    const response = await fetch(forecastUrl(city), { signal: controller.signal, cache: 'no-store' });
    if (!response.ok) throw new Error(`Open-Meteo returned HTTP ${response.status}`);

    const data = await response.json();
    if (activeRequest !== controller) return;
    renderForecast(city, data);
    notification.hidden = true;
    forecast.hidden = false;
    announcement.textContent = `Прогноз загружен. ${city.name}.`;
  } catch (error) {
    if (activeRequest !== controller) return;
    const message = error.name === 'AbortError'
      ? 'Сервис не ответил вовремя. Попробуйте ещё раз.'
      : 'Проверьте подключение к интернету и повторите запрос.';
    showNotification('Не удалось загрузить прогноз', message, true);
  } finally {
    clearTimeout(timeout);
    if (activeRequest === controller) {
      dashboard.setAttribute('aria-busy', 'false');
      refreshButton.disabled = false;
      activeRequest = null;
    }
  }
}

citySelect.addEventListener('change', loadForecast);
refreshButton.addEventListener('click', loadForecast);
retryButton.addEventListener('click', loadForecast);
loadForecast();
