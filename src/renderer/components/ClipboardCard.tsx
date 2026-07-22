import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { ClipboardItem } from '../types';

interface Props {
  item: ClipboardItem;
}

// 格式化相对时间
function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 10) return '刚刚';
  if (seconds < 60) return `${seconds}秒前`;
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;

  const date = new Date(timestamp);
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

// 截断文本
function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

const ClipboardCard: React.FC<Props> = ({ item }) => {
  const { togglePin, deleteItem, copyItem, setPreviewImage } = useAppStore();
  const [copied, setCopied] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const handleCopy = async () => {
    await copyItem(item);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleImageClick = () => {
    if (item.image_path) {
      setPreviewImage(item.image_path);
    }
  };

  return (
    <div
      className="card-hover relative bg-white rounded-2xl p-3.5 shadow-sm overflow-hidden group"
      style={{ border: '1px solid var(--theme-border)' } as React.CSSProperties}
      onClick={handleCopy}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* 置顶标记 */}
      {item.is_pinned === 1 && (
        <div className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full"
             style={{ backgroundColor: 'var(--theme-border)' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--theme-primary)" stroke="var(--theme-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="17" x2="12" y2="22" />
            <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
          </svg>
        </div>
      )}

      {/* 内容区域 */}
      {item.type === 'image' ? (
        <div className="flex items-center gap-3" onClick={handleImageClick}>
          <div className="w-16 h-16 rounded-xl bg-sky-50 overflow-hidden flex-shrink-0 border"
               style={{ borderColor: 'var(--theme-border)' } as React.CSSProperties}>
            {item.thumbnail_path ? (
              <img
                src={`file://${item.thumbnail_path}`}
                alt="clipboard"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sky-300">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium" style={{ color: 'var(--theme-primary-dark)' }}>📷 图片</p>
            <p className="text-xs text-gray-400 mt-0.5">{formatRelativeTime(item.created_at)}</p>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
            {truncateText(item.content || '')}
          </p>
          <p className="text-xs text-gray-400 mt-2">{formatRelativeTime(item.created_at)}</p>
        </div>
      )}

      {/* 悬浮操作按钮 */}
      <div
        className={`absolute bottom-2 right-2 flex items-center gap-1 transition-all duration-200
                    ${showActions ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}`}
      >
        {/* 置顶按钮 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            togglePin(item.id);
          }}
          className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200
                     ${item.is_pinned ? 'text-white' : 'bg-gray-100 text-gray-400 hover:text-white'}`}
          style={item.is_pinned ? { backgroundColor: 'var(--theme-primary)' } : {} as React.CSSProperties}
          title={item.is_pinned === 1 ? '取消置顶' : '置顶'}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="17" x2="12" y2="22" />
            <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
          </svg>
        </button>

        {/* 删除按钮 */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteItem(item.id);
          }}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-gray-400 
                     hover:bg-red-50 hover:text-red-400 transition-all duration-200"
          title="删除"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>

      {/* 复制成功提示 */}
      {copied && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-2xl 
                        animate-fade-in pointer-events-none">
          <div className="flex items-center gap-2 text-white px-4 py-2 rounded-xl shadow-lg"
               style={{ backgroundColor: 'var(--theme-primary)' } as React.CSSProperties}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm font-medium">已复制</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClipboardCard;
