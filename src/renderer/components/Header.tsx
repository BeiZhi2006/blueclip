import React, { useState, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';

const Header: React.FC = () => {
  const { searchQuery, setSearchQuery, loadHistory, currentPage, setCurrentPage } = useAppStore();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const handleSearch = useCallback(
    (value: string) => {
      setLocalQuery(value);
      setSearchQuery(value);
      setTimeout(() => {
        useAppStore.getState().loadHistory();
      }, 300);
    },
    [setSearchQuery]
  );

  const clearSearch = () => {
    setLocalQuery('');
    setSearchQuery('');
    loadHistory();
  };

  const handleMinimize = () => window.windowAPI.minimize();
  const handleClose = () => window.windowAPI.close();

  return (
    <header
      className="flex-shrink-0 rounded-t-xl rounded-b-[2rem] shadow-lg"
      style={{
        WebkitAppRegion: 'drag',
        background: `linear-gradient(135deg, var(--theme-gradient-from), var(--theme-gradient-via), var(--theme-gradient-to))`,
        boxShadow: `0 10px 30px var(--theme-shadow)`,
      } as React.CSSProperties}
    >
      {/* ====== 自定义标题栏（可拖拽区域） ====== */}
      <div className="flex items-center justify-between px-3 pt-2 pb-0">
        {/* 左侧：应用图标 + 名称 */}
        <div className="flex items-center gap-2 pl-1">
          <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
            <rect x="5" y="12" width="22" height="17" rx="3" fill="rgba(255,255,255,0.9)" />
            <rect x="11" y="3" width="10" height="11" rx="2" fill="rgba(255,255,255,0.7)" />
            <line x1="9" y1="18" x2="23" y2="18" stroke="var(--theme-primary)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="9" y1="22" x2="19" y2="22" stroke="var(--theme-primary-light)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="9" y1="25" x2="21" y2="25" stroke="var(--theme-primary-light)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="text-white text-xs font-medium tracking-wide opacity-80">蓝剪贴板</span>
        </div>

        {/* 右侧：窗口控制按钮 */}
        <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <button
            onClick={handleMinimize}
            className="w-7 h-7 flex items-center justify-center rounded-lg 
                       text-white/70 hover:text-white hover:bg-white/15 
                       transition-all duration-150 active:scale-90"
            title="最小化"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>

          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg 
                       text-white/70 hover:text-white hover:bg-red-400/40
                       transition-all duration-150 active:scale-90"
            title="关闭到托盘"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </div>

      {/* ====== 标题行 ====== */}
      <div className="flex items-center justify-between px-5 pt-1 pb-2" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        {currentPage === 'settings' ? (
          <button
            onClick={() => setCurrentPage('home')}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/20 hover:bg-white/30 
                       text-white transition-all duration-200 active:scale-90"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/25 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="8" y="2" width="8" height="4" rx="1" />
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <path d="M12 11h4" />
                <path d="M12 16h4" />
                <path d="M8 11h.01" />
                <path d="M8 16h.01" />
              </svg>
            </div>
            <h1 className="text-white text-lg font-semibold tracking-wide">蓝剪贴板</h1>
          </div>
        )}

        {currentPage !== 'settings' && (
          <button
            onClick={() => setCurrentPage('settings')}
            className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/20 hover:bg-white/30
                       text-white transition-all duration-200 active:scale-90"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        )}
      </div>

      {/* ====== 搜索框 ====== */}
      {currentPage !== 'settings' && (
        <div className="relative px-5 pb-5" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <div className="absolute left-[34px] top-1/2 -translate-y-1/2 text-sky-300">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <input
            type="text"
            value={localQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="搜索复制过的内容..."
            className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-white/25 text-white placeholder-white/60 
                       text-sm outline-none border border-white/20 focus:bg-white/35 focus:border-white/40
                       transition-all duration-200"
          />
          {localQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-8 top-1/2 -translate-y-1/2 text-white/70 hover:text-white
                         transition-colors duration-150"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
