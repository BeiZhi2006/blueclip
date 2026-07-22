import { Tray, Menu, app, BrowserWindow } from 'electron';
import { toggleWindow } from './main';
import { getTrayIcon } from './icon';

let tray: Tray | null = null;

export function createTray(mainWindow: BrowserWindow | null): void {
  const trayIcon = getTrayIcon();

  tray = new Tray(trayIcon);
  tray.setToolTip('蓝剪贴板 - 历史粘贴板');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '📋 显示/隐藏面板',
      click: () => toggleWindow(),
    },
    { type: 'separator' },
    {
      label: '⚙️ 设置',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
          mainWindow.webContents.send('navigate:settings');
        }
      },
    },
    { type: 'separator' },
    {
      label: '❌ 退出',
      click: () => {
        (app as any).isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(contextMenu);

  // 点击托盘图标切换窗口显示
  tray.on('click', () => {
    toggleWindow();
  });

  // 首次启动显示窗口
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  }
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}
