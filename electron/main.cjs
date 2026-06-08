const {
  app,
  BrowserWindow,
  Tray,
  Menu,
  nativeImage,
  ipcMain,
  shell,
} = require('electron');
const path = require('path');
const Store = require('electron-store');

const isDev = process.env.ELECTRON_DEV === '1';
const store = new Store({
  defaults: {
    notes: [],
    tasks: [],
    settings: {
      autoStart: true,
      minimizeToTray: true,
      theme: 'dark',
    },
  },
});

let mainWindow = null;
let tray = null;
let isQuitting = false;

function getIconPath() {
  return path.join(__dirname, '..', 'public', 'icon.png');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 800,
    minHeight: 500,
    show: false,
    title: 'Planner',
    backgroundColor: '#0f1117',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (event) => {
    const settings = store.get('settings');
    if (!isQuitting && settings.minimizeToTray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function createTray() {
  const icon = nativeImage.createFromPath(getIconPath());
  tray = new Tray(icon.resize({ width: 16, height: 16 }));

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Открыть Planner',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Выход',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setToolTip('Planner — планировщик задач');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function applyAutoStart(enabled) {
  app.setLoginItemSettings({
    openAtLogin: enabled,
    path: process.execPath,
    args: isDev ? [path.resolve('.')] : [],
  });
}

function registerIpc() {
  ipcMain.handle('get-data', () => ({
    notes: store.get('notes'),
    tasks: store.get('tasks'),
    settings: store.get('settings'),
  }));

  ipcMain.handle('save-notes', (_, notes) => {
    store.set('notes', notes);
    return true;
  });

  ipcMain.handle('save-tasks', (_, tasks) => {
    store.set('tasks', tasks);
    return true;
  });

  ipcMain.handle('save-settings', (_, settings) => {
    store.set('settings', settings);
    applyAutoStart(settings.autoStart);
    return true;
  });

  ipcMain.handle('get-auto-start', () => {
    return app.getLoginItemSettings().openAtLogin;
  });
}

app.whenReady().then(() => {
  registerIpc();
  createWindow();
  createTray();

  const settings = store.get('settings');
  applyAutoStart(settings.autoStart);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    // Keep running in tray on Windows
  }
});

app.setAppUserModelId('com.planner.app');
