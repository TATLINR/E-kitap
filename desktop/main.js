/**
 * Raf E-Kitap — Electron Masaüstü Ana Süreci (Windows / macOS / Linux)
 * Yerel raf:// protokolü ile ES modülleri, PDF.js Web Worker, Web Audio API ve
 * IndexedDB depolamasını ağ portu açmadan %100 çevrimdışı çalıştırır.
 */

const { app, BrowserWindow, Menu, dialog, ipcMain, protocol } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const APP_ROOT = path.resolve(__dirname, '..');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const SUPPORTED_EXTS = new Set(['.epub', '.pdf', '.txt']);

// ES Modules + Web Workers + IndexedDB için ayrıcalıklı yerel protokol
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'raf',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }
]);

let mainWindow = null;
let pendingOpenFiles = [];

function getWindowStatePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  try {
    const raw = fs.readFileSync(getWindowStatePath(), 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.width === 'number' && typeof parsed.height === 'number') {
      return {
        width: Math.max(460, Math.min(2400, parsed.width)),
        height: Math.max(640, Math.min(1600, parsed.height)),
        x: typeof parsed.x === 'number' ? parsed.x : undefined,
        y: typeof parsed.y === 'number' ? parsed.y : undefined,
        maximized: Boolean(parsed.maximized)
      };
    }
  } catch (_) {}
  return { width: 1220, height: 820, maximized: false };
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  try {
    const maximized = win.isMaximized();
    const bounds = maximized ? win.getNormalBounds() : win.getBounds();
    fs.writeFileSync(
      getWindowStatePath(),
      JSON.stringify({ ...bounds, maximized }, null, 2),
      'utf-8'
    );
  } catch (_) {}
}

function getMimeTypeForBook(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.epub') return 'application/epub+zip';
  if (ext === '.pdf') return 'application/pdf';
  return 'text/plain';
}

function readBookPayload(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!SUPPORTED_EXTS.has(ext) || !fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  return {
    name: path.basename(filePath),
    mimeType: getMimeTypeForBook(filePath),
    bytes: new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)
  };
}

function extractBookArgs(argv) {
  return (argv || []).filter((arg) => {
    if (!arg || arg.startsWith('-')) return false;
    const ext = path.extname(arg).toLowerCase();
    return SUPPORTED_EXTS.has(ext) && fs.existsSync(arg);
  });
}

function sendFilesToRenderer(filePaths) {
  if (!mainWindow || mainWindow.isDestroyed()) {
    pendingOpenFiles.push(...filePaths);
    return;
  }
  const payloads = filePaths.map(readBookPayload).filter(Boolean);
  if (payloads.length > 0) {
    mainWindow.webContents.send('raf:import-files', payloads);
  }
}

async function openNativeBookDialog() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Kitap Seç (EPUB, PDF veya TXT)',
    buttonLabel: 'Rafa Ekle',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'E-Kitaplar', extensions: ['epub', 'pdf', 'txt'] },
      { name: 'EPUB Kitaplar', extensions: ['epub'] },
      { name: 'PDF Belgeleri', extensions: ['pdf'] },
      { name: 'Metin Dosyaları', extensions: ['txt'] }
    ]
  });
  if (result.canceled || !result.filePaths.length) return [];
  return result.filePaths.map(readBookPayload).filter(Boolean);
}

