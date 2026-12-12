export function Filter({ value, onChange }) {
  return (
    <fieldset className="filters">
      <legend className="filters__title">Фильтр</legend>
      <div className="filters__options">
        <label className="filters__option">
          <input
            type="checkbox"
            checked={value.incomplete}
            onChange={event => onChange('incomplete', event.target.checked)}
          />
          Показать невыполненные задачи
        </label>
        <label className="filters__option">
          <input
            type="checkbox"
            checked={value.completed}
            onChange={event => onChange('completed', event.target.checked)}
          />
          Показать выполненные задачи
        </label>
      </div>
    </fieldset>
  );
}
