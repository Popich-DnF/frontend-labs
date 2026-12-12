import { useEffect, useState } from 'react';
import { AddTaskForm } from './components/AddTaskForm.jsx';
import { Filter } from './components/Filter.jsx';
import { TaskList } from './components/TaskList.jsx';
import { loadTasks, newTask, saveTasks } from './task-storage.js';

export function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [filters, setFilters] = useState({ completed: true, incomplete: true });
  const [status, setStatus] = useState('');
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    setStorageAvailable(saveTasks(tasks));
  }, [tasks]);

  const completedCount = tasks.filter(task => task.completed).length;
  const visibleTasks = tasks.filter(task => filters[task.completed ? 'completed' : 'incomplete']);
  const emptyMessage = tasks.length === 0 ? 'Задач пока нет.' : 'По выбранным фильтрам задач нет.';

  function addTask(title) {
    const task = newTask(title);
    setTasks(current => [...current, task]);
    setStatus(`Добавлена задача «${title}».`);
  }

  function toggleTask(id) {
    setTasks(current => current.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
    setStatus('');
  }

  function renameTask(id, title) {
    setTasks(current => current.map(task => task.id === id ? { ...task, title } : task));
    setStatus(`Название изменено на «${title}».`);
  }

  function deleteTask(id) {
    setTasks(current => current.filter(task => task.id !== id));
    setStatus('Задача удалена.');
  }

  function changeFilter(filter, checked) {
    setFilters(current => ({ ...current, [filter]: checked }));
    setStatus('');
  }

  return (
    <div className="shell">
      <header className="header">
        <span className="header__icon" aria-hidden="true">✓</span>
        Планер
      </header>
      <main>
        <div className="summary">
          <h1>Мои задачи</h1>
          <div className="progress-card">
            <div className="progress-card__row">
              <label htmlFor="task-progress">Выполнено</label>
              <strong>{completedCount} из {tasks.length}</strong>
            </div>
            <progress id="task-progress" value={completedCount} max={tasks.length || 1} />
          </div>
        </div>

        <AddTaskForm onAdd={addTask} />
        <section className="board" aria-labelledby="tasks-title">
          <div className="board__header">
            <h2 id="tasks-title">Список задач</h2>
            <Filter value={filters} onChange={changeFilter} />
          </div>
          <TaskList
            tasks={visibleTasks}
            emptyMessage={emptyMessage}
            onToggle={toggleTask}
            onRename={renameTask}
            onDelete={deleteTask}
          />
        </section>
        <p className="visually-hidden" role="status">{status}</p>
        {!storageAvailable && (
          <p className="storage-warning" role="alert">Браузер не сохранил задачи. После закрытия страницы изменения могут пропасть.</p>
        )}
      </main>
    </div>
  );
}