function buildAppMenu() {
  const sendCommand = (cmd, arg) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('raf:menu-command', { cmd, arg });
    }
  };

  const template = [
    ...(process.platform === 'darwin'
      ? [{
          label: app.name,
          submenu: [
            { role: 'about', label: 'Raf Hakkında' },
            { type: 'separator' },
            { role: 'hide', label: 'Gizle' },
            { role: 'hideOthers', label: 'Diğerlerini Gizle' },
            { role: 'unhide', label: 'Tümünü Göster' },
            { type: 'separator' },
            { role: 'quit', label: 'Çıkış' }
          ]
        }]
      : []),
    {
      label: 'Dosya',
      submenu: [
        {
          label: 'Kitap Ekle (EPUB / PDF / TXT)...',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const files = await openNativeBookDialog();
            if (files.length > 0 && mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('raf:import-files', files);
            }
          }
        },
        { type: 'separator' },
        process.platform === 'darwin'
          ? { role: 'close', label: 'Pencereyi Kapat' }
          : { role: 'quit', label: 'Çıkış' }
      ]
    },
    {
      label: 'Gezinme',
      submenu: [
        { label: 'Kitaplık', accelerator: 'CmdOrCtrl+1', click: () => sendCommand('view', 'library') },
        { label: 'Okuyucu', accelerator: 'CmdOrCtrl+2', click: () => sendCommand('view', 'reader') },
        { label: 'Fon Müziği', accelerator: 'CmdOrCtrl+3', click: () => sendCommand('view', 'music') },
        { label: 'Çevrimdışı & Ayarlar', accelerator: 'CmdOrCtrl+4', click: () => sendCommand('view', 'offline') },
        { type: 'separator' },
        { label: 'Fon Müziğini Başlat / Durdur', accelerator: 'CmdOrCtrl+M', click: () => sendCommand('toggle-music') }
      ]
    },
    {
      label: 'Görünüm',
      submenu: [
        { label: 'Odak Modu', accelerator: 'CmdOrCtrl+Shift+F', click: () => sendCommand('toggle-focus') },
        { role: 'togglefullscreen', label: 'Tam Ekran' },
        { type: 'separator' },
        { role: 'zoomIn', label: 'Yakınlaştır' },
        { role: 'zoomOut', label: 'Uzaklaştır' },
        { role: 'resetZoom', label: 'Varsayılan Boyut' },
        ...(process.argv.includes('--dev') ? [{ type: 'separator' }, { role: 'toggleDevTools', label: 'Geliştirici Araçları' }] : [])
      ]
    },
    {
      label: 'Yardım',
      submenu: [
        {
          label: 'Raf E-Kitap Hakkında',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Raf E-Kitap',
              message: 'Raf — Kişisel E-Kitaplık ve Çevrimdışı Okuyucu',
              detail: `Sürüm ${app.getVersion()}\n\nAhşap 3D izometrik kitaplık, çevrimdışı EPUB / PDF / TXT okuma, 5 okuma modu ve yerleşik fon müziği motoru.`
            });
          }
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function registerLocalProtocol() {
  protocol.handle('raf', (request) => {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname || '/');
    if (pathname === '/' || pathname === '') pathname = '/index.html';

    const resolved = path.resolve(APP_ROOT, '.' + pathname);
    if (!resolved.startsWith(APP_ROOT + path.sep) && resolved !== APP_ROOT) {
      return new Response('Forbidden', { status: 403 });
    }
    if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      return new Response('Not Found', { status: 404 });
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = fs.readFileSync(resolved);
    return new Response(data, {
      status: 200,
      headers: { 'content-type': contentType }
    });
  });
}

function createWindow() {
  const winState = loadWindowState();

  mainWindow = new BrowserWindow({
    width: winState.width,
    height: winState.height,
    x: winState.x,
    y: winState.y,
    minWidth: 420,
    minHeight: 620,
    title: 'Raf — Kişisel E-Kitaplık',
    backgroundColor: '#2B1B12',
    icon: path.join(APP_ROOT, 'assets', 'icons', 'icon-512.png'),
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  if (winState.maximized) {
    mainWindow.maximize();
  }

  mainWindow.loadURL('raf://app/index.html');

  mainWindow.webContents.on('did-finish-load', () => {
    if (pendingOpenFiles.length > 0) {
      const batch = pendingOpenFiles.splice(0);
      sendFilesToRenderer(batch);
    }
  });

  mainWindow.on('close', () => saveWindowState(mainWindow));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Single-instance lock for Windows/Linux file associations
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
    const files = extractBookArgs(argv);
    if (files.length) sendFilesToRenderer(files);
  });

  app.on('open-file', (event, filePath) => {
    event.preventDefault();
    sendFilesToRenderer([filePath]);
  });

  app.whenReady().then(() => {
    registerLocalProtocol();
    buildAppMenu();

    ipcMain.handle('raf:open-book-dialog', () => openNativeBookDialog());

    const initialFiles = extractBookArgs(process.argv);
    if (initialFiles.length) pendingOpenFiles.push(...initialFiles);

    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
