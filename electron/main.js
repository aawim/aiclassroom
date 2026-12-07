// Electron main process configuration for AI Classroom Windows Desktop
const { app, BrowserWindow, screen, ipcMain } = require('electron');
const path = require('path');

let teacherWindow = null;
let projectorWindow = null;

function createTeacherWindow() {
  teacherWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'AI Classroom — Teacher Workspace',
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const startUrl = process.env.ELECTRON_START_URL || 'http://localhost:3000';
  teacherWindow.loadURL(startUrl);

  teacherWindow.on('closed', () => {
    teacherWindow = null;
    if (projectorWindow) projectorWindow.close();
  });
}

function openProjectorWindow(displayId) {
  const displays = screen.getAllDisplays();
  let targetDisplay = displays.find((d) => d.id === displayId);
  if (!targetDisplay && displays.length > 1) {
    targetDisplay = displays[1]; // Secondary display (projector)
  } else if (!targetDisplay) {
    targetDisplay = screen.getPrimaryDisplay();
  }

  if (projectorWindow) {
    projectorWindow.focus();
    return;
  }

  projectorWindow = new BrowserWindow({
    x: targetDisplay.bounds.x + 50,
    y: targetDisplay.bounds.y + 50,
    width: targetDisplay.bounds.width,
    height: targetDisplay.bounds.height,
    title: 'AI Classroom — Student Projector View',
    backgroundColor: '#090d16',
    autoHideMenuBar: true,
    fullscreen: false, // Teacher can toggle fullscreen borderless
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const startUrl = process.env.ELECTRON_START_URL || 'http://localhost:3000';
  projectorWindow.loadURL(`${startUrl}/projector`);

  projectorWindow.on('closed', () => {
    projectorWindow = null;
    if (teacherWindow && !teacherWindow.isDestroyed()) {
      teacherWindow.webContents.send('projector-closed');
    }
  });
}

// IPC Handlers
ipcMain.handle('get-displays', () => {
  return screen.getAllDisplays().map((d, index) => ({
    id: d.id,
    index,
    bounds: d.bounds,
    isPrimary: d.id === screen.getPrimaryDisplay().id,
    label: d.id === screen.getPrimaryDisplay().id ? 'Primary Screen (Laptop)' : `Display ${index + 1} (Projector / External)`,
  }));
});

ipcMain.handle('open-projector-window', (event, displayId) => {
  openProjectorWindow(displayId);
  return true;
});

ipcMain.handle('close-projector-window', () => {
  if (projectorWindow) {
    projectorWindow.close();
    projectorWindow = null;
  }
  return true;
});

ipcMain.handle('toggle-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.setFullScreen(!win.isFullScreen());
    return win.isFullScreen();
  }
  return false;
});

ipcMain.on('sync-projector-data', (event, data) => {
  if (projectorWindow && !projectorWindow.isDestroyed()) {
    projectorWindow.webContents.send('projector-update', data);
  }
});

app.whenReady().then(() => {
  createTeacherWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createTeacherWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
