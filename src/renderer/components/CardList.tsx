import React from 'react';
import { useAppStore } from '../store/useAppStore';
import ClipboardCard from './ClipboardCard';
import EmptyState from './EmptyState';

const CardList: React.FC = () => {
  const { items, loading, searchQuery, deletingId } = useAppStore();

  // 分离置顶和普通记录
  const pinnedItems = items.filter((item) => item.is_pinned === 1);
  const normalItems = items.filter((item) => item.is_pinned === 0);

  if (loading && items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 rounded-full animate-spin"
               style={{
                 borderColor: 'var(--theme-border)',
                 borderTopColor: 'var(--theme-primary)',
               } as React.CSSProperties} />
          <p className="text-sky-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState hasSearch={!!searchQuery} />;
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
      {/* 置顶区域 */}
      {pinnedItems.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-1.5 mb-2 px-1">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--theme-primary)" stroke="var(--theme-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="17" x2="12" y2="22" />
              <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
            </svg>
            <span className="text-xs font-medium" style={{ color: 'var(--theme-primary)' }}>置顶</span>
          </div>
          {pinnedItems.map((item, index) => (
            <div
              key={item.id}
              className={deletingId === item.id ? 'animate-slide-out overflow-hidden' : 'animate-fade-in-up'}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <ClipboardCard item={item} />
            </div>
          ))}
        </div>
      )}

      {/* 分隔线（有置顶内容时显示） */}
      {pinnedItems.length > 0 && normalItems.length > 0 && (
        <div className="flex items-center gap-2 my-2">
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--theme-border)' }} />
          <span className="text-xs font-medium" style={{ color: 'var(--theme-primary-light)' }}>历史记录</span>
          <div className="flex-1 h-px" style={{ backgroundColor: 'var(--theme-border)' }} />
        </div>
      )}

      {/* 普通记录列表 */}
      {normalItems.map((item, index) => (
        <div
          key={item.id}
          className={deletingId === item.id ? 'animate-slide-out overflow-hidden' : 'animate-fade-in-up'}
          style={{ animationDelay: `${index * 0.03}s` }}
        >
          <ClipboardCard item={item} />
        </div>
      ))}
    </div>
  );
};

export default CardList;
