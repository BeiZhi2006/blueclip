import { app, BrowserWindow, ipcMain, Menu } from 'electron';
import * as path from 'path';
import { initDatabase, getWrappedDb, WrappedDatabase } from './database';
import { startClipboardMonitor, stopClipboardMonitor } from './clipboard';
import { createTray } from './tray';
import { initAutoStart } from './autostart';
import { startCleanupScheduler, stopCleanupScheduler } from './cleanup';
import { getAppIcon } from './icon';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 680,
    minWidth: 360,
    minHeight: 500,
    frame: false,                // 无边框窗口
    transparent: false,
    title: '蓝剪贴板',
    icon: getAppIcon(),          // 任务栏图标（256x256 剪贴板）
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
    backgroundColor: '#f0f9ff',
  });

  // 开发环境加载 webpack dev server，生产环境加载打包文件
  const isDev = process.argv.includes('--dev');
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('close', (e) => {
    // 关闭时隐藏到托盘而不是退出
    if (mainWindow && !(app as any).isQuitting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

export function getMainWindow(): BrowserWindow | null {
  return mainWindow;
}

export function toggleWindow(): void {
  if (mainWindow) {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  }
}

// ====== IPC 处理 ======

function setupIPC(): void {
  // 获取历史记录
  ipcMain.handle('clipboard:getHistory', async (_event, filters: {
    search?: string;
    limit?: number;
    offset?: number;
  }) => {
    const db = getWrappedDb();
    if (!db) return [];

    let query = 'SELECT * FROM clipboard_items';
    const params: any[] = [];
    const conditions: string[] = [];

    if (filters.search) {
      conditions.push('(type = ? AND content LIKE ?)');
      params.push('text', `%${filters.search}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY is_pinned DESC, created_at DESC';
    query += ' LIMIT ? OFFSET ?';
    params.push(filters.limit || 100, filters.offset || 0);

    return db.prepare(query).all(...params);
  });

  // 置顶/取消置顶
  ipcMain.handle('clipboard:togglePin', async (_event, id: string) => {
    const db = getWrappedDb();
    if (!db) return false;
    const item = db.prepare('SELECT is_pinned FROM clipboard_items WHERE id = ?').get(id) as any;
    if (item) {
      db.prepare('UPDATE clipboard_items SET is_pinned = ? WHERE id = ?').run(item.is_pinned ? 0 : 1, id);
      return true;
    }
    return false;
  });

  // 删除记录
  ipcMain.handle('clipboard:delete', async (_event, id: string) => {
    const db = getWrappedDb();
    if (!db) return false;
    // 删除关联的图片文件
    const item = db.prepare('SELECT image_path FROM clipboard_items WHERE id = ?').get(id) as any;
    if (item?.image_path) {
      const fs = require('fs');
      if (fs.existsSync(item.image_path)) {
        fs.unlinkSync(item.image_path);
      }
    }
    db.prepare('DELETE FROM clipboard_items WHERE id = ?').run(id);
    return true;
  });

  // 获取设置
  ipcMain.handle('settings:get', async () => {
    const db = getWrappedDb();
    if (!db) return { retentionDays: 7, autoStart: true, theme: 'sky' };
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('retentionDays') as any;
    const autoStartRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('autoStart') as any;
    const themeRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('theme') as any;
    return {
      retentionDays: row ? parseInt(row.value, 10) : 7,
      autoStart: autoStartRow ? autoStartRow.value === 'true' : true,
      theme: themeRow ? themeRow.value : 'sky',
    };
  });

  // 保存设置
  ipcMain.handle('settings:save', async (_event, settings: { retentionDays: number; autoStart: boolean; theme: string }) => {
    const db = getWrappedDb();
    if (!db) return false;
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('retentionDays', String(settings.retentionDays));
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('autoStart', String(settings.autoStart));
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('theme', settings.theme);
    initAutoStart(settings.autoStart);
    return true;
  });

  // 获取图片路径
  ipcMain.handle('clipboard:getImagePath', async (_event, imagePath: string) => {
    return imagePath;
  });

  // 复制到剪贴板
  ipcMain.handle('clipboard:copyToClipboard', async (_event, item: { type: string; content?: string; image_path?: string }) => {
    const { clipboard, nativeImage } = require('electron');
    if (item.type === 'text' && item.content) {
      clipboard.writeText(item.content);
    } else if (item.type === 'image' && item.image_path) {
      const img = nativeImage.createFromPath(item.image_path);
      clipboard.writeImage(img);
    }
    return true;
  });

  // ====== 窗口控制 IPC ======
  ipcMain.handle('window:minimize', async () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.handle('window:close', async () => {
    if (mainWindow) mainWindow.hide();
  });

  ipcMain.handle('window:isMaximized', async () => {
    return mainWindow ? mainWindow.isMaximized() : false;
  });
}

// ====== 应用生命周期 ======

// 防止应用退出标志
(app as any).isQuitting = false;

app.on('before-quit', () => {
  (app as any).isQuitting = true;
});

app.whenReady().then(async () => {
  // 去除默认菜单栏
  Menu.setApplicationMenu(null);

  // 初始化数据库
  await initDatabase();

  // 设置 IPC
  setupIPC();

  // 创建窗口
  createWindow();

  // 创建托盘
  createTray(mainWindow);

  // 开始剪贴板监听
  startClipboardMonitor();

  // 初始化开机自启
  initAutoStart(true);

  // 开始定时清理
  startCleanupScheduler();
});

app.on('window-all-closed', () => {
  // Windows 下不退出，在托盘运行
});

app.on('activate', () => {
  if (mainWindow) {
    mainWindow.show();
  } else {
    createWindow();
  }
});

app.on('will-quit', () => {
  stopClipboardMonitor();
  stopCleanupScheduler();
});
