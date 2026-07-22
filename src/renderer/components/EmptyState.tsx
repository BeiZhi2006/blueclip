import React from 'react';

interface Props {
  hasSearch: boolean;
}

const EmptyState: React.FC<Props> = ({ hasSearch }) => {
  if (hasSearch) {
    return (
      <div className="flex-1 flex items-center justify-center px-5">
        <div className="text-center animate-fade-in-up">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
               style={{ backgroundColor: 'var(--theme-border)' }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--theme-primary-light)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm font-medium">没有找到匹配的记录</p>
          <p className="text-gray-400 text-xs mt-1">试试其他关键词吧</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center px-5">
      <div className="text-center animate-fade-in-up">
        <div className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center"
             style={{ backgroundColor: 'var(--theme-border)' }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="var(--theme-primary-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="8" y="2" width="8" height="4" rx="1" />
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <path d="M12 11h4" />
            <path d="M12 16h4" />
            <path d="M8 11h.01" />
            <path d="M8 16h.01" />
          </svg>
        </div>
        <p className="text-gray-500 text-sm font-medium">还没有复制记录</p>
        <p className="text-gray-400 text-xs mt-1">复制文字或图片试试吧 ✨</p>
        <p className="text-gray-300 text-xs mt-3">蓝剪贴板正在后台默默守护你的剪贴板</p>
      </div>
    </div>
  );
};

export default EmptyState;
