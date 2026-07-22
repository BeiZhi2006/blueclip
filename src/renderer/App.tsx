import React, { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import Header from './components/Header';
import CardList from './components/CardList';
import SettingsPanel from './components/SettingsPanel';
import ImagePreview from './components/ImagePreview';

const App: React.FC = () => {
  const { currentPage, loadHistory, loadSettings } = useAppStore();

  useEffect(() => {
    loadHistory();
    loadSettings();

    // 监听主进程的剪贴板更新通知
    const unsubscribeClipboard = window.clipboardAPI.onClipboardUpdated(() => {
      loadHistory();
    });

    // 监听导航事件
    const unsubscribeNav = window.clipboardAPI.onNavigate((page) => {
      useAppStore.getState().setCurrentPage(page as 'home' | 'settings');
    });

    // 定时刷新（兜底机制）
    const refreshInterval = setInterval(loadHistory, 5000);

    return () => {
      unsubscribeClipboard();
      unsubscribeNav();
      clearInterval(refreshInterval);
    };
  }, []);

  if (currentPage === 'settings') {
    return (
      <div className="h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <Header />
        <SettingsPanel />
      </div>
    );
  }

  return (
      <div className="h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-bg)' }}>
      <Header />
      <CardList />
      <ImagePreview />
    </div>
  );
};

export default App;
