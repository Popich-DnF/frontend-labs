import { Task } from './Task.jsx';

export function TaskList({ tasks, emptyMessage, onToggle, onRename, onDelete }) {
  if (tasks.length === 0) {
    return <p className="task-list__empty">{emptyMessage}</p>;
  }

  return (
    <ul className="task-list" aria-label="Список задач">
      {tasks.map(task => (
        <Task
          key={task.id}
          task={task}
          onToggle={onToggle}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
