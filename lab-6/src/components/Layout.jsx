import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import styles from './Layout.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`shell ${styles.bar}`}>
        <Link className={styles.brand} to="/">
          <span className={styles.mark} aria-hidden="true">☼</span>
          Метеоатлас
        </Link>
        <nav className={styles.navigation} aria-label="Разделы сайта">
          <NavLink className={styles.navLink} end to="/">Обзор</NavLink>
          <NavLink className={styles.navLink} to="/forecast">Прогноз</NavLink>
          <NavLink className={styles.navLink} to="/compare">Сравнение</NavLink>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="shell">
        Данные <a href="https://open-meteo.com/">Open‑Meteo</a> ·
        {' '}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </div>
    </footer>
  );
}

export function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const section = pathname.startsWith('/forecast') ? 'Прогноз'
      : pathname === '/compare' ? 'Сравнение городов' : 'Обзор';
    document.title = `${section} — Метеоатлас`;
  }, [pathname]);

  return (
    <>
      <Header />
      <main className="shell">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
