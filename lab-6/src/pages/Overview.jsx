import { Link } from 'react-router';
import { cities, defaultCity } from '../cities.js';
import styles from './Overview.module.css';

export function Overview() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="home-title">
        <img className={styles.heroImage} src="assets/atlas-river.jpg" width="1500" height="750" alt="" />
        <div className={styles.heroContent}>
          <h1 id="home-title">Погода на вашем маршруте</h1>
          <p>Посмотрите, что ждёт за окном, или сравните прогнозы для двух городов перед поездкой.</p>
          <div className={styles.actions}>
            <Link className="button button--light" to={`/forecast/${defaultCity.id}`}>Прогноз для Омска</Link>
            <Link className={styles.heroLink} to="/compare">Сравнить города <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className={styles.catalog} aria-labelledby="cities-title">
        <h2 id="cities-title">Выберите город</h2>
        <ul className={styles.cities}>
          {cities.map(city => (
            <li key={city.id}>
              <Link className={styles.cityLink} to={`/forecast/${city.id}`}>
                <div><h3>{city.name}</h3><p>{city.region}</p></div>
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
