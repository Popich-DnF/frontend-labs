import { useId } from 'react';
import { cities } from '../cities.js';
import { condition, formatCurrentTime, formatDay, measurement, temperature } from '../weather.js';
import styles from './Weather.module.css';

export function CitySelect({ label, value, onChange, unavailable, className = '' }) {
  const id = useId();
  return (
    <div className={`${styles.field} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={event => onChange(event.target.value)}>
        {cities.map(city => (
          <option value={city.id} key={city.id} disabled={city.id === unavailable}>{city.name}</option>
        ))}
      </select>
    </div>
  );
}

export function WeatherStatus({ status, message, onRetry }) {
  const error = status === 'error';
  return (
    <section className={styles.status} aria-label="Состояние прогноза">
      <p role={error ? 'alert' : 'status'}>{error ? 'Не удалось загрузить прогноз.' : 'Загружаем прогноз…'}</p>
      {error && (
        <>
          <p className={styles.hint}>{message}</p>
          <button className="button" type="button" onClick={onRetry}>Повторить запрос</button>
        </>
      )}
    </section>
  );
}

export function CurrentWeather({ forecast, compact = false }) {
  const { city, current } = forecast;
  const weather = condition(current.code, current.day);
  return (
    <article className={compact ? `${styles.current} ${styles.compact}` : styles.current}
      aria-label={`Текущая погода. ${city.name}`}>
      <div className={styles.reading}>
        <time className={styles.observed} dateTime={current.time}>Данные на {formatCurrentTime(current.time)}</time>
        <h2>{city.name}</h2>
        <p className={styles.temperature}>{temperature(current.temperature)}</p>
        <p className={styles.condition}><span aria-hidden="true">{weather.icon}</span> {weather.text}</p>
      </div>
      <dl className={styles.metrics}>
        <div><dt>Ощущается</dt><dd>{temperature(current.feelsLike)}</dd></div>
        <div><dt>Ветер</dt><dd>{measurement(current.wind, ' м/с')}</dd></div>
        <div><dt>Влажность</dt><dd>{measurement(current.humidity, '%')}</dd></div>
      </dl>
    </article>
  );
}

export function TemperatureRange({ day }) {
  if (!day) return <span>—</span>;
  return (
    <span className={styles.range}>
      <strong>{temperature(day.high)}</strong><span className={styles.low}> / {temperature(day.low)}</span>
    </span>
  );
}

export function DailyForecast({ days }) {
  return (
    <section className={styles.daily} aria-labelledby="daily-title">
      <h2 id="daily-title">Ближайшие 5 дней</h2>
      <ul className={styles.days}>
        {days.map(day => {
          const weather = condition(day.code);
          return (
            <li className={styles.day} key={day.date}>
              <time dateTime={day.date}>{formatDay(day.date)}</time>
              <p className={styles.dayCondition}><span aria-hidden="true">{weather.icon}</span> {weather.text}</p>
              <p className={styles.dayRange}><TemperatureRange day={day} /></p>
              <p className={styles.precipitation}>Осадки {measurement(day.precipitation, '%')}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
