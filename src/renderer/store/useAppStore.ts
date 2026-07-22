import { create } from 'zustand';
import { ClipboardItem, AppSettings } from '../types';

interface AppState {
  // 历史记录
  items: ClipboardItem[];
  loading: boolean;
  searchQuery: string;
  currentPage: 'home' | 'settings';
  previewImage: string | null;
  deletingId: string | null;

  // 设置
  settings: AppSettings;

  // 操作
  setItems: (items: ClipboardItem[]) => void;
  setLoading: (loading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setCurrentPage: (page: 'home' | 'settings') => void;
  setPreviewImage: (path: string | null) => void;
  setDeletingId: (id: string | null) => void;
  setSettings: (settings: AppSettings) => void;

  // 数据加载
  loadHistory: () => Promise<void>;
  loadSettings: () => Promise<void>;

  // 操作
  togglePin: (id: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  copyItem: (item: ClipboardItem) => Promise<void>;
  saveSettings: (settings: AppSettings) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  items: [],
  loading: true,
  searchQuery: '',
  currentPage: 'home',
  previewImage: null,
  deletingId: null,
  settings: { retentionDays: 7, autoStart: true, theme: 'sky' },

  setItems: (items) => set({ items }),
  setLoading: (loading) => set({ loading }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setPreviewImage: (previewImage) => set({ previewImage }),
  setDeletingId: (deletingId) => set({ deletingId }),
  setSettings: (settings) => set({ settings }),

  loadHistory: async () => {
    const { searchQuery } = get();
    set({ loading: true });
    try {
      const items = await window.clipboardAPI.getHistory({
        search: searchQuery || undefined,
        limit: 200,
      });
      set({ items, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  loadSettings: async () => {
    try {
      const settings = await window.clipboardAPI.getSettings();
      set({ settings });
      // 应用主题到 DOM
      document.documentElement.setAttribute('data-theme', settings.theme || 'sky');
    } catch {
      // 使用默认设置
    }
  },

  togglePin: async (id: string) => {
    await window.clipboardAPI.togglePin(id);
    get().loadHistory();
  },

  deleteItem: async (id: string) => {
    set({ deletingId: id });
    // 等待删除动画
    await new Promise((r) => setTimeout(r, 280));
    await window.clipboardAPI.deleteItem(id);
    set({ deletingId: null });
    get().loadHistory();
  },

  copyItem: async (item: ClipboardItem) => {
    await window.clipboardAPI.copyToClipboard({
      type: item.type,
      content: item.content || undefined,
      image_path: item.image_path || undefined,
    });
  },

  saveSettings: async (settings: AppSettings) => {
    await window.clipboardAPI.saveSettings(settings);
    set({ settings });
    document.documentElement.setAttribute('data-theme', settings.theme || 'sky');
  },
}));
