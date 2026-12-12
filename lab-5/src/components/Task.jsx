import { useId, useState } from 'react';

export function Task({ task, onToggle, onRename, onDelete }) {
  const inputId = useId();
  const errorId = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [invalid, setInvalid] = useState(false);

  function edit() {
    setDraft(task.title);
    setInvalid(false);
    setEditing(true);
  }

  function save(event) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) {
      setInvalid(true);
      event.currentTarget.elements.title.focus();
      return;
    }

    onRename(task.id, title);
    setEditing(false);
  }

  return (
    <li className={task.completed ? 'task task--completed' : 'task'}>
      {editing ? (
        <form className="task__edit-form" onSubmit={save} noValidate>
          <label className="task__edit-label" htmlFor={inputId}>Название задачи</label>
          <div className="task__edit-fields">
            <input
              id={inputId}
              name="title"
              type="text"
              value={draft}
              onChange={event => {
                setDraft(event.target.value);
                if (event.target.value.trim()) setInvalid(false);
              }}
              onKeyDown={event => {
                if (event.key === 'Escape') setEditing(false);
              }}
              autoFocus
              required
              maxLength={100}
              aria-invalid={invalid || undefined}
              aria-describedby={invalid ? errorId : undefined}
            />
            <button className="button button--primary" type="submit">Сохранить</button>
            <button className="button button--secondary" type="button" onClick={() => setEditing(false)}>
              Отмена
            </button>
          </div>
          {invalid && <p className="field-error" id={errorId} role="alert">Введите название задачи.</p>}
        </form>
      ) : (
        <>
          <label className="task__name">
            <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
            <span className="task__title">{task.title}</span>
          </label>
          <div className="task__actions">
            <button
              className="button button--text"
              type="button"
              onClick={edit}
              aria-label={`Изменить задачу «${task.title}»`}
            >
              Изменить
            </button>
            <button
              className="button button--delete"
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label={`Удалить задачу «${task.title}»`}
            >
              Удалить
            </button>
          </div>
        </>
      )}
    </li>
  );
}
