export const cities = [
  { id: 'omsk', name: 'Омск', region: 'Омская область', latitude: 54.9924, longitude: 73.3686 },
  { id: 'novosibirsk', name: 'Новосибирск', region: 'Новосибирская область', latitude: 55.0084, longitude: 82.9357 },
  { id: 'moscow', name: 'Москва', region: 'Центральная Россия', latitude: 55.7558, longitude: 37.6176 },
  { id: 'petersburg', name: 'Санкт-Петербург', region: 'Северо-Запад России', latitude: 59.9343, longitude: 30.3351 },
];

export const citiesById = new Map(cities.map(city => [city.id, city]));
export const defaultCity = cities[0];
