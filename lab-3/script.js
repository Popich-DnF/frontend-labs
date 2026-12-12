'use strict';

const form = document.querySelector('#plant-form');
const table = document.querySelector('#plant-table');
const tableBody = table.tBodies[0];
const status = document.querySelector('#table-status');
const fields = ['name', 'light', 'water', 'size', 'email'].map(name => form.elements.namedItem(name));
const storageKey = 'listva.lab3.plants.v1';
const emailPattern = /^[^\s@]+@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)*\.[a-z]{2,}$/i;

const initialPlants = Array.from(tableBody.rows, row =>
  fields.map((_, index) => row.cells[index].textContent.trim())
);

function restorePlants() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) {
      const rows = JSON.parse(saved);
      if (Array.isArray(rows) && rows.every(row =>
        Array.isArray(row) && row.length === fields.length && row.every(value => typeof value === 'string')
      )) {
        return rows;
      }
    }
  } catch {
    // Fall back to the original table if storage is blocked or contains invalid JSON.
  }

  return initialPlants;
}

const plants = restorePlants();

function persistPlants() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(plants));
    return true;
  } catch {
    return false;
  }
}

function announceChange(message) {
  const saved = persistPlants();
  status.textContent = saved ? message : `${message} Браузер не сохранил изменения.`;
  status.classList.toggle('form-feedback--error', !saved);
}

function removePlant(index) {
  const [[name]] = plants.splice(index, 1);
  renderTable();
  announceChange(`Строка «${name}» удалена.`);

  const remainingButtons = tableBody.querySelectorAll('.delete-button');
  const nextFocus = remainingButtons[Math.min(index, remainingButtons.length - 1)] ?? fields[0];
  nextFocus.focus();
}

function renderTable() {
  const rows = document.createDocumentFragment();

  plants.forEach((values, index) => {
    const row = document.createElement('tr');
    values.forEach((value, column) => {
      const cell = document.createElement(column === 0 ? 'th' : 'td');
      if (column === 0) cell.scope = 'row';
      cell.textContent = value;
      row.append(cell);
    });

    const actions = row.insertCell();
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'delete-button';
    button.textContent = 'Удалить';
    button.setAttribute('aria-label', `Удалить: ${values[0]}`);
    button.addEventListener('click', () => removePlant(index));
    actions.append(button);
    rows.append(row);
  });

  if (plants.length === 0) {
    const empty = document.createElement('tr').insertCell();
    empty.colSpan = 6;
    empty.textContent = 'В таблице пока нет растений.';
    rows.append(empty.parentElement);
  }

  tableBody.replaceChildren(rows);
}

function validate(field) {
  const value = field.value.trim();
  if (value === '') return 'Заполните поле.';
  if (value.length > field.maxLength) return `Максимум ${field.maxLength} символов.`;
  if (field.type === 'email' && (field.validity.typeMismatch || !emailPattern.test(value))) {
    return 'Введите email с доменом, например name@example.com.';
  }

  return '';
}

function displayError(field, message) {
  document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  let firstInvalid = null;

  fields.forEach(field => {
    const message = validate(field);
    displayError(field, message);
    if (message && firstInvalid === null) firstInvalid = field;
  });

  if (firstInvalid) {
    status.textContent = 'Исправьте отмеченные поля.';
    status.classList.add('form-feedback--error');
    firstInvalid.focus();
    return;
  }

  const values = fields.map(field => field.value.trim());
  plants.push(values);
  renderTable();
  announceChange(`Строка «${values[0]}» добавлена.`);
  form.reset();
  fields[0].focus();
});

fields.forEach(field => {
  field.addEventListener('input', () => {
    if (!field.hasAttribute('aria-invalid')) return;
    displayError(field, validate(field));
    if (!form.querySelector('[aria-invalid="true"]')) {
      status.textContent = '';
      status.classList.remove('form-feedback--error');
    }
  });
});

renderTable();
if (!persistPlants()) {
  status.textContent = 'Браузер не разрешил сохранение таблицы.';
  status.classList.add('form-feedback--error');
}

const slider = document.querySelector('#care-slider');
const slides = Array.from(slider.querySelectorAll('.slide'));
const position = slider.querySelector('#slide-position');
const slideStatus = slider.querySelector('#slide-status');
const pause = slider.querySelector('#slide-pause');
const interval = 5000;
let current = 0;
let timer = null;
let playing = true;

function showSlide(direction, announce = false) {
  slides[current].hidden = true;
  current = (current + direction + slides.length) % slides.length;

  const next = slides[current];
  next.classList.toggle('slide--back', direction < 0);
  next.hidden = false;
  position.textContent = `${current + 1} из ${slides.length}`;
  if (announce) {
    slideStatus.textContent = `Совет ${position.textContent}. ${next.querySelector('h3').textContent}`;
  }
}

function restartTimer() {
  clearInterval(timer);
  timer = playing ? setInterval(() => showSlide(1), interval) : null;
}

function navigate(direction) {
  showSlide(direction, true);
  restartTimer();
}

slider.querySelector('#slide-prev').addEventListener('click', () => navigate(-1));
slider.querySelector('#slide-next').addEventListener('click', () => navigate(1));
pause.addEventListener('click', () => {
  playing = !playing;
  pause.textContent = playing ? 'Пауза' : 'Продолжить';
  restartTimer();
});

restartTimer();
