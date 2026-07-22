import { contextBridge, ipcRenderer } from 'electron';

// 定义暴露给渲染进程的 API
const clipboardAPI = {
  // 获取历史记录
  getHistory: (filters?: { search?: string; limit?: number; offset?: number }) =>
    ipcRenderer.invoke('clipboard:getHistory', filters || {}),

  // 切换置顶
  togglePin: (id: string) => ipcRenderer.invoke('clipboard:togglePin', id),

  // 删除记录
  deleteItem: (id: string) => ipcRenderer.invoke('clipboard:delete', id),

  // 复制到系统剪贴板
  copyToClipboard: (item: { type: string; content?: string; image_path?: string }) =>
    ipcRenderer.invoke('clipboard:copyToClipboard', item),

  // 获取设置
  getSettings: () => ipcRenderer.invoke('settings:get'),

  // 保存设置
  saveSettings: (settings: { retentionDays: number; autoStart: boolean }) =>
    ipcRenderer.invoke('settings:save', settings),

  // 监听剪贴板更新事件
  onClipboardUpdated: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('clipboard:updated', handler);
    return () => ipcRenderer.removeListener('clipboard:updated', handler);
  },

  // 监听导航事件
  onNavigate: (callback: (page: string) => void) => {
    const handler = (_event: any, page: string) => callback(page);
    ipcRenderer.on('navigate:settings', handler);
    return () => ipcRenderer.removeListener('navigate:settings', handler);
  },
};

// 窗口控制 API
const windowAPI = {
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
};

// 暴露到渲染进程的 window 对象
contextBridge.exposeInMainWorld('clipboardAPI', clipboardAPI);
contextBridge.exposeInMainWorld('windowAPI', windowAPI);

// TypeScript 类型声明
export type ClipboardAPI = typeof clipboardAPI;
export type WindowAPI = typeof windowAPI;
