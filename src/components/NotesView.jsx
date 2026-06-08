import { useState } from 'react';
import { Plus, Trash2, StickyNote } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function NotesView({ notes, setNotes }) {
  const [selectedId, setSelectedId] = useState(notes[0]?.id ?? null);

  const selected = notes.find((n) => n.id === selectedId);

  const persist = async (updated) => {
    setNotes(updated);
    await window.planner.saveNotes(updated);
  };

  const createNote = async () => {
    const note = {
      id: uuidv4(),
      title: 'Новая заметка',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [note, ...notes];
    await persist(updated);
    setSelectedId(note.id);
  };

  const updateNote = async (id, changes) => {
    const updated = notes.map((n) =>
      n.id === id
        ? { ...n, ...changes, updatedAt: new Date().toISOString() }
        : n
    );
    await persist(updated);
  };

  const deleteNote = async (id) => {
    const updated = notes.filter((n) => n.id !== id);
    await persist(updated);
    if (selectedId === id) {
      setSelectedId(updated[0]?.id ?? null);
    }
  };

  return (
    <div className="notes-view">
      <div className="view-header">
        <h2>Заметки</h2>
        <button className="btn btn-primary" onClick={createNote}>
          <Plus size={16} />
          Новая заметка
        </button>
      </div>

      <div className="notes-body">
        <div className="notes-list">
          {notes.length === 0 ? (
            <div className="list-empty">Нет заметок</div>
          ) : (
            notes.map((note) => (
              <button
                key={note.id}
                className={`note-item ${selectedId === note.id ? 'active' : ''}`}
                onClick={() => setSelectedId(note.id)}
              >
                <div className="note-item-title">{note.title || 'Без названия'}</div>
                <div className="note-item-preview">
                  {note.content.slice(0, 60) || 'Пустая заметка'}
                </div>
                <div className="note-item-date">
                  {new Date(note.updatedAt).toLocaleDateString('ru-RU')}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="note-editor">
          {selected ? (
            <>
              <div className="editor-toolbar">
                <input
                  className="editor-title"
                  value={selected.title}
                  onChange={(e) => updateNote(selected.id, { title: e.target.value })}
                  placeholder="Название заметки"
                />
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => deleteNote(selected.id)}
                  title="Удалить заметку"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                className="editor-content"
                value={selected.content}
                onChange={(e) => updateNote(selected.id, { content: e.target.value })}
                placeholder="Начните писать..."
              />
            </>
          ) : (
            <div className="empty-state">
              <StickyNote size={48} />
              <p>Выберите заметку или создайте новую</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .notes-view { display: flex; flex-direction: column; height: 100%; }
        .notes-body { display: flex; flex: 1; overflow: hidden; }
        .notes-list {
          width: 260px;
          border-right: 1px solid var(--border);
          overflow-y: auto;
          flex-shrink: 0;
        }
        .list-empty {
          padding: 24px;
          color: var(--text-muted);
          text-align: center;
        }
        .note-item {
          display: block;
          width: 100%;
          text-align: left;
          padding: 14px 16px;
          border-bottom: 1px solid var(--border);
          transition: background 0.15s;
        }
        .note-item:hover { background: var(--bg-hover); }
        .note-item.active { background: var(--accent-soft); }
        .note-item-title {
          font-weight: 500;
          margin-bottom: 4px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .note-item-preview {
          font-size: 12px;
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .note-item-date {
          font-size: 11px;
          color: var(--text-muted);
          margin-top: 6px;
        }
        .note-editor {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .editor-toolbar {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
          gap: 8px;
        }
        .editor-title {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-size: 18px;
          font-weight: 600;
          outline: none;
        }
        .editor-content {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-primary);
          padding: 16px 20px;
          resize: none;
          outline: none;
          line-height: 1.7;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}
