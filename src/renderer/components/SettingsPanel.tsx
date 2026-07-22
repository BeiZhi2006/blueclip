import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { ThemeKey, ThemeInfo } from '../types';

const retentionOptions = [
  { label: '1 天', value: 1 },
  { label: '3 天', value: 3 },
  { label: '7 天', value: 7 },
];

const themes: ThemeInfo[] = [
  { key: 'sky', name: '天蓝', color: '#0ea5e9' },
  { key: 'lavender', name: '薰衣草紫', color: '#8b5cf6' },
  { key: 'mint', name: '薄荷绿', color: '#10b981' },
  { key: 'coral', name: '珊瑚橙', color: '#f97316' },
  { key: 'rose', name: '玫瑰粉', color: '#f43f5e' },
];

const SettingsPanel: React.FC = () => {
  const { settings, saveSettings } = useAppStore();
  const [localRetention, setLocalRetention] = useState(settings.retentionDays);
  const [localAutoStart, setLocalAutoStart] = useState(settings.autoStart);
  const [localTheme, setLocalTheme] = useState<ThemeKey>(settings.theme);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLocalRetention(settings.retentionDays);
    setLocalAutoStart(settings.autoStart);
    setLocalTheme(settings.theme);
  }, [settings]);

  const handleSave = async () => {
    await saveSettings({ retentionDays: localRetention, autoStart: localAutoStart, theme: localTheme });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const hasChanges =
    localRetention !== settings.retentionDays ||
    localAutoStart !== settings.autoStart ||
    localTheme !== settings.theme;

  return (
    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
      {/* 保留天数设置 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm animate-fade-in-up"
           style={{ border: '1px solid var(--theme-border)' } as React.CSSProperties}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">历史记录保留</h3>
            <p className="text-xs text-gray-400">超过期限的记录将自动清理</p>
          </div>
        </div>

        <div className="flex gap-2">
          {retentionOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setLocalRetention(opt.value)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${localRetention === opt.value
                  ? 'text-white shadow-md'
                  : 'hover:opacity-80'
                }`}
              style={localRetention === opt.value ? {
                backgroundColor: 'var(--theme-primary)',
                boxShadow: `0 4px 12px var(--theme-shadow)`,
              } as React.CSSProperties : {
                backgroundColor: 'var(--theme-border)',
                color: 'var(--theme-primary-dark)',
              } as React.CSSProperties}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-gray-400 mt-3">
          📌 置顶的记录不会被自动清理
        </p>
      </div>

      {/* 开机自启设置 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-sky-100 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">开机自启动</h3>
            <p className="text-xs text-gray-400">系统启动时自动运行蓝剪贴板</p>
          </div>

          {/* 切换开关 */}
          <button
            onClick={() => setLocalAutoStart(!localAutoStart)}
            className={`ml-auto relative w-12 h-7 rounded-full transition-all duration-300 
              ${localAutoStart ? 'bg-sky-500' : 'bg-gray-300'}`}
          >
            <div
              className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300
                ${localAutoStart ? 'left-[22px]' : 'left-0.5'}`}
            />
          </button>
        </div>
      </div>

      {/* 主题色设置 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-sky-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--theme-border)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--theme-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a10 10 0 0 1 0 20" />
              <path d="M12 2a10 10 0 0 0 0 20" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">主题色</h3>
            <p className="text-xs text-gray-400">选择你喜欢的配色方案</p>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          {themes.map((theme) => (
            <button
              key={theme.key}
              onClick={() => setLocalTheme(theme.key)}
              className="flex flex-col items-center gap-1.5 transition-all duration-200"
              title={theme.name}
            >
              <div
                className={`w-10 h-10 rounded-full transition-all duration-200 flex items-center justify-center
                  ${localTheme === theme.key ? 'ring-2 ring-offset-2 scale-110' : 'hover:scale-105'}`}
                style={{
                  backgroundColor: theme.color,
                  ringColor: theme.color,
                } as React.CSSProperties}
              >
                {localTheme === theme.key && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
              <span className={`text-xs ${localTheme === theme.key ? 'font-semibold text-gray-800' : 'text-gray-400'}`}>
                {theme.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 关于信息 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-sky-100 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-800">关于蓝剪贴板</h3>
            <p className="text-xs text-gray-400">版本 1.0.0 · 数据完全本地存储</p>
          </div>
        </div>
      </div>

      {/* 保存按钮 */}
      {hasChanges && (
        <div className="animate-fade-in-up">
          <button
            onClick={handleSave}
            className="w-full py-3 rounded-2xl text-white font-medium shadow-lg
                       transition-all duration-200 active:scale-[0.98]"
            style={{
              background: `linear-gradient(135deg, var(--theme-primary-light), var(--theme-primary))`,
              boxShadow: `0 4px 15px var(--theme-shadow)`,
            } as React.CSSProperties}
          >
            {saved ? '✅ 已保存' : '💾 保存设置'}
          </button>
        </div>
      )}

      {/* 底部留白 */}
      <div className="h-4" />
    </div>
  );
};

export default SettingsPanel;
