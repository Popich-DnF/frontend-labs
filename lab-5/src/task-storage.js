const storageKey = 'frontend-lab-5.tasks.v1';

const initialTasks = [
  { id: 'plan', title: 'Разобрать задание по React', completed: true },
  { id: 'form', title: 'Сделать форму добавления задач', completed: true },
  { id: 'filters', title: 'Проверить фильтры списка', completed: false },
  { id: 'mobile', title: 'Сделать мобильный скриншот', completed: false },
  { id: 'submit', title: 'Собрать файлы для сдачи', completed: false },
];

function isTask(task) {
  return task
    && typeof task.id === 'string'
    && typeof task.title === 'string'
    && task.title.trim().length > 0
    && typeof task.completed === 'boolean';
}

export function loadTasks() {
  try {
    const serialized = localStorage.getItem(storageKey);
    if (serialized !== null) {
      const tasks = JSON.parse(serialized);
      if (Array.isArray(tasks) && tasks.every(isTask)
        && new Set(tasks.map(task => task.id)).size === tasks.length) {
        return tasks;
      }
    }
  } catch {
    // Use the initial examples when storage is unavailable or cannot be parsed.
  }

  return initialTasks;
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

export function newTask(title) {
  const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
  return { id, title, completed: false };
}
