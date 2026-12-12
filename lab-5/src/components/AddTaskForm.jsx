import { useState } from 'react';

export function AddTaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [invalid, setInvalid] = useState(false);

  function submit(event) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setInvalid(true);
      event.currentTarget.elements.title.focus();
      return;
    }

    onAdd(trimmed);
    setTitle('');
    setInvalid(false);
    event.currentTarget.elements.title.focus();
  }

  return (
    <form className="add-form" onSubmit={submit} noValidate>
      <label className="add-form__label" htmlFor="new-task">Новая задача</label>
      <div className="add-form__fields">
        <input
          id="new-task"
          name="title"
          type="text"
          value={title}
          onChange={event => {
            setTitle(event.target.value);
            if (event.target.value.trim()) setInvalid(false);
          }}
          placeholder="Например, проверить сайт"
          maxLength={100}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? 'new-task-error' : undefined}
          required
        />
        <button className="button button--primary" type="submit">Добавить</button>
      </div>
      {invalid && <p className="field-error" id="new-task-error" role="alert">Введите название задачи.</p>}
    </form>
  );
}
