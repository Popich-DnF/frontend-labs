import { useNavigate, useParams } from 'react-router';
import { citiesById, defaultCity } from '../cities.js';
import { useForecast } from '../useForecast.js';
import { CitySelect, CurrentWeather, DailyForecast, WeatherStatus } from '../components/Weather.jsx';
import styles from './Forecast.module.css';

export function Forecast() {
  const { cityId } = useParams();
  const navigate = useNavigate();
  const city = citiesById.get(cityId) ?? defaultCity;
  const weather = useForecast([city.id]);

  return (
    <section className={styles.page} aria-labelledby="forecast-title">
      <div className={styles.heading}>
        <div>
          <h1 id="forecast-title">Прогноз погоды</h1>
          <p>Текущие условия и прогноз на ближайшие пять дней.</p>
        </div>
        <CitySelect className={styles.selector} label="Город" value={city.id}
          onChange={id => navigate(`/forecast/${id}`)} />
      </div>
      {weather.status === 'ready' ? (
        <div className={styles.results}>
          <CurrentWeather forecast={weather.data[city.id]} />
          <DailyForecast days={weather.data[city.id].days} />
        </div>
      ) : (
        <WeatherStatus status={weather.status} message={weather.message} onRetry={weather.retry} />
      )}
    </section>
  );
}
