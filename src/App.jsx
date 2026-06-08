import { useState, useEffect } from 'react';
import { StickyNote, CheckSquare, Settings } from 'lucide-react';
import NotesView from './components/NotesView';
import TasksView from './components/TasksView';
import SettingsView from './components/SettingsView';
import './App.css';

const TABS = [
  { id: 'notes', label: 'Заметки', icon: StickyNote },
  { id: 'tasks', label: 'Задачи', icon: CheckSquare },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [settings, setSettings] = useState({
    autoStart: true,
    minimizeToTray: true,
    theme: 'dark',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.planner.getData().then((data) => {
      setNotes(data.notes);
      setTasks(data.tasks);
      setSettings(data.settings);
      setLoading(false);
    });
  }, []);

  const pendingTasks = tasks.filter((t) => !t.completed).length;

  if (loading) {
    return (
      <div className="app loading">
        <div className="loader">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo">📋</div>
          <h1>Planner</h1>
        </div>

        <nav className="sidebar-nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === 'tasks' && pendingTasks > 0 && (
                <span className="badge">{pendingTasks}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span>{notes.length} заметок · {tasks.length} задач</span>
        </div>
      </aside>

      <main className="content">
        {activeTab === 'notes' && (
          <NotesView notes={notes} setNotes={setNotes} />
        )}
        {activeTab === 'tasks' && (
          <TasksView tasks={tasks} setTasks={setTasks} />
        )}
        {activeTab === 'settings' && (
          <SettingsView settings={settings} setSettings={setSettings} />
        )}
      </main>
    </div>
  );
}
