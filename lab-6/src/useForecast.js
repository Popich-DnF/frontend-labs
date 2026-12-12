import { useEffect, useState } from 'react';
import { fetchForecasts } from './weather.js';

export function useForecast(cityIds) {
  const cityKey = cityIds.join(',');
  const [generation, setGeneration] = useState(0);
  const key = `${cityKey}/${generation}`;
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let obsolete = false;

    fetchForecasts(cityKey.split(','), controller.signal)
      .then(data => {
        if (!obsolete) setResult({ key, status: 'ready', data });
      })
      .catch(error => {
        if (obsolete) return;
        const message = error.name === 'AbortError'
          ? 'Сервис не ответил вовремя. Повторите запрос.'
          : 'Проверьте подключение к интернету и повторите запрос.';
        setResult({ key, status: 'error', message });
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      obsolete = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [cityKey, key]);

  const state = result?.key === key ? result : { status: 'loading' };
  return { ...state, retry: () => setGeneration(current => current + 1) };
}
