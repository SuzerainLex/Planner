import { useState } from 'react';
import { Plus, Trash2, CheckSquare, Circle, CheckCircle2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const PRIORITIES = [
  { value: 'low', label: 'Низкий', color: 'var(--text-muted)' },
  { value: 'medium', label: 'Средний', color: 'var(--warning)' },
  { value: 'high', label: 'Высокий', color: 'var(--danger)' },
];

export default function TasksView({ tasks, setTasks }) {
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [filter, setFilter] = useState('all');

  const persist = async (updated) => {
    setTasks(updated);
    await window.planner.saveTasks(updated);
  };

  const addTask = async () => {
    if (!newTitle.trim()) return;
    const task = {
      id: uuidv4(),
      title: newTitle.trim(),
      dueDate: newDate || null,
      priority: newPriority,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    await persist([task, ...tasks]);
    setNewTitle('');
    setNewDate('');
    setNewPriority('medium');
  };

  const toggleTask = async (id) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    await persist(updated);
  };

  const deleteTask = async (id) => {
    await persist(tasks.filter((t) => t.id !== id));
  };

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'done') return t.completed;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return 0;
  });

  const isOverdue = (task) =>
    task.dueDate && !task.completed && task.dueDate < new Date().toISOString().slice(0, 10);

  return (
    <div className="tasks-view">
      <div className="view-header">
        <h2>Задачи</h2>
        <div className="filter-tabs">
          {[
            { id: 'all', label: 'Все' },
            { id: 'active', label: 'Активные' },
            { id: 'done', label: 'Выполненные' },
          ].map((f) => (
            <button
              key={f.id}
              className={`filter-tab ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="task-form">
        <input
          className="task-input"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addTask()}
          placeholder="Новая задача..."
        />
        <input
          className="task-date"
          type="date"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
        />
        <select
          className="task-priority"
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
        >
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={addTask}>
          <Plus size={16} />
          Добавить
        </button>
      </div>

      <div className="tasks-list">
        {sorted.length === 0 ? (
          <div className="empty-state">
            <CheckSquare size={48} />
            <p>Нет задач</p>
          </div>
        ) : (
          sorted.map((task) => {
            const priority = PRIORITIES.find((p) => p.value === task.priority);
            return (
              <div
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue(task) ? 'overdue' : ''}`}
              >
                <button className="task-check" onClick={() => toggleTask(task.id)}>
                  {task.completed ? (
                    <CheckCircle2 size={20} color="var(--success)" />
                  ) : (
                    <Circle size={20} color="var(--text-muted)" />
                  )}
                </button>
                <div className="task-info">
                  <span className="task-title">{task.title}</span>
                  <div className="task-meta">
                    {task.dueDate && (
                      <span className={`task-date-label ${isOverdue(task) ? 'overdue' : ''}`}>
                        {new Date(task.dueDate + 'T00:00:00').toLocaleDateString('ru-RU')}
                      </span>
                    )}
                    <span className="task-priority-label" style={{ color: priority.color }}>
                      {priority.label}
                    </span>
                  </div>
                </div>
                <button className="btn btn-icon" onClick={() => deleteTask(task.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>

      <style>{`
        .tasks-view { display: flex; flex-direction: column; height: 100%; }
        .filter-tabs { display: flex; gap: 4px; }
        .filter-tab {
          padding: 6px 12px;
          border-radius: 8px;
          color: var(--text-secondary);
          font-size: 13px;
          transition: all 0.15s;
        }
        .filter-tab:hover { background: var(--bg-hover); color: var(--text-primary); }
        .filter-tab.active { background: var(--accent-soft); color: var(--accent); }
        .task-form {
          display: flex;
          gap: 8px;
          padding: 16px 24px;
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .task-input {
          flex: 1;
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          color: var(--text-primary);
          padding: 8px 12px;
          outline: none;
        }
        .task-input:focus { border-color: var(--accent); }
        .task-date, .task-priority {
          background: var(--bg-tertiary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          color: var(--text-primary);
          padding: 8px 10px;
          outline: none;
        }
        .tasks-list {
          flex: 1;
          overflow-y: auto;
          padding: 8px 16px;
        }
        .task-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius);
          margin-bottom: 4px;
          transition: background 0.15s;
        }
        .task-item:hover { background: var(--bg-secondary); }
        .task-item.completed .task-title {
          text-decoration: line-through;
          color: var(--text-muted);
        }
        .task-item.overdue { border-left: 3px solid var(--danger); }
        .task-check { flex-shrink: 0; display: flex; }
        .task-info { flex: 1; min-width: 0; }
        .task-title { font-weight: 500; display: block; }
        .task-meta { display: flex; gap: 10px; margin-top: 3px; font-size: 12px; }
        .task-date-label { color: var(--text-muted); }
        .task-date-label.overdue { color: var(--danger); font-weight: 500; }
        .task-priority-label { font-weight: 500; }
      `}</style>
    </div>
  );
}
