import { useSearchParams } from 'react-router';
import { cities, citiesById } from '../cities.js';
import { useForecast } from '../useForecast.js';
import { formatDay } from '../weather.js';
import { CitySelect, CurrentWeather, TemperatureRange, WeatherStatus } from '../components/Weather.jsx';
import styles from './Compare.module.css';

function ComparisonTable({ first, second }) {
  const firstDays = new Map(first.days.map(day => [day.date, day]));
  const secondDays = new Map(second.days.map(day => [day.date, day]));
  const dates = [...new Set([...firstDays.keys(), ...secondDays.keys()])].sort();

  return (
    <section className={styles.temperaturePanel} aria-labelledby="comparison-title">
      <h2 id="comparison-title">Температура по дням</h2>
      <p>Максимум и минимум за день по местному времени каждого города.</p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Дата</th>
            <th scope="col">{first.city.name}</th>
            <th scope="col">{second.city.name}</th>
          </tr>
        </thead>
        <tbody>
          {dates.map(date => (
            <tr key={date}>
              <th scope="row"><time dateTime={date}>{formatDay(date)}</time></th>
              <td><TemperatureRange day={firstDays.get(date)} /></td>
              <td><TemperatureRange day={secondDays.get(date)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Compare() {
  const [params, setParams] = useSearchParams();
  const first = citiesById.get(params.get('first')) ?? cities[0];
  const fromUrl = citiesById.get(params.get('second'));
  const defaultSecond = first.id === 'moscow' ? cities[0] : citiesById.get('moscow');
  const second = fromUrl && fromUrl.id !== first.id ? fromUrl : defaultSecond;
  const weather = useForecast([first.id, second.id]);

  return (
    <section className={styles.page} aria-labelledby="compare-title">
      <div className={styles.heading}>
        <h1 id="compare-title">Сравнение городов</h1>
        <p>Выберите два города, чтобы сопоставить текущую погоду и температуру по дням.</p>
      </div>
      <div className={styles.controls}>
        <CitySelect label="Первый город" value={first.id} unavailable={second.id}
          onChange={id => setParams({ first: id, second: second.id })} />
        <CitySelect label="Второй город" value={second.id} unavailable={first.id}
          onChange={id => setParams({ first: first.id, second: id })} />
      </div>
      {weather.status === 'ready' ? (
        <>
          <div className={styles.cards}>
            <CurrentWeather forecast={weather.data[first.id]} compact />
            <CurrentWeather forecast={weather.data[second.id]} compact />
          </div>
          <ComparisonTable first={weather.data[first.id]} second={weather.data[second.id]} />
        </>
      ) : (
        <WeatherStatus status={weather.status} message={weather.message} onRetry={weather.retry} />
      )}
    </section>
  );
}
