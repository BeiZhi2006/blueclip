// 剪贴板记录项
export interface ClipboardItem {
  id: string;
  type: 'text' | 'image';
  content: string | null;
  image_path: string | null;
  thumbnail_path: string | null;
  created_at: number;
  is_pinned: number;
}

// 应用设置
export interface AppSettings {
  retentionDays: number;
  autoStart: boolean;
  theme: ThemeKey;
}

// 主题键
export type ThemeKey = 'sky' | 'lavender' | 'mint' | 'coral' | 'rose';

// 主题定义
export interface ThemeInfo {
  key: ThemeKey;
  name: string;
  color: string;
}

// 剪贴板 API（从 preload 暴露）
export interface ClipboardAPI {
  getHistory: (filters?: { search?: string; limit?: number; offset?: number }) => Promise<ClipboardItem[]>;
  togglePin: (id: string) => Promise<boolean>;
  deleteItem: (id: string) => Promise<boolean>;
  copyToClipboard: (item: { type: string; content?: string; image_path?: string }) => Promise<boolean>;
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: AppSettings) => Promise<boolean>;
  onClipboardUpdated: (callback: () => void) => () => void;
  onNavigate: (callback: (page: string) => void) => () => void;
}

// 扩展全局 Window 类型
declare global {
  interface Window {
    clipboardAPI: ClipboardAPI;
    windowAPI: WindowAPI;
  }
}

// 窗口控制 API
export interface WindowAPI {
  minimize: () => Promise<void>;
  close: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
}
