const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const BackendManager = require('./backend-setup');
const isDev = process.env.NODE_ENV === 'development';

let mainWindow;
const backendManager = new BackendManager();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    title: 'OneM',
    icon: path.join(__dirname, '../public/logo.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true
    },
    frame: true,
    backgroundColor: '#ffffff',
    show: false // لا تظهر النافذة حتى تكون جاهزة
  });

  // عرض النافذة عندما تكون جاهزة
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  // تحميل التطبيق
  if (isDev) {
    // في وضع التطوير، نحمل من Vite dev server
    mainWindow.loadURL('http://localhost:5173');
    // فتح Developer Tools
    mainWindow.webContents.openDevTools();
  } else {
    // في الإنتاج، نحمل من الملفات المبنية
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // إعادة التحميل عند حدوث خطأ
  mainWindow.webContents.on('did-fail-load', () => {
    console.log('Failed to load, retrying...');
    setTimeout(() => {
      if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
      } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
      }
    }, 1000);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// عند استعداد التطبيق
app.whenReady().then(async () => {
  try {
    // بدء Backend Server
    await backendManager.start();
    console.log('✅ Backend ready');
    
    // انتظار قليلاً حتى يبدأ Backend
    setTimeout(() => {
      createWindow();
    }, isDev ? 500 : 2000);
  } catch (error) {
    console.error('❌ Failed to start backend:', error);
    // إنشاء النافذة على أي حال
    createWindow();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// إغلاق التطبيق عند إغلاق جميع النوافذ
app.on('window-all-closed', async () => {
  if (process.platform !== 'darwin') {
    await backendManager.stop();
    app.quit();
  }
});

// إيقاف Backend عند إغلاق التطبيق
app.on('before-quit', async (event) => {
  if (backendManager.getStatus().isRunning) {
    event.preventDefault();
    await backendManager.stop();
    app.quit();
  }
});

// التعامل مع IPC events
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-app-path', () => {
  return app.getAppPath();
});

ipcMain.handle('get-backend-status', () => {
  return backendManager.getStatus();
});

ipcMain.handle('restart-backend', async () => {
  await backendManager.restart();
  return backendManager.getStatus();
});

