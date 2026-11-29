'use strict';
// Mae's HSK for Windows and macOS: the offline bundle of ../app (the NATIVE=1
// build, the one the Android app ships) in a desktop window. The page gets no
// Node.js and no network; every file is read from the folder shipped with the app.
const { app, BrowserWindow, Menu, dialog, nativeTheme, protocol, session, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

// The page's origin. The learner's progress is in IndexedDB, which is stored
// per origin: changing either part makes every installed copy start empty.
const SCHEME = 'app';
const HOST = 'mae-hsk';
const ORIGIN = `${SCHEME}://${HOST}`;

const WEB_ROOT = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.resolve(__dirname, '../app/dist');

// Progress is kept in <appData>/mae-hsk whatever the app is called on screen,
// for the same reason as ORIGIN. Set before the single-instance lock, which is
// taken per data folder. (--user-data-dir is how the test gets an empty one.)
if (!app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', path.join(app.getPath('appData'), 'mae-hsk'));
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
};

// The page may load only its own files. 'unsafe-inline' styles: the stroke-order
// drawings and the UI set style attributes.
const CSP = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const plain = (status, extra) => new Response(null, { status, headers: extra });

/** Parse a single-range "Range" header; undefined if absent or not understood. */
function byteRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!m || (m[1] === '' && m[2] === '') || size === 0) return undefined;
  if (m[1] === '') {
    const suffix = Number(m[2]);
    return suffix > 0 ? { start: Math.max(0, size - suffix), end: size - 1 } : null;
  }
  const start = Number(m[1]);
  if (m[2] !== '' && Number(m[2]) < start) return undefined; // not a range: ignored
  if (start >= size) return null; // not satisfiable
  return { start, end: m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1) };
}

/** Serve app://mae-hsk/<path> from WEB_ROOT. */
async function serve(request) {
  const url = new URL(request.url);
  if (!isOurs(request.url)) return plain(404);
  if (request.method !== 'GET' && request.method !== 'HEAD') return plain(405, { Allow: 'GET, HEAD' });

  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    return plain(400);
  }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(WEB_ROOT, rel);
  if (!file.startsWith(WEB_ROOT + path.sep)) return plain(403);

  let handle;
  try {
    handle = await fs.promises.open(file, 'r');
    const stat = await handle.stat();
    if (!stat.isFile()) return plain(404);

    const ext = path.extname(file).toLowerCase();
    const headers = {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Accept-Ranges': 'bytes',
      'X-Content-Type-Options': 'nosniff',
    };
    if (ext === '.html') headers['Content-Security-Policy'] = CSP;

    // Audio elements ask for byte ranges.
    const range = byteRange(request.headers.get('range'), stat.size);
    if (range === null) return plain(416, { 'Content-Range': `bytes */${stat.size}` });
    const start = range ? range.start : 0;
    const length = range ? range.end - range.start + 1 : stat.size;
    headers['Content-Length'] = String(length);
    if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${stat.size}`;
    const status = range ? 206 : 200;
    if (request.method === 'HEAD') return new Response(null, { status, headers });

    const body = Buffer.alloc(length);
    let read = 0;
    while (read < length) {
      const { bytesRead } = await handle.read(body, read, length - read, start + read);
      if (bytesRead === 0) return plain(500); // the file shrank while being read
      read += bytesRead;
    }
    return new Response(body, { status, headers });
  } catch (e) {
    return plain(e && (e.code === 'ENOENT' || e.code === 'ENOTDIR' || e.code === 'EISDIR') ? 404 : 500);
  } finally {
    await handle?.close();
  }
}

/** Whether a URL or origin string is the app's own. (Node gives custom schemes the origin "null".) */
function isOurs(target) {
  try {
    const url = new URL(target);
    return url.protocol === `${SCHEME}:` && url.host === HOST;
  } catch {
    return false;
  }
}

/** Links that leave the app open in the system browser; nothing else does. */
function openOutside(target) {
  let url;
  try {
    url = new URL(target);
  } catch {
    return;
  }
  if (url.protocol === 'https:' || url.protocol === 'http:') void shell.openExternal(url.href);
}

function buildMenu() {
  const mac = process.platform === 'darwin';
  return Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { role: 'fileMenu' }, // Close Window on macOS, Quit elsewhere
    { role: 'editMenu' }, // without it copy and paste shortcuts do nothing on macOS
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        // Ctrl/Cmd and "=" (the "+" key without Shift) also zooms in.
        { role: 'zoomIn', accelerator: 'CommandOrControl+=', visible: false, acceleratorWorksWhenHidden: true },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    { role: 'windowMenu' },
  ]);
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1040,
    height: 820,
    minWidth: 340,
    minHeight: 520,
    show: false,
    title: "Mae's HSK",
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#171310' : '#fbf7f2',
    autoHideMenuBar: true, // Windows: the menu shows with Alt
    webPreferences: {
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      // The built-in spell checker would underline pinyin and fetch dictionaries.
      spellcheck: false,
    },
  });
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => {
    win = null;
  });

  const contents = win.webContents;
  contents.setWindowOpenHandler(({ url }) => {
    openOutside(url);
    return { action: 'deny' };
  });
  contents.on('will-navigate', (event, url) => {
    if (isOurs(url)) return;
    event.preventDefault();
    openOutside(url);
  });

  void win.loadURL(`${ORIGIN}/`);
}

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

// One running copy: two would open the same database folder.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!win) {
      if (app.isReady()) createWindow(); // macOS keeps running with its window closed
      return;
    }
    if (win.isMinimized()) win.restore();
    win.focus();
  });

  app.whenReady().then(() => {
    if (!fs.existsSync(path.join(WEB_ROOT, 'index.html'))) {
      dialog.showErrorBox("Mae's HSK", `The app's files are missing:\n${WEB_ROOT}\n\nBuild them first: cd app && npm run build:native`);
      app.quit();
      return;
    }

    protocol.handle(SCHEME, serve);

    // The page needs no device access. Persistent storage keeps the browser
    // engine from clearing the learner's progress when the disk runs low.
    const allowed = (permission, url) => permission === 'persistent-storage' && isOurs(url);
    session.defaultSession.setPermissionRequestHandler((contents, permission, done) => {
      done(allowed(permission, contents.getURL()));
    });
    session.defaultSession.setPermissionCheckHandler((_contents, permission, origin) => allowed(permission, origin));

    Menu.setApplicationMenu(buildMenu());
    createWindow();

    app.on('activate', () => {
      if (!win) createWindow(); // macOS: the Dock icon reopens a closed window
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
