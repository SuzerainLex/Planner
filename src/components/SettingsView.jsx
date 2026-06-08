import { useEffect, useState } from 'react';

export default function SettingsView({ settings, setSettings }) {
  const [autoStartActual, setAutoStartActual] = useState(null);

  useEffect(() => {
    window.planner.getAutoStart().then(setAutoStartActual);
  }, [settings.autoStart]);

  const update = async (changes) => {
    const updated = { ...settings, ...changes };
    setSettings(updated);
    await window.planner.saveSettings(updated);
  };

  return (
    <div className="settings-view">
      <div className="view-header">
        <h2>Настройки</h2>
      </div>

      <div className="settings-body">
        <div className="setting-group">
          <h3>Запуск</h3>

          <label className="setting-row">
            <div>
              <div className="setting-label">Автозапуск при старте Windows</div>
              <div className="setting-desc">
                Planner будет запускаться автоматически при включении компьютера
                {autoStartActual !== null && (
                  <span className={`status ${autoStartActual ? 'on' : 'off'}`}>
                    {' '}· Сейчас: {autoStartActual ? 'включён' : 'выключен'}
                  </span>
                )}
              </div>
            </div>
            <input
              type="checkbox"
              className="toggle"
              checked={settings.autoStart}
              onChange={(e) => update({ autoStart: e.target.checked })}
            />
          </label>

          <label className="setting-row">
            <div>
              <div className="setting-label">Сворачивать в трей</div>
              <div className="setting-desc">
                При закрытии окна приложение останется в системном трее
              </div>
            </div>
            <input
              type="checkbox"
              className="toggle"
              checked={settings.minimizeToTray}
              onChange={(e) => update({ minimizeToTray: e.target.checked })}
            />
          </label>
        </div>

        <div className="setting-group">
          <h3>О приложении</h3>
          <div className="about-card">
            <div className="about-logo">📋</div>
            <div>
              <div className="about-name">Planner v1.0.0</div>
              <div className="about-desc">
                Планировщик задач и заметок для Windows.
                Все данные хранятся локально на вашем компьютере.
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .settings-view { display: flex; flex-direction: column; height: 100%; }
        .settings-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px;
          max-width: 600px;
        }
        .setting-group { margin-bottom: 32px; }
        .setting-group h3 {
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
          margin-bottom: 12px;
        }
        .setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          margin-bottom: 8px;
          cursor: pointer;
        }
        .setting-label { font-weight: 500; margin-bottom: 4px; }
        .setting-desc { font-size: 12px; color: var(--text-muted); }
        .status.on { color: var(--success); }
        .status.off { color: var(--text-muted); }
        .toggle {
          width: 44px;
          height: 24px;
          appearance: none;
          background: var(--bg-tertiary);
          border-radius: 12px;
          position: relative;
          cursor: pointer;
          flex-shrink: 0;
          border: 1px solid var(--border);
          transition: background 0.2s;
        }
        .toggle:checked { background: var(--accent); border-color: var(--accent); }
        .toggle::after {
          content: '';
          position: absolute;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          top: 2px;
          left: 2px;
          transition: transform 0.2s;
        }
        .toggle:checked::after { transform: translateX(20px); }
        .about-card {
          display: flex;
          gap: 16px;
          padding: 20px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }
        .about-logo { font-size: 32px; }
        .about-name { font-weight: 600; margin-bottom: 6px; }
        .about-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.6; }
      `}</style>
    </div>
  );
}
